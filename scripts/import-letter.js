#!/usr/bin/env node
'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const dotenv = require('dotenv');
const { Sequelize, QueryTypes } = require('sequelize');

const appDir = path.resolve(__dirname, '..');
for (const envFile of ['.env.local', '.env']) {
  const fullPath = path.join(appDir, envFile);
  if (fs.existsSync(fullPath)) {
    dotenv.config({ path: fullPath });
    break;
  }
}

const {
  encryptLetterPayload,
  hashLetterAccessCode,
  hashLetterName,
} = require(path.join(appDir, 'dist', 'modules', 'letters', 'letter-crypto.helper.js'));

async function main() {
  const legacyBackendDir = path.resolve(
    process.argv[2] || path.join(appDir, '..', 'letters', 'backend'),
  );
  const slug = String(process.argv[3] || 'default').trim().toLowerCase();

  const legacyEnvPath = path.join(legacyBackendDir, '.env');
  const legacyLetterPath = path.join(legacyBackendDir, 'data', 'letter.json');
  const legacyAudioPath = path.join(legacyBackendDir, 'assets', 'song.mp3');

  if (!fs.existsSync(legacyLetterPath)) {
    throw new Error(`letter.json not found at ${legacyLetterPath}`);
  }

  const legacyEnv = fs.existsSync(legacyEnvPath)
    ? dotenv.parse(fs.readFileSync(legacyEnvPath, 'utf8'))
    : {};
  const letterJson = JSON.parse(fs.readFileSync(legacyLetterPath, 'utf8'));

  const recipientName = String(
    legacyEnv.VALID_NAME || letterJson.recipientName || '',
  ).trim();
  const accessCode = String(legacyEnv.ACCESS_CODE || '').trim();
  if (!recipientName || !accessCode) {
    throw new Error(
      'VALID_NAME and ACCESS_CODE must be present in the source .env or provided explicitly.',
    );
  }

  const encKey =
    (process.env.LETTER_ENCRYPTION_KEY || '').trim() ||
    (process.env.JWT_SECRET || '').trim() ||
    'local-dev-jwt-secret-key-min-32-chars!!';

  const payload = {
    theme: letterJson.theme || 'rose-moon',
    recipientName,
    title: letterJson.title || '',
    kicker: letterJson.kicker || '',
    stampText: letterJson.stampText || '',
    closingSign: letterJson.closingSign || '',
    outroText: letterJson.outroText || '',
    authorInitial: letterJson.authorInitial || '',
    postmark: letterJson.postmark || {
      top: '',
      big: '',
      bottom: '',
    },
    song: letterJson.song || null,
    moments: Array.isArray(letterJson.moments) ? letterJson.moments : [],
  };

  let audioFilename = null;
  if (fs.existsSync(legacyAudioPath)) {
    const privateDir = process.env.PRIVATE_ASSETS_DIR?.trim()
      ? path.resolve(process.env.PRIVATE_ASSETS_DIR.trim(), 'letters')
      : path.resolve(appDir, 'private-assets', 'letters');
    fs.mkdirSync(privateDir, { recursive: true });
    audioFilename = `letter-${slug}.mp3`;
    fs.copyFileSync(legacyAudioPath, path.join(privateDir, audioFilename));
  }

  const dbConfig = require(path.join(appDir, 'resources', 'db.config.js'))[
    process.env.NODE_ENV || 'development'
  ];
  const sequelize = new Sequelize(
    dbConfig.database,
    dbConfig.username,
    dbConfig.password,
    {
      host: dbConfig.host,
      port: dbConfig.port,
      dialect: 'postgres',
      logging: false,
    },
  );

  try {
    await sequelize.authenticate();
    const existing = await sequelize.query(
      'SELECT id FROM portfolio_letters WHERE slug = :slug LIMIT 1',
      { replacements: { slug }, type: QueryTypes.SELECT },
    );

    const nameHash = hashLetterName(recipientName, encKey);
    const codeHash = hashLetterAccessCode(accessCode);
    const encryptedPayload = encryptLetterPayload(payload, encKey);

    if (existing.length > 0) {
      await sequelize.query(
        `
          UPDATE portfolio_letters
          SET
            "isActive" = true,
            "notifyTelegram" = true,
            "recipientNameHash" = :nameHash,
            "accessCodeHash" = :codeHash,
            "encryptedPayload" = :encryptedPayload,
            "audioFilename" = COALESCE(:audioFilename, "audioFilename"),
            "tokenVersion" = "tokenVersion" + 1,
            "updatedAt" = NOW()
          WHERE slug = :slug
        `,
        {
          replacements: {
            slug,
            nameHash,
            codeHash,
            encryptedPayload,
            audioFilename,
          },
        },
      );
      console.log(`Updated existing portfolio_letters row (slug=${slug}, audio=${Boolean(audioFilename)}).`);
    } else {
      await sequelize.query(
        `
          INSERT INTO portfolio_letters (
            id, slug, "isActive", "notifyTelegram",
            "recipientNameHash", "accessCodeHash", "encryptedPayload",
            "audioFilename", "tokenVersion", "accessCount", "createdAt", "updatedAt"
          ) VALUES (
            :id, :slug, true, true,
            :nameHash, :codeHash, :encryptedPayload,
            :audioFilename, 1, 0, NOW(), NOW()
          )
        `,
        {
          replacements: {
            id: crypto.randomUUID(),
            slug,
            nameHash,
            codeHash,
            encryptedPayload,
            audioFilename,
          },
        },
      );
      console.log(`Inserted portfolio_letters row (slug=${slug}, audio=${Boolean(audioFilename)}).`);
    }
  } finally {
    await sequelize.close();
  }
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
