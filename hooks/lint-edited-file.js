// PostToolUse hook: after Claude edits or writes a .js file, run ESLint on that
// file using the ESLint install and config of the project the file belongs to.
// Lint errors, or ESLint failing to run at all, exit 2 so the report goes back
// to Claude. Files with no ESLint config above them are left alone.
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const CONFIGS = ['eslint.config.js', 'eslint.config.mjs', 'eslint.config.cjs', '.eslintrc.json', '.eslintrc.js'];

function findProjectDir(file) {
  let dir = path.dirname(file);
  while (true) {
    if (CONFIGS.some((c) => fs.existsSync(path.join(dir, c)))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

let input = '';
process.stdin.on('data', (chunk) => (input += chunk));
process.stdin.on('end', () => {
  let filePath;
  try {
    filePath = JSON.parse(input).tool_input.file_path;
  } catch {
    process.exit(0);
  }
  if (!filePath || !filePath.endsWith('.js') || filePath.includes('node_modules')) process.exit(0);

  const file = path.resolve(filePath);
  const projectDir = findProjectDir(file);
  if (!projectDir) process.exit(0);

  const result = spawnSync('npx', ['--no-install', 'eslint', file], {
    cwd: projectDir,
    encoding: 'utf8',
    shell: true,
  });

  if (result.status === 0) process.exit(0);
  if (result.status === 1) {
    process.stderr.write(`ESLint found problems in ${filePath}:\n${result.stdout}`);
  } else {
    const reason = result.error ? result.error.message : `${result.stderr || result.stdout}`.trim();
    process.stderr.write(`Lint hook could not check ${filePath} (ESLint exit ${result.status}). Run npm install in ${projectDir}:\n${reason}\n`);
  }
  process.exit(2);
});
