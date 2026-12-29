import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { parseCliArgs } from '../lib/styles.mjs';

function printHelp() {
  console.log(`
Usage:
  npm run blender:render -- <project> [options]

Options:
  --project=<name>     Project folder under public/projects/
  --scene=<sceneId>    Render only a single scene ID
  --engine=EEVEE       EEVEE (default) or CYCLES
  --samples=32         Render samples per frame (default: 32)
  --template=<path>    Optional .blend template file
  --still              Render a single .png still per scene instead of .mp4
  --dry-run            Preview render plan with Python 3 (no Blender required)
  --help               Show this help message

Examples:
  npm run blender:render -- google-maps --dry-run
  npm run blender:render -- google-maps --scene=gm01-archival-hook --still
  npm run blender:render -- google-maps --engine=CYCLES --samples=64
`);
}

function hasCommand(cmd) {
  const probe = spawnSync(cmd, ['--version'], { stdio: 'ignore' });
  return probe.status === 0;
}

function main() {
  const { flags, positionals } = parseCliArgs(process.argv.slice(2));
  if (flags.help) {
    printHelp();
    process.exit(0);
  }

  const project =
    typeof flags.project === 'string' ? flags.project.trim() : positionals[0]?.trim() ?? '';

  if (!project) {
    console.error('[blender:render] Missing project name.');
    printHelp();
    process.exit(1);
  }

  const projectDir = path.join(process.cwd(), 'public', 'projects', project);
  if (!fs.existsSync(projectDir)) {
    console.error(`[blender:render] Project folder not found: public/projects/${project}`);
    process.exit(1);
  }

  const scriptPath = path.join('scripts', 'blender', 'render_scene.py');
  const pyArgs = ['--project', project];

  if (typeof flags.scene === 'string' && flags.scene.trim()) {
    pyArgs.push('--scene', flags.scene.trim());
  }
  if (typeof flags.template === 'string' && flags.template.trim()) {
    pyArgs.push('--template', flags.template.trim());
  }
  if (typeof flags.engine === 'string' && flags.engine.trim()) {
    pyArgs.push('--engine', flags.engine.trim().toUpperCase());
  }
  if (typeof flags.samples === 'string' && /^\d+$/.test(flags.samples)) {
    pyArgs.push('--samples', flags.samples);
  }
  if (flags.still) {
    pyArgs.push('--still');
  }
  if (flags['dry-run']) {
    pyArgs.push('--dry-run');
  }

  if (flags['dry-run']) {
    const res = spawnSync('python3', [scriptPath, ...pyArgs], { stdio: 'inherit' });
    process.exit(res.status ?? 1);
  }

  if (!hasCommand('blender')) {
    console.error(`
[blender:render] Blender is not installed or not on PATH on this machine.
  - To inspect the render plan without Blender: npm run blender:render -- ${project} --dry-run
  - To install Blender: https://www.blender.org/download/ (or \`sudo apt-get install blender\` on Linux)
`);
    process.exit(1);
  }

  const blenderArgs = ['--background', '--python', scriptPath, '--', ...pyArgs];
  console.log(`Running: blender ${blenderArgs.join(' ')}`);
  const res = spawnSync('blender', blenderArgs, { stdio: 'inherit' });
  process.exit(res.status ?? 1);
}

main();
