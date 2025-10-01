module.exports = (sequelize, DataTypes) => {
    const Order = sequelize.define('Order', {
      total: { type: DataTypes.DECIMAL(12,2), allowNull: false, defaultValue: 0 }
    }, { tableName: 'orders' });
  
    Order.associate = (models) => {
      Order.belongsTo(models.User, { foreignKey: 'userId' });
      Order.hasMany(models.OrderItem, { foreignKey: 'orderId' });
    };
  
    return Order;
  };