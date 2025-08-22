const bcrypt = require('bcryptjs');
const { Op, Sequelize } = require('sequelize');
const { Store, User, Rating } = require('../models');
const isValidPassword = require('../validators/passwordValidator');

exports.getDashboardData = async (req, res) => {
  try {
    const totalUsers = await User.count();
    const totalStores = await Store.count();
    const totalRatings = await Rating.count();

    res.json({ totalUsers, totalStores, totalRatings });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error fetching dashboard data' });
  }
};

exports.createStore = async (req, res) => {
  try {
    const { name, email, address, ownerId } = req.body;
    if (!name || !email || !ownerId) {
      return res.status(400).json({ error: 'Name, email, and ownerId are required' });
    }

    const owner = await User.findOne({ where: { id: ownerId, role: 'store_owner' } });
    if (!owner) {
      return res.status(400).json({ error: 'Owner must be a valid store_owner' });
    }

    const newStore = await Store.create({ name, email, address, ownerId });
    res.status(201).json(newStore);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error creating store' });
  }
};

exports.createUser = async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;
    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: 'Name, email, password, and role are required' });
    }

    if (!['normal_user', 'system_admin', 'store_owner'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role specified' });
    }

    if (!isValidPassword(password)) {
      return res.status(400).json({ error: 'Password must contain at least one uppercase letter and one special character' });
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await User.create({ name, email, password: hashedPassword, address, role });
    res.status(201).json({ message: 'User created successfully', userId: newUser.id, email: newUser.email });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error creating user' });
  }
};

exports.listStores = async (req, res) => {
  try {
    const { name, email, address } = req.query;
    const where = {};
    if (name) where.name = { [Op.like]: `%${name}%` };
    if (email) where.email = { [Op.like]: `%${email}%` };
    if (address) where.address = { [Op.like]: `%${address}%` };

    const stores = await Store.findAll({
      where,
      include: [
        { model: User, as: 'owner', attributes: ['id', 'name', 'email', 'address'] },
        { model: Rating, attributes: [] }
      ],
      attributes: {
        include: [[Sequelize.fn('AVG', Sequelize.col('Ratings.ratingValue')), 'averageRating']]
      },
      group: ['Store.id', 'owner.id']
    });

    res.json(stores);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error fetching stores' });
  }
};

exports.listUsers = async (req, res) => {
  try {
    const { name, email, address, role } = req.query;
    const where = {};
    if (name) where.name = { [Op.like]: `%${name}%` };
    if (email) where.email = { [Op.like]: `%${email}%` };
    if (address) where.address = { [Op.like]: `%${address}%` };
    if (role) where.role = role;

    const users = await User.findAll({
      where,
      attributes: ['id', 'name', 'email', 'address', 'role']
    });

    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error fetching users' });
  }
};

exports.getUserDetails = async (req, res) => {
  try {
    const userId = req.params.id;

    const user = await User.findByPk(userId, {
      attributes: ['id', 'name', 'email', 'address', 'role'],
      include: user.role === 'store_owner' ? [{ model: Store, as: 'stores', include: [{ model: Rating }] }] : []
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error fetching user details' });
  }
};

exports.logout = (req, res) => {
  res.json({ message: 'Logged out successfully (client should discard token)' });
};
