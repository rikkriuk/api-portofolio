'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('portfolio_site_profiles', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.STRING(40),
        defaultValue: 'default',
      },
      general: {
        allowNull: false,
        type: Sequelize.JSONB,
        defaultValue: {},
      },
      hero: {
        allowNull: false,
        type: Sequelize.JSONB,
        defaultValue: {},
      },
      resume: {
        allowNull: false,
        type: Sequelize.JSONB,
        defaultValue: {},
      },
      languages: {
        allowNull: false,
        type: Sequelize.JSONB,
        defaultValue: [],
      },
      socials: {
        allowNull: false,
        type: Sequelize.JSONB,
        defaultValue: [],
      },
      sections: {
        allowNull: false,
        type: Sequelize.JSONB,
        defaultValue: {},
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });

    await queryInterface.createTable('portfolio_skills', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
      },
      kind: {
        allowNull: false,
        type: Sequelize.ENUM('TECH', 'SOFT'),
        defaultValue: 'TECH',
      },
      name: {
        allowNull: false,
        type: Sequelize.STRING(100),
      },
      iconUrl: {
        allowNull: true,
        type: Sequelize.STRING(500),
      },
      iconKey: {
        allowNull: true,
        type: Sequelize.STRING(60),
      },
      accentBg: {
        allowNull: true,
        type: Sequelize.STRING(80),
      },
      showInMarquee: {
        allowNull: false,
        type: Sequelize.BOOLEAN,
        defaultValue: true,
      },
      showInArena: {
        allowNull: false,
        type: Sequelize.BOOLEAN,
        defaultValue: true,
      },
      titleId: {
        allowNull: true,
        type: Sequelize.STRING(180),
      },
      descriptionId: {
        allowNull: true,
        type: Sequelize.TEXT,
      },
      titleEn: {
        allowNull: true,
        type: Sequelize.STRING(180),
      },
      descriptionEn: {
        allowNull: true,
        type: Sequelize.TEXT,
      },
      sortOrder: {
        allowNull: false,
        type: Sequelize.INTEGER,
        defaultValue: 0,
      },
      isActive: {
        allowNull: false,
        type: Sequelize.BOOLEAN,
        defaultValue: true,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      deletedAt: {
        allowNull: true,
        type: Sequelize.DATE,
      },
    });

    await queryInterface.createTable('portfolio_projects', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
      },
      slug: {
        allowNull: false,
        type: Sequelize.STRING(100),
        unique: true,
      },
      category: {
        allowNull: false,
        type: Sequelize.ENUM('fullstack', 'frontend', 'backend'),
        defaultValue: 'fullstack',
      },
      year: {
        allowNull: false,
        type: Sequelize.STRING(40),
      },
      bgColor: {
        allowNull: false,
        type: Sequelize.STRING(100),
        defaultValue: 'bg-[#FFE066]',
      },
      rotate: {
        allowNull: false,
        type: Sequelize.STRING(60),
        defaultValue: 'md:-rotate-1',
      },
      colSpan: {
        allowNull: false,
        type: Sequelize.STRING(60),
        defaultValue: 'md:col-span-6',
      },
      artStyle: {
        allowNull: false,
        type: Sequelize.STRING(60),
        defaultValue: 'honda-orico',
      },
      thumbnailUrl: {
        allowNull: true,
        type: Sequelize.STRING(500),
      },
      liveUrl: {
        allowNull: true,
        type: Sequelize.STRING(500),
      },
      repoUrl: {
        allowNull: true,
        type: Sequelize.STRING(500),
      },
      stack: {
        allowNull: false,
        type: Sequelize.JSONB,
        defaultValue: [],
      },
      titleId: {
        allowNull: false,
        type: Sequelize.STRING(200),
      },
      badgeLabelId: {
        allowNull: false,
        type: Sequelize.STRING(100),
      },
      descriptionId: {
        allowNull: false,
        type: Sequelize.TEXT,
      },
      highlightsId: {
        allowNull: false,
        type: Sequelize.JSONB,
        defaultValue: [],
      },
      titleEn: {
        allowNull: false,
        type: Sequelize.STRING(200),
      },
      badgeLabelEn: {
        allowNull: false,
        type: Sequelize.STRING(100),
      },
      descriptionEn: {
        allowNull: false,
        type: Sequelize.TEXT,
      },
      highlightsEn: {
        allowNull: false,
        type: Sequelize.JSONB,
        defaultValue: [],
      },
      sortOrder: {
        allowNull: false,
        type: Sequelize.INTEGER,
        defaultValue: 0,
      },
      isActive: {
        allowNull: false,
        type: Sequelize.BOOLEAN,
        defaultValue: true,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      deletedAt: {
        allowNull: true,
        type: Sequelize.DATE,
      },
    });

    await queryInterface.createTable('portfolio_experiences', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
      },
      companyName: {
        allowNull: false,
        type: Sequelize.STRING(180),
      },
      shortCode: {
        allowNull: false,
        type: Sequelize.STRING(30),
      },
      addressId: {
        allowNull: false,
        type: Sequelize.STRING(180),
      },
      addressEn: {
        allowNull: false,
        type: Sequelize.STRING(180),
      },
      roles: {
        allowNull: false,
        type: Sequelize.JSONB,
        defaultValue: [],
      },
      sortOrder: {
        allowNull: false,
        type: Sequelize.INTEGER,
        defaultValue: 0,
      },
      isActive: {
        allowNull: false,
        type: Sequelize.BOOLEAN,
        defaultValue: true,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      deletedAt: {
        allowNull: true,
        type: Sequelize.DATE,
      },
    });

    await queryInterface.createTable('portfolio_educations', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
      },
      kind: {
        allowNull: false,
        type: Sequelize.ENUM('EDUCATION', 'BOOTCAMP'),
        defaultValue: 'EDUCATION',
      },
      name: {
        allowNull: false,
        type: Sequelize.STRING(180),
      },
      startAt: {
        allowNull: true,
        type: Sequelize.INTEGER,
      },
      endAt: {
        allowNull: true,
        type: Sequelize.INTEGER,
      },
      isOngoing: {
        allowNull: false,
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      periodLabelId: {
        allowNull: true,
        type: Sequelize.STRING(100),
      },
      periodLabelEn: {
        allowNull: true,
        type: Sequelize.STRING(100),
      },
      location: {
        allowNull: false,
        type: Sequelize.STRING(140),
      },
      serviceById: {
        allowNull: true,
        type: Sequelize.STRING(140),
      },
      serviceByEn: {
        allowNull: true,
        type: Sequelize.STRING(140),
      },
      degreeOrProgramId: {
        allowNull: false,
        type: Sequelize.STRING(180),
      },
      degreeOrProgramEn: {
        allowNull: false,
        type: Sequelize.STRING(180),
      },
      summaryId: {
        allowNull: false,
        type: Sequelize.TEXT,
      },
      summaryEn: {
        allowNull: false,
        type: Sequelize.TEXT,
      },
      highlightsId: {
        allowNull: false,
        type: Sequelize.JSONB,
        defaultValue: [],
      },
      highlightsEn: {
        allowNull: false,
        type: Sequelize.JSONB,
        defaultValue: [],
      },
      tagsId: {
        allowNull: false,
        type: Sequelize.JSONB,
        defaultValue: [],
      },
      tagsEn: {
        allowNull: false,
        type: Sequelize.JSONB,
        defaultValue: [],
      },
      cardClass: {
        allowNull: false,
        type: Sequelize.STRING(120),
        defaultValue: 'bg-[#B2F2BB] -rotate-1',
      },
      sortOrder: {
        allowNull: false,
        type: Sequelize.INTEGER,
        defaultValue: 0,
      },
      isActive: {
        allowNull: false,
        type: Sequelize.BOOLEAN,
        defaultValue: true,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      deletedAt: {
        allowNull: true,
        type: Sequelize.DATE,
      },
    });

    await queryInterface.createTable('portfolio_certificates', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
      },
      name: {
        allowNull: false,
        type: Sequelize.STRING(200),
      },
      issuer: {
        allowNull: false,
        type: Sequelize.STRING(140),
      },
      category: {
        allowNull: false,
        type: Sequelize.STRING(60),
      },
      credentialId: {
        allowNull: false,
        type: Sequelize.STRING(140),
      },
      url: {
        allowNull: false,
        type: Sequelize.STRING(500),
      },
      previewEmbedUrl: {
        allowNull: true,
        type: Sequelize.STRING(500),
      },
      bg: {
        allowNull: false,
        type: Sequelize.STRING(80),
        defaultValue: 'bg-white',
      },
      sortOrder: {
        allowNull: false,
        type: Sequelize.INTEGER,
        defaultValue: 0,
      },
      isActive: {
        allowNull: false,
        type: Sequelize.BOOLEAN,
        defaultValue: true,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      deletedAt: {
        allowNull: true,
        type: Sequelize.DATE,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('portfolio_certificates');
    await queryInterface.dropTable('portfolio_educations');
    await queryInterface.dropTable('portfolio_experiences');
    await queryInterface.dropTable('portfolio_projects');
    await queryInterface.dropTable('portfolio_skills');
    await queryInterface.dropTable('portfolio_site_profiles');
  },
};
