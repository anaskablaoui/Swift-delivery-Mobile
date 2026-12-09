'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const [settingsRows] = await queryInterface.sequelize.query('SELECT COUNT(*) AS count FROM settings');
    if (Number(settingsRows[0].count) > 0) {
      return;
    }

    await queryInterface.bulkInsert('settings', [
      {
        id: 1,
        tarifKm: 3.5,
        prixbase: 15.0,
        fraisLivreur: 0.2
      }
    ]);
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('settings', null, {});
  },
};
