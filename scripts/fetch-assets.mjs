import fs from 'node:fs';
import path from 'node:path';
import { discoverStyles, parseCliArgs } from './lib/styles.mjs';

const { flags, positionals } = parseCliArgs(process.argv.slice(2));
const project = typeof flags.project === 'string' ? flags.project.trim() : '';
const requestedStyle = typeof flags.style === 'string' ? flags.style : positionals[0];

if (requestedStyle) {
  const stylesMap = discoverStyles();
  const styleInfo = stylesMap.get(String(requestedStyle).toLowerCase());
  if (styleInfo && !styleInfo.assetCapabilities.needsAutoSvg) {
    console.log(`Style "${styleInfo.id}" does not use auto SVGs. Skipping.`);
    process.exit(0);
  }
}

const SCENES_PATH = project
  ? path.join(process.cwd(), 'public', 'projects', project, 'scenes.json')
  : path.join(process.cwd(), 'public', 'scenes.json');
const ASSETS_DIR = project
  ? path.join(process.cwd(), 'public', 'projects', project, 'assets')
  : path.join(process.cwd(), 'public', 'assets');

function slugify(query) {
  return query.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'icon';
}

function collectAutoQueries(node, found = new Set()) {
  if (!node) return found;
  if (typeof node === 'string') {
    if (node.startsWith('auto:')) {
      found.add(node.slice('auto:'.length).trim());
    }
    return found;
  }
  if (Array.isArray(node)) {
    for (const item of node) collectAutoQueries(item, found);
    return found;
  }
  if (typeof node === 'object') {
    for (const val of Object.values(node)) collectAutoQueries(val, found);
  }
  return found;
}

const PREFERRED_PREFIXES = ['noto', 'flat-color-icons', 'fluent-emoji', 'twemoji', 'lucide', 'tabler'];

async function searchIconifySvg(query) {
  const url = `https://api.iconify.design/search?query=${encodeURIComponent(query)}&limit=12`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Search failed (${res.status}) for "${query}"`);
  const data = await res.json();
  const icons = data.icons ?? [];
  if (!icons.length) return null;

  // Prefer colorful/clean vector sets first
  for (const prefix of PREFERRED_PREFIXES) {
    const match = icons.find((ic) => ic.startsWith(`${prefix}:`));
    if (match) return match;
  }
  return icons[0];
}

async function downloadSvg(iconId, outPath) {
  const [prefix, name] = iconId.split(':');
  const url = `https://api.iconify.design/${prefix}/${name}.svg`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Download failed (${res.status}) for ${iconId}`);
  const svg = await res.text();
  fs.writeFileSync(outPath, svg, 'utf8');
}

async function main() {
  if (!fs.existsSync(SCENES_PATH)) {
    console.error(`Missing ${SCENES_PATH}`);
    process.exit(1);
  }

  fs.mkdirSync(ASSETS_DIR, { recursive: true });
  const scenesJson = JSON.parse(fs.readFileSync(SCENES_PATH, 'utf8'));
  const queries = [...collectAutoQueries(scenesJson)];

  if (!queries.length) {
    console.log('No "auto:<query>" entries found in public/scenes.json.');
    return;
  }

  console.log(`Found ${queries.length} auto asset queries:`, queries);

  for (const query of queries) {
    const filename = `auto-${slugify(query)}.svg`;
    const outPath = path.join(ASSETS_DIR, filename);

    if (fs.existsSync(outPath)) {
      console.log(`Cached: ${filename}`);
      continue;
    }

    let iconId = await searchIconifySvg(query);
    if (!iconId && query.includes(' ')) {
      // Fallback to first keyword if multi-word query had no match
      iconId = await searchIconifySvg(query.split(' ')[0]);
    }
    if (!iconId) {
      iconId = 'lucide:sparkles';
    }

    await downloadSvg(iconId, outPath);
    console.log(`Downloaded "${query}" -> ${path.relative(process.cwd(), outPath)} (${iconId})`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
