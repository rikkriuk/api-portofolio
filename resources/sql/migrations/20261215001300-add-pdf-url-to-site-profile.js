'use strict';

const DEFAULT_RESUME_PDF_URL =
  'https://docs.google.com/document/d/1nKpGcu3sPUYM49L_3wNS47XOlJUbspubtGHnKuUk8gU/edit?usp=sharing';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('portfolio_site_profiles', 'pdfUrl', {
      type: Sequelize.STRING(1000),
      allowNull: true,
    });

    await queryInterface.sequelize.query(
      `
        UPDATE portfolio_site_profiles
        SET "pdfUrl" = COALESCE(
          NULLIF(TRIM(resume->'id'->>'pdfUrl'), ''),
          NULLIF(TRIM(resume->'en'->>'pdfUrl'), ''),
          NULLIF(TRIM(general->>'pdfUrl'), ''),
          :defaultPdfUrl
        )
        WHERE id = 'default' AND ("pdfUrl" IS NULL OR TRIM("pdfUrl") = '');
      `,
      {
        replacements: { defaultPdfUrl: DEFAULT_RESUME_PDF_URL },
      },
    );
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('portfolio_site_profiles', 'pdfUrl');
  },
};
