const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'dist');
const files = [
  'package.json',
  'package-lock.json',
  'src/app.js',
  'src/prompt.js',
  'src/server.js'
];

for (const file of files.filter((entry) => entry.endsWith('.js'))) {
  execFileSync(process.execPath, ['--check', path.join(root, file)], { stdio: 'inherit' });
}

fs.rmSync(output, { recursive: true, force: true });

for (const file of files) {
  const destination = path.join(output, file);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.copyFileSync(path.join(root, file), destination);
}

console.log(`Pacote de deploy criado em ${output}`);
