'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('portfolio_experiences');
    if (!table.logoUrl) {
      await queryInterface.addColumn('portfolio_experiences', 'logoUrl', {
        type: Sequelize.STRING(500),
        allowNull: true,
      });
    }
  },

  async down(queryInterface) {
    const table = await queryInterface.describeTable('portfolio_experiences');
    if (table.logoUrl) {
      await queryInterface.removeColumn('portfolio_experiences', 'logoUrl');
    }
  },
};
