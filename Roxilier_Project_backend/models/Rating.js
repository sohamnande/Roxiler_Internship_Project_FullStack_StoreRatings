const { DataTypes } = require('sequelize');
const sequelize = require('../database');
const User = require('./User');
const Store = require('./Store');

const Rating = sequelize.define('Rating', {
  ratingValue: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 5,
    },
  },
}, {
  timestamps: true,
  tableName: 'ratings',
});

// Associations
Rating.belongsTo(User, { foreignKey: 'userId' });
User.hasMany(Rating, { foreignKey: 'userId' });

Rating.belongsTo(Store, { foreignKey: 'storeId' });
Store.hasMany(Rating, { foreignKey: 'storeId' });

module.exports = Rating;
