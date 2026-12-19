'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('portfolio_projects');
    if (!table.totalUsers) {
      await queryInterface.addColumn('portfolio_projects', 'totalUsers', {
        type: Sequelize.STRING(60),
        allowNull: true,
      });
    }
  },

  async down(queryInterface) {
    const table = await queryInterface.describeTable('portfolio_projects');
    if (table.totalUsers) {
      await queryInterface.removeColumn('portfolio_projects', 'totalUsers');
    }
  },
};
