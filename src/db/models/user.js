module.exports = (sequelize, DataTypes) => {
    const User = sequelize.define('User', {
      name: { type: DataTypes.STRING, allowNull: false },
      email: { type: DataTypes.STRING, unique: true, allowNull: false },
      password_hash: { type: DataTypes.STRING, allowNull: false },
      role: { type: DataTypes.ENUM('ADMIN','CLIENT'), defaultValue: 'CLIENT', allowNull: false }
    }, { tableName: 'users' });
  
    User.associate = (models) => {
      User.hasMany(models.Order, { foreignKey: 'userId' });
    };
  
    return User;
  };
  