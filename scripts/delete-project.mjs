import fs from 'node:fs';
import path from 'node:path';
import { parseCliArgs } from './lib/styles.mjs';

function main() {
  const { flags, positionals } = parseCliArgs(process.argv.slice(2));
  const rawProject =
    typeof flags.project === 'string' ? flags.project.trim() : positionals[0]?.trim() ?? '';

  if (!rawProject || flags.help) {
    console.log(`
Usage:
  npm run delete-project <project-name>
  npm run delete-project -- --project=<project-name>
`);
    process.exit(flags.help ? 0 : 1);
  }

  // Guard against path traversal
  if (rawProject.includes('..') || rawProject.includes('/') || rawProject.includes('\\')) {
    console.error(`Invalid project name: "${rawProject}"`);
    process.exit(1);
  }

  const projectDir = path.join(process.cwd(), 'public', 'projects', rawProject);
  const outDir = path.join(process.cwd(), 'out');

  let removedAnything = false;

  if (fs.existsSync(projectDir)) {
    fs.rmSync(projectDir, { recursive: true, force: true });
    console.log(`Deleted project folder: public/projects/${rawProject}`);
    removedAnything = true;
  } else {
    console.log(`No project folder found at: public/projects/${rawProject}`);
  }

  if (fs.existsSync(outDir)) {
    const prefix = `${rawProject}-`;
    for (const file of fs.readdirSync(outDir)) {
      if (file.startsWith(prefix)) {
        const target = path.join(outDir, file);
        fs.rmSync(target, { recursive: true, force: true });
        console.log(`Deleted output file: out/${file}`);
        removedAnything = true;
      }
    }
  }

  if (!removedAnything) {
    console.log(`Nothing to delete for project "${rawProject}".`);
  }
}

main();
