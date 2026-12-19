'use strict';

const ROLE_SUPERADMIN_ID = 'e44ab868-2a58-4b7c-a448-b5547eca263a';
const LETTER_PERMISSIONS = {
  LETTER: ['DETAIL', 'UPDATE'],
};

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const tables = await queryInterface.showAllTables();
    const hasTable = tables.some(
      (t) => (typeof t === 'string' ? t : t.tableName) === 'portfolio_letters',
    );

    if (!hasTable) {
      await queryInterface.createTable('portfolio_letters', {
        id: {
          type: Sequelize.UUID,
          primaryKey: true,
          allowNull: false,
          defaultValue: Sequelize.UUIDV4,
        },
        slug: {
          type: Sequelize.STRING(64),
          allowNull: false,
          unique: true,
          defaultValue: 'default',
        },
        isActive: {
          type: Sequelize.BOOLEAN,
          allowNull: false,
          defaultValue: true,
        },
        notifyTelegram: {
          type: Sequelize.BOOLEAN,
          allowNull: false,
          defaultValue: true,
        },
        recipientNameHash: {
          type: Sequelize.STRING(128),
          allowNull: false,
          defaultValue: '',
        },
        accessCodeHash: {
          type: Sequelize.STRING(255),
          allowNull: false,
          defaultValue: '',
        },
        encryptedPayload: {
          type: Sequelize.TEXT,
          allowNull: false,
          defaultValue: '',
        },
        audioFilename: {
          type: Sequelize.STRING(255),
          allowNull: true,
        },
        tokenVersion: {
          type: Sequelize.INTEGER,
          allowNull: false,
          defaultValue: 1,
        },
        accessCount: {
          type: Sequelize.INTEGER,
          allowNull: false,
          defaultValue: 0,
        },
        lastAccessedAt: {
          type: Sequelize.DATE,
          allowNull: true,
        },
        createdAt: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.literal('NOW()'),
        },
        updatedAt: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.literal('NOW()'),
        },
        deletedAt: {
          type: Sequelize.DATE,
          allowNull: true,
        },
      });
    }

    const [rows] = await queryInterface.sequelize.query(
      'SELECT id, permissions FROM roles WHERE id = :id LIMIT 1',
      { replacements: { id: ROLE_SUPERADMIN_ID } },
    );
    if (rows && rows.length > 0) {
      const current = rows[0].permissions || {};
      const merged = { ...current, ...LETTER_PERMISSIONS };
      await queryInterface.sequelize.query(
        'UPDATE roles SET permissions = :permissions, "updatedAt" = NOW() WHERE id = :id',
        {
          replacements: {
            id: ROLE_SUPERADMIN_ID,
            permissions: JSON.stringify(merged),
          },
        },
      );
    }
  },

  async down(queryInterface) {
    const [rows] = await queryInterface.sequelize.query(
      'SELECT id, permissions FROM roles WHERE id = :id LIMIT 1',
      { replacements: { id: ROLE_SUPERADMIN_ID } },
    );
    if (rows && rows.length > 0) {
      const next = { ...(rows[0].permissions || {}) };
      delete next.LETTER;
      await queryInterface.sequelize.query(
        'UPDATE roles SET permissions = :permissions, "updatedAt" = NOW() WHERE id = :id',
        {
          replacements: {
            id: ROLE_SUPERADMIN_ID,
            permissions: JSON.stringify(next),
          },
        },
      );
    }

    await queryInterface.dropTable('portfolio_letters');
  },
};
