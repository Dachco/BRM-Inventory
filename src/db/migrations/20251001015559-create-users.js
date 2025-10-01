'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (qi, Sequelize) {
    await qi.createTable('users', {
      id:            { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      name:          { type: Sequelize.STRING,  allowNull: false },
      email:         { type: Sequelize.STRING,  allowNull: false, unique: true },
      password_hash: { type: Sequelize.STRING,  allowNull: false },
      role:          { type: Sequelize.ENUM('ADMIN','CLIENT'), allowNull: false, defaultValue: 'CLIENT' },
      createdAt:     { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updatedAt:     { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') }
    });
  },

  async down (qi) {
    await qi.dropTable('users');
  }
};
