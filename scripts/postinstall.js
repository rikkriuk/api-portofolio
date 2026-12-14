const fs = require('node:fs');
const path = require('node:path');

const PEER_PACKAGES = [
  '@nestjs',
  'class-transformer',
  'class-validator',
  'rxjs',
  'reflect-metadata',
  'sequelize',
  'sequelize-typescript',
];

const scopeDir = path.resolve(__dirname, '..', 'node_modules', '@rikkriuk');
if (!fs.existsSync(scopeDir)) process.exit(0);

for (const entry of fs.readdirSync(scopeDir)) {
  const nestedNodeModules = path.join(scopeDir, entry, 'node_modules');
  if (!fs.existsSync(nestedNodeModules)) continue;
  for (const pkg of PEER_PACKAGES) {
    const target = path.join(nestedNodeModules, pkg);
    if (fs.existsSync(target)) {
      fs.rmSync(target, { recursive: true, force: true });
    }
  }
}
