import path from 'node:path';
import { spawnSync } from 'node:child_process';
import {
  listAvailableStyleLabels,
  removeTempPropsFile,
  resolveStyleAndProject,
  runStyleAssetPrefetch,
  writeTempPropsFile,
} from './lib/styles.mjs';

function printHelp(stylesMap) {
  console.log(`
Usage:
  npm run render [StyleOrId] [project]
  npm run render -- --style=<style-id> [--project=<project-name>] [--out=<file>]
  npm run render -- --style=<style-id> [--project=<project-name>] --still --frame=150

Available styles:
  ${listAvailableStyleLabels(stylesMap).join(', ')}

Examples:
  npm run render LiquidGlass
  npm run render DarkNeon google-maps
  npm run render -- --style=liquid-glass --project=google-maps
`);
}

function main() {
  const { flags, stylesMap, rawStyle, styleInfo, project } =
    resolveStyleAndProject(process.argv.slice(2), 'liquid-glass');

  if (flags.help) {
    printHelp(stylesMap);
    process.exit(0);
  }

  if (!styleInfo) {
    console.error(`Unknown style: "${rawStyle}"`);
    printHelp(stylesMap);
    process.exit(1);
  }

  if (project && styleInfo) {
    runStyleAssetPrefetch(styleInfo, project);
  }

  const isStill = Boolean(flags.still);
  const ext = isStill ? 'png' : 'mp4';
  const defaultOutName = project
    ? `${project}-${styleInfo.id}.${ext}`
    : `${styleInfo.id}.${ext}`;
  const outPath = typeof flags.out === 'string' ? flags.out : path.join('out', defaultOutName);

  const remotionCmd = isStill ? 'still' : 'render';
  const cmdArgs = [
    'remotion',
    remotionCmd,
    'src/index.ts',
    styleInfo.compositionId,
    outPath,
  ];

  if (isStill && flags.frame !== undefined) {
    cmdArgs.push(`--frame=${flags.frame}`);
  }

  let tempPropsPath = '';
  if (project) {
    tempPropsPath = writeTempPropsFile({ project });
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
