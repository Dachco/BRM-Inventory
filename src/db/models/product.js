module.exports = (sequelize, DataTypes) => {
    const Product = sequelize.define('Product', {
      lot_number: { type: DataTypes.STRING, allowNull: false },
      name: { type: DataTypes.STRING, allowNull: false },
      price: { type: DataTypes.DECIMAL(12,2), allowNull: false },
      stock: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      received_at: { type: DataTypes.DATEONLY, allowNull: false }
    }, { tableName: 'products' });
  
    Product.associate = (models) => {
      Product.hasMany(models.OrderItem, { foreignKey: 'productId' });
    };
  
    return Product;
  };
  