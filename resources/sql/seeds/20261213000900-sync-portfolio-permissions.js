'use strict';

const ROLE_SUPERADMIN_ID = 'e44ab868-2a58-4b7c-a448-b5547eca263a';

const PORTFOLIO_PERMISSIONS = {
  CONTACT: ['LIST', 'DETAIL', 'UPDATE', 'SOFT_DELETE'],
  SITE_PROFILE: ['DETAIL', 'UPDATE'],
  SKILL: ['LIST', 'DETAIL', 'CREATE', 'UPDATE', 'SOFT_DELETE'],
  PROJECT: ['LIST', 'DETAIL', 'CREATE', 'UPDATE', 'SOFT_DELETE'],
  EXPERIENCE: ['LIST', 'DETAIL', 'CREATE', 'UPDATE', 'SOFT_DELETE'],
  EDUCATION: ['LIST', 'DETAIL', 'CREATE', 'UPDATE', 'SOFT_DELETE'],
  CERTIFICATE: ['LIST', 'DETAIL', 'CREATE', 'UPDATE', 'SOFT_DELETE'],
};

module.exports = {
  async up(queryInterface) {
    const [rows] = await queryInterface.sequelize.query(
      'SELECT id, permissions FROM roles WHERE id = :id LIMIT 1',
      { replacements: { id: ROLE_SUPERADMIN_ID } },
    );
    if (!rows || rows.length === 0) return;

    const current = rows[0].permissions || {};
    const merged = { ...current, ...PORTFOLIO_PERMISSIONS };

    await queryInterface.sequelize.query(
      'UPDATE roles SET permissions = :permissions, "updatedAt" = NOW() WHERE id = :id',
      {
        replacements: {
          id: ROLE_SUPERADMIN_ID,
          permissions: JSON.stringify(merged),
        },
      },
    );
  },

  async down(queryInterface) {
    const [rows] = await queryInterface.sequelize.query(
      'SELECT id, permissions FROM roles WHERE id = :id LIMIT 1',
      { replacements: { id: ROLE_SUPERADMIN_ID } },
    );
    if (!rows || rows.length === 0) return;

    const next = { ...(rows[0].permissions || {}) };
    for (const key of Object.keys(PORTFOLIO_PERMISSIONS)) {
      delete next[key];
    }

    await queryInterface.sequelize.query(
      'UPDATE roles SET permissions = :permissions, "updatedAt" = NOW() WHERE id = :id',
      {
        replacements: {
          id: ROLE_SUPERADMIN_ID,
          permissions: JSON.stringify(next),
        },
      },
    );
  },
};
