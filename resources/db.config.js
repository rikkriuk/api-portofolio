const path = require('node:path');
const dotenv = require('dotenv');

const candidates = [
  process.env.ENV_PATH,
  path.resolve(__dirname, '..', '.env.local'),
  path.resolve(__dirname, '..', '.env'),
].filter(Boolean);

for (const envPath of candidates) {
  const result = dotenv.config({ path: envPath });
  if (!result.error) break;
}

const baseConfig = {
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'api_portofolio',
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 5432),
  dialect: 'postgres',
  seederStorage: 'sequelize',
  logging: false,
};

module.exports = {
  local: { ...baseConfig },
  development: { ...baseConfig },
  production: { ...baseConfig },
};
