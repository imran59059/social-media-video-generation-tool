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

Environment:
  BLENDER_PATH         Optional explicit path to blender(.exe)

Examples:
  npm run blender:render -- google-maps --dry-run
  npm run blender:render -- google-maps --scene=gm01-archival-hook --still
  npm run blender:render -- google-maps --engine=CYCLES --samples=64
`);
}

function works(cmd) {
  try {
    const probe = spawnSync(cmd, ['--version'], { stdio: 'ignore' });
    return probe.status === 0;
  } catch {
    return false;
  }
}

function findBlenderExecutable() {
  const candidates = [];
  if (process.env.BLENDER_PATH) {
    candidates.push(process.env.BLENDER_PATH.trim());
  }
  candidates.push('blender');

  if (process.platform === 'win32') {
    const baseDirs = [
      path.join(process.env.ProgramFiles || 'C:\\Program Files', 'Blender Foundation'),
      path.join(process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'Blender Foundation'),
    ];
    for (const base of baseDirs) {
      if (!fs.existsSync(base)) continue;
      const entries = fs
        .readdirSync(base, { withFileTypes: true })
        .filter((d) => d.isDirectory() && /^Blender/i.test(d.name))
        .map((d) => d.name)
        .sort()
        .reverse();
      for (const name of entries) {
        const exe = path.join(base, name, 'blender.exe');
        if (fs.existsSync(exe)) candidates.push(exe);
      }
    }
  } else if (process.platform === 'darwin') {
    candidates.push('/Applications/Blender.app/Contents/MacOS/Blender');
  } else {
    candidates.push('/usr/bin/blender', '/usr/local/bin/blender', '/snap/bin/blender');
  }

  for (const cmd of candidates) {
    if (cmd && works(cmd)) return cmd;
  }
  return null;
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

  const blenderExe = findBlenderExecutable();
  if (!blenderExe) {
    console.error(`
[blender:render] Blender is not installed or could not be found.
  Checked PATH and standard install folders (e.g. C:\\Program Files\\Blender Foundation\\Blender *\\blender.exe).
  - Install Blender: https://www.blender.org/download/
  - Or set BLENDER_PATH=/path/to/blender(.exe) before running this command
  - To inspect the render plan without Blender: npm run blender:render -- ${project} --dry-run
`);
    process.exit(1);
  }

  const blenderArgs = ['--background', '--python', scriptPath, '--', ...pyArgs];
  console.log(`Running: "${blenderExe}" ${blenderArgs.join(' ')}`);
  const res = spawnSync(blenderExe, blenderArgs, { stdio: 'inherit' });

  const outDir = path.join(projectDir, 'assets', 'blender-3d');
  if (res.status === 0 && fs.existsSync(outDir)) {
    const files = fs.readdirSync(outDir).filter((f) => /\.(mp4|webm|png|jpg|jpeg|webp)$/i.test(f));
    console.log(`\n[blender:render] Done! ${files.length} asset file(s) ready in public/projects/${project}/assets/blender-3d/`);
    console.log(`[blender:render] Next: npm run studio Blender3D ${project}\n`);
  }

  process.exit(res.status ?? 1);
}

main();
