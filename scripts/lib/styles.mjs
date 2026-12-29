import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

/**
 * Parses both flags (`--style=liquid-glass`, `--project google-maps`)
 * and positional args (`LiquidGlass google-maps`).
 */
export function parseCliArgs(argv) {
  const flags = {};
  const positionals = [];

  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (!token.startsWith('--')) {
      positionals.push(token);
      continue;
    }
    const eqIdx = token.indexOf('=');
    if (eqIdx !== -1) {
      flags[token.slice(2, eqIdx)] = token.slice(eqIdx + 1);
    } else {
      const next = argv[i + 1];
      if (next && !next.startsWith('--')) {
        flags[token.slice(2)] = next;
        i++;
      } else {
        flags[token.slice(2)] = true;
      }
    }
  }

  return { flags, positionals };
}

/**
 * Discovers all style plugins from `src/styles/<id>/config.ts`.
 */
export function discoverStyles() {
  const stylesDir = path.join(process.cwd(), 'src', 'styles');
  const map = new Map();
  if (!fs.existsSync(stylesDir)) return map;

  for (const entry of fs.readdirSync(stylesDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const configPath = path.join(stylesDir, entry.name, 'config.ts');
    if (!fs.existsSync(configPath)) continue;

    const src = fs.readFileSync(configPath, 'utf8');
    const idMatch = /id:\s*['"]([^'"]+)['"]/.exec(src);
    const compMatch = /compositionId:\s*['"]([^'"]+)['"]/.exec(src);
    const primaryMatch = /primaryAsset:\s*['"]([^'"]+)['"]/.exec(src);
    const supportedMatch = /supportedAssets:\s*\[([^\]]*)\]/.exec(src);
    const stockMatch = /needsStock:\s*['"](none|explicit|all)['"]/.exec(src);
    const svgMatch = /needsAutoSvg:\s*(true|false)/.exec(src);
    const genImgMatch = /needsGeneratedImages:\s*(true|false)/.exec(src);

    const id = idMatch ? idMatch[1] : entry.name;
    const compositionId = compMatch ? compMatch[1] : entry.name;
    const supportedAssets = supportedMatch
      ? [...supportedMatch[1].matchAll(/['"]([^'"]+)['"]/g)].map((m) => m[1])
      : [];
    const assetCapabilities = {
      primaryAsset: primaryMatch ? primaryMatch[1] : 'icons',
      supportedAssets,
      needsStock: stockMatch ? stockMatch[1] : 'all',
      needsAutoSvg: svgMatch ? svgMatch[1] === 'true' : true,
      needsGeneratedImages: genImgMatch ? genImgMatch[1] === 'true' : false,
    };

    map.set(id.toLowerCase(), { id, compositionId, assetCapabilities });
    map.set(compositionId.toLowerCase(), { id, compositionId, assetCapabilities });
  }
  return map;
}

export function listAvailableStyleLabels(stylesMap) {
  return [...new Set([...stylesMap.values()].map((s) => `${s.id} (${s.compositionId})`))];
}

export function resolveStyleAndProject(argv, defaultStyle = 'liquid-glass') {
  const { flags, positionals } = parseCliArgs(argv);
  const stylesMap = discoverStyles();

  const rawStyle =
    typeof flags.style === 'string'
      ? flags.style
      : positionals[0] ?? defaultStyle;

  const styleInfo = stylesMap.get(String(rawStyle).toLowerCase());
  const project =
    typeof flags.project === 'string'
      ? flags.project.trim()
      : positionals[1]?.trim() ?? '';

  if (project) {
    const projectDir = path.join(process.cwd(), 'public', 'projects', project);
    if (!fs.existsSync(projectDir)) {
      console.error(`Project folder not found: public/projects/${project}`);
      process.exit(1);
    }
  }

  return { flags, positionals, stylesMap, rawStyle, styleInfo, project };
}

export function writeTempPropsFile(payload) {
  fs.mkdirSync('out', { recursive: true });
  const tempPath = path.join('out', `.remotion-props-${Date.now()}.json`);
  fs.writeFileSync(tempPath, JSON.stringify(payload), 'utf8');
  return tempPath;
}

export function removeTempPropsFile(tempPath) {
  if (tempPath && fs.existsSync(tempPath)) {
    fs.unlinkSync(tempPath);
  }
}

export function runStyleAssetPrefetch(styleInfo, project) {
  if (!project || !styleInfo) return;
  if (styleInfo.assetCapabilities?.needsAutoSvg) {
    spawnSync('node', ['scripts/fetch-assets.mjs', `--style=${styleInfo.id}`, `--project=${project}`], {
      stdio: 'inherit',
      shell: true,
    });
  }
  if (styleInfo.assetCapabilities?.needsStock && styleInfo.assetCapabilities.needsStock !== 'none') {
    spawnSync('node', ['scripts/fetch-stock.mjs', `--style=${styleInfo.id}`, `--project=${project}`], {
      stdio: 'inherit',
      shell: true,
    });
  }
  if (styleInfo.assetCapabilities?.needsGeneratedImages) {
    const projectDir = path.join(process.cwd(), 'public', 'projects', project);
    const scenesPath = path.join(projectDir, 'scenes.json');
    if (fs.existsSync(scenesPath)) {
      try {
        const config = JSON.parse(fs.readFileSync(scenesPath, 'utf8'));
        const missing = [];
        for (let i = 0; i < (config.scenes ?? []).length; i++) {
          const sc = config.scenes[i];
          const key = sc.id ?? `scene-${i + 1}`;
          const explicitRel = sc.direction?.styleAssets?.[styleInfo.id];
          const convRel = path.join('assets', styleInfo.id, `${key}.png`);
          const hasExplicit = explicitRel && fs.existsSync(path.join(projectDir, explicitRel));
          const hasConv = ['mp4', 'webm', 'png', 'jpg', 'jpeg', 'webp'].some((ext) =>
            fs.existsSync(path.join(projectDir, 'assets', styleInfo.id, `${key}.${ext}`)),
          );
          if (!hasExplicit && !hasConv) missing.push(key);
        }
        if (missing.length > 0) {
          console.log(
            `[assets] Style "${styleInfo.id}" supports local style assets. Missing (${missing.length}): ${missing.join(', ')}`,
          );
          console.log(
            `[assets] Expected path: public/projects/${project}/assets/${styleInfo.id}/<sceneId>.(mp4|webm|png|jpg|webp) (fallback cards will render for missing scenes).`,
          );
        }
      } catch {
        // Ignore parse issues; Remotion loader will report them.
      }
    }
  }
}
