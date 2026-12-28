import os from 'node:os';
import { spawnSync } from 'node:child_process';
import {
  listAvailableStyleLabels,
  removeTempPropsFile,
  resolveStyleAndProject,
  runStyleAssetPrefetch,
  writeTempPropsFile,
} from './lib/styles.mjs';

function getLanIpv4() {
  const nets = os.networkInterfaces();
  for (const entries of Object.values(nets)) {
    for (const net of entries ?? []) {
      if (net.family === 'IPv4' && !net.internal) {
        return net.address;
      }
    }
  }
  return '';
}

function printHelp(stylesMap) {
  console.log(`
Usage:
  npm run studio [StyleOrId] [project]
  npm run studio -- --style=<style-id> [--project=<project-name>] [--lan] [--port=3005]

Available styles:
  ${listAvailableStyleLabels(stylesMap).join(', ')}

Examples:
  npm run studio
  npm run studio LiquidGlass
  npm run studio DarkNeon google-maps
  npm run studio -- --style=paper-vox --project=google-maps --lan
`);
}

function main() {
  const { flags, positionals, stylesMap, rawStyle, styleInfo, project } =
    resolveStyleAndProject(process.argv.slice(2), 'liquid-glass');

  if (flags.help) {
    printHelp(stylesMap);
    process.exit(0);
  }

  const hasExplicitStyle = Boolean(flags.style || positionals[0]);
  if (hasExplicitStyle && !styleInfo) {
    console.error(`Unknown style: "${rawStyle}"`);
    printHelp(stylesMap);
    process.exit(1);
  }

  if (project && styleInfo) {
    runStyleAssetPrefetch(styleInfo, project);
  }

  const cmdArgs = ['remotion', 'studio', 'src/index.ts', '--no-open'];
  const port = typeof flags.port === 'string' && /^\d+$/.test(flags.port) ? flags.port : '3005';
  cmdArgs.push('--ipv4', '--port', port);
  if (flags.lan) {
    const lanIp = getLanIpv4();
    if (lanIp) {
      console.log(`\nMobile Preview (same Wi-Fi): http://${lanIp}:${port}\n`);
    } else {
      console.log(`\nMobile Preview: could not detect LAN IPv4 automatically (port ${port}).\n`);
    }
  }
  const propsPayload = {};
  if (hasExplicitStyle && styleInfo) {
    propsPayload.style = styleInfo.id;
  }
  if (project) {
    propsPayload.project = project;
  }

  let tempPropsPath = '';
  if (Object.keys(propsPayload).length > 0) {
    tempPropsPath = writeTempPropsFile(propsPayload);
    cmdArgs.push(`--props=${tempPropsPath}`);
  }

  console.log(`Running: npx ${cmdArgs.join(' ')}`);

  try {
    const result = spawnSync('npx', cmdArgs, {
      stdio: 'inherit',
      shell: true,
    });
    process.exit(result.status ?? 1);
  } finally {
    removeTempPropsFile(tempPropsPath);
  }
}

main();
