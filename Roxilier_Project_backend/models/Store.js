const { DataTypes } = require('sequelize');
const sequelize = require('../database');
const User = require('./User');

const Store = sequelize.define('Store', {
  name: {
    type: DataTypes.STRING(60),
    allowNull: false,
    validate: {
      len: {
        args: [1, 60],
        msg: 'Store name must be between 1 and 60 characters',
      },
    },
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      isEmail: {
        msg: 'Email must be valid',
      },
    },
  },
  address: {
    type: DataTypes.STRING(400),
    allowNull: true,
  },
}, {
  timestamps: true,
  tableName: 'stores',
});

// Association: Store belongs to a Store Owner (User)
Store.belongsTo(User, { as: 'owner', foreignKey: 'ownerId' });
User.hasMany(Store, { as: 'stores', foreignKey: 'ownerId' });

module.exports = Store;
