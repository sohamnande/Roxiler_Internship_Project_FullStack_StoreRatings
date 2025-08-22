const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Op, Sequelize } = require('sequelize');
const { User, Store, Rating } = require('../models');
const isValidPassword = require('../validators/passwordValidator');
const { JWT_SECRET } = require('../config/appConfig');

exports.signup = async (req, res) => {
  try {
    const { name, email, password, address } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    if (!isValidPassword(password)) {
      return res.status(400).json({ error: 'Password must contain at least one uppercase letter and one special character' });
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashedPassword, address, role: 'normal_user' });

    res.status(201).json({ message: 'User created successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }
    
    // Add name to JWT payload here
    const payload = { id: user.id, role: user.role, email: user.email, name: user.name };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });
    res.json({ token });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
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

exports.listStores = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, address } = req.query;
    const where = {};
    if (name) where.name = { [Op.like]: `%${name}%` };
    if (address) where.address = { [Op.like]: `%${address}%` };

    // Include Store email and owner relation for ownerName
    const stores = await Store.findAll({
      where,
      attributes: ['id', 'name', 'address', 'email'],
      include: [
        {
          model: Rating,
          attributes: []
        },
        {
          model: User, // Include store owner (assuming association 'User' from Store.ownerId)
          as: 'owner',
          attributes: ['name']
        }
      ],
      raw: true,
      group: ['Store.id', 'owner.id'],
      attributes: {
        include: [
          [Sequelize.fn('AVG', Sequelize.col('Ratings.ratingValue')), 'overallRating']
        ]
      }
    });

    const storeIds = stores.map(s => s.id);
    const userRatings = await Rating.findAll({
      where: { userId, storeId: storeIds },
      attributes: ['storeId', 'ratingValue']
    });

    const userRatingsMap = {};
    userRatings.forEach(r => { userRatingsMap[r.storeId] = r.ratingValue; });

    const result = stores.map(store => ({
      id: store.id,
      name: store.name,
      address: store.address,
      email: store.email,
      overallRating: parseFloat(store.overallRating) || 0,
      userSubmittedRating: userRatingsMap[store.id] || null,
      ownerName: store['owner.name'] || 'Unknown'  // Note raw includes nested owner name as 'owner.name'
    }));

    res.json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error fetching stores' });
  }
};

exports.logout = (req, res) => {
  res.json({ message: 'Logged out successfully' });
};
