const { DataTypes } = require('sequelize');
const sequelize = require('../database');  // Adjust path if needed

const User = sequelize.define('User', {
  name: {
    type: DataTypes.STRING(60),
    allowNull: false,
    validate: {
      len: {
        args: [3, 60],
        msg: 'Name must be between 3 and 60 characters',
      },
    },
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: {
        msg: 'Email must be valid',
      },
    },
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  address: {
    type: DataTypes.STRING(400),
    allowNull: true,
  },
  role: {
    type: DataTypes.ENUM('system_admin', 'normal_user', 'store_owner'),
    defaultValue: 'normal_user',
    allowNull: false,
  },
}, {
  timestamps: true,
  tableName: 'users',
});

module.exports = User;
