'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (qi, Sequelize) {
    await qi.createTable('products', {
      id:           { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      lot_number:   { type: Sequelize.STRING, allowNull: false },        
      name:         { type: Sequelize.STRING, allowNull: false },              
      price:        { type: Sequelize.DECIMAL(12,2), allowNull: false },       
      stock:        { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      received_at:  { type: Sequelize.DATEONLY, allowNull: false },
      createdAt:    { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updatedAt:    { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') }
    });
  },
  
  async down(qi) {
    await qi.dropTable('products');
  }
};
