import fs from 'node:fs';
import path from 'node:path';

const SCENES_PATH = path.join(process.cwd(), 'public', 'scenes.json');
const STOCK_DIR = path.join(process.cwd(), 'public', 'stock');
const MANIFEST_PATH = path.join(STOCK_DIR, 'manifest.json');
const LICENSES_PATH = path.join(STOCK_DIR, 'licenses.json');

function loadEnvKey(name) {
  if (process.env[name]) return process.env[name];
  const envPath = path.join(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return '';
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const match = /^\s*([^#=]+?)\s*=\s*(.*)\s*$/.exec(line);
    if (match && match[1] === name) {
      return match[2].replace(/^['"]|['"]$/g, '');
    }
  }
  return '';
}

function slugify(query) {
  return query.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'clip';
}

function collectStockQueries(node, found = new Set()) {
  if (!node || typeof node !== 'object') return found;
  if (Array.isArray(node)) {
    for (const item of node) collectStockQueries(item, found);
    return found;
  }
  if (typeof node.stockQuery === 'string' && node.stockQuery.trim()) {
    found.add(node.stockQuery.trim());
  }
  for (const val of Object.values(node)) {
    collectStockQueries(val, found);
  }
  return found;
}

async function searchCoverr(query, apiKey) {
  if (!apiKey) return null;
  const url = `https://api.coverr.co/videos?query=${encodeURIComponent(query)}&page_size=5&urls=true&api_key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url);
  if (!res.ok) {
    console.warn(`Coverr API returned ${res.status} for "${query}", trying fallback...`);
    return null;
  }
  const data = await res.json();
  const hits = data.hits ?? data.videos ?? [];
  for (const hit of hits) {
    const mp4 = hit.urls?.mp4 ?? hit.urls?.mp4_preview ?? hit.urls?.mp4_download;
    if (mp4) {
      return {
        downloadUrl: mp4,
        ext: '.mp4',
        mediaType: 'video',
        source: 'Coverr',
        author: hit.user?.name ?? 'Coverr',
        pageUrl: hit.url ?? `https://coverr.co/videos/${hit.base_filename}`,
        license: 'Coverr Free License',
      };
    }
  }
  return null;
}

async function searchWikimedia(query) {
  const url =
    `https://commons.wikimedia.org/w/api.php?action=query&generator=search` +
    `&gsrnamespace=6&gsrsearch=${encodeURIComponent(query)}&gsrlimit=6` +
    `&prop=imageinfo&iiprop=url|mime|extmetadata&format=json&origin=*`;
  const res = await fetch(url, { headers: { 'User-Agent': 'AlixiaVideoGenerator/1.0' } });
  if (!res.ok) return null;
  const data = await res.json();
  const pages = Object.values(data.query?.pages ?? {});
  for (const p of pages) {
    const info = p.imageinfo?.[0];
    if (!info?.url) continue;
    if (info.mime?.startsWith('image/jpeg') || info.mime?.startsWith('image/png')) {
      return {
        downloadUrl: info.url,
        ext: info.mime === 'image/png' ? '.png' : '.jpg',
        mediaType: 'image',
        source: 'Wikimedia Commons',
        author: info.extmetadata?.Artist?.value?.replace(/<[^>]+>/g, '').trim() ?? 'Wikimedia Contributor',
        pageUrl: info.descriptionurl ?? info.url,
        license: info.extmetadata?.LicenseShortName?.value ?? 'CC / Public Domain',
      };
    }
  }
  return null;
}

async function searchNasa(query) {
  const url = `https://images-api.nasa.gov/search?q=${encodeURIComponent(query)}&media_type=image`;
  const res = await fetch(url);
  if (!res.ok) return null;
  const data = await res.json();
  const items = data.collection?.items ?? [];
  for (const item of items) {
    const link = item.links?.find((l) => l.render === 'image' && l.href);
    if (link) {
      return {
        downloadUrl: link.href,
        ext: '.jpg',
        mediaType: 'image',
        source: 'NASA Images API',
        author: item.data?.[0]?.center ?? 'NASA',
        pageUrl: link.href,
        license: 'NASA Public Domain',
      };
    }
  }
  return null;
}

async function main() {
  if (!fs.existsSync(SCENES_PATH)) {
    console.error('Missing public/scenes.json');
    process.exit(1);
  }

  fs.mkdirSync(STOCK_DIR, { recursive: true });
  const scenesJson = JSON.parse(fs.readFileSync(SCENES_PATH, 'utf8'));
  const queries = [...collectStockQueries(scenesJson)];

  const manifest = fs.existsSync(MANIFEST_PATH) ? JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8')) : {};
  const licenses = fs.existsSync(LICENSES_PATH) ? JSON.parse(fs.readFileSync(LICENSES_PATH, 'utf8')) : [];

  if (!queries.length) {
    console.log('No "stockQuery" entries found in public/scenes.json.');
    return;
  }

  const coverrKey = loadEnvKey('COVERR_API_KEY');
  console.log(`Found ${queries.length} stock queries:`, queries);

  for (const query of queries) {
    if (manifest[query] && fs.existsSync(path.join(STOCK_DIR, manifest[query].file))) {
      console.log(`Cached stock: "${query}" -> ${manifest[query].file}`);
      continue;
    }

    const result =
      (await searchCoverr(query, coverrKey)) ??
      (await searchWikimedia(query)) ??
      (await searchNasa(query));

    if (!result) {
      console.warn(`No stock media found for "${query}".`);
      continue;
    }

    const filename = `stock-${slugify(query)}${result.ext}`;
    const outPath = path.join(STOCK_DIR, filename);

    const mediaRes = await fetch(result.downloadUrl);
    if (!mediaRes.ok) {
      console.warn(`Failed to download ${result.downloadUrl} (${mediaRes.status})`);
      continue;
    }
    const buf = Buffer.from(await mediaRes.arrayBuffer());
    fs.writeFileSync(outPath, buf);

    manifest[query] = { file: filename, mediaType: result.mediaType };
    licenses.push({
      query,
      file: filename,
      source: result.source,
      author: result.author,
      url: result.pageUrl,
      license: result.license,
      downloadedAt: new Date().toISOString(),
    });

    console.log(`Downloaded "${query}" -> public/stock/${filename} (${result.source})`);
  }

  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2), 'utf8');
  fs.writeFileSync(LICENSES_PATH, JSON.stringify(licenses, null, 2), 'utf8');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
