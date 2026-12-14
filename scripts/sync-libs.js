const fs = require('node:fs');
const path = require('node:path');

const srcRoot = path.resolve(__dirname, '..', '..', 'libs', 'libs-auth');
const destRoot = path.resolve(
  __dirname,
  '..',
  'node_modules',
  '@rikkriuk',
  'libs-auth',
);

if (!fs.existsSync(srcRoot)) {
  console.error('Local libs-auth directory not found:', srcRoot);
  process.exit(1);
}

fs.mkdirSync(destRoot, { recursive: true });
for (const item of ['dist', 'resources', 'package.json']) {
  const from = path.join(srcRoot, item);
  const to = path.join(destRoot, item);
  if (!fs.existsSync(from)) continue;
  fs.rmSync(to, { recursive: true, force: true });
  fs.cpSync(from, to, { recursive: true });
}

require('./postinstall.js');
console.log('Synced @rikkriuk/libs-auth (dist, resources, package.json) from local libs.');
