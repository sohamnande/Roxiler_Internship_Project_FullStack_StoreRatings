const Sequelize = require('sequelize');
const { Store, Rating, User } = require('../models');
const bcrypt = require('bcryptjs');
const isValidPassword = require('../validators/passwordValidator');

exports.getMyStores = async (req, res) => {
  try {
    const ownerId = req.user.id;

    const stores = await Store.findAll({
      where: { ownerId },
      attributes: {
        include: [
          [Sequelize.fn('AVG', Sequelize.col('Ratings.ratingValue')), 'averageRating']
        ],
      },
      include: [{
        model: Rating,
        attributes: []
      }],
      group: ['Store.id']
    });

    res.json(stores);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error fetching stores' });
  }
};

exports.getStoreRatingsWithUsers = async (req, res) => {
  try {
    const ownerId = req.user.id;
    const storeId = req.params.storeId;

    const store = await Store.findOne({
      where: { id: storeId, ownerId }
    });

    if (!store) {
      return res.status(403).json({ error: 'You do not own this store' });
    }

    const ratings = await Rating.findAll({
      where: { storeId },
      include: [{ model: User, attributes: ['id', 'name', 'email'] }]
    });

    res.json(ratings);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error fetching ratings' });
  }
};

exports.updatePassword = async (req, res) => {
  try {
    const userId = req.user.id;
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword) {
      return res.status(400).json({ error: 'Old password and new password are required' });
    }
    const user = await User.findByPk(userId);
    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Old password is incorrect' });
    }
    if (!isValidPassword(newPassword)) {
      return res.status(400).json({ error: 'New password must contain at least one uppercase letter and one special character' });
    }
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();
    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error updating password' });
  }
};

exports.logout = (req, res) => {
  res.json({ message: 'Logged out successfully' });
};
