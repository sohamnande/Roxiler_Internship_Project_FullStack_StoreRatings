// Load environment variables FIRST before anything else
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const sequelize = require('./database');
const bcrypt = require('bcryptjs');
const { User } = require('./models');
const userRoutes = require('./routes/userRoutes');
const adminRoutes = require('./routes/adminRoutes');
const storeOwnerRoutes = require('./routes/storeOwnerRoutes');

const app = express();

app.use(cors());
app.use(express.json());

// Use morgan middleware for detailed request logging in 'combined' format
app.use(morgan('combined'));

app.get('/', (req, res) => {
  res.send('Store Rating API running');
});

// Create initial admin user if not exists
async function createInitialAdmin() {
  try {
    const adminEmail = 'admin@example.com';
    const adminPassword = 'Admin@123'; 

    const existingAdmin = await User.findOne({ where: { email: adminEmail, role: 'system_admin' } });

    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash(adminPassword, 10);
      await User.create({
        name: 'Initial Admin',
        email: adminEmail,
        password: hashedPassword,
        address: 'Admin Address',
        role: 'system_admin',
      });
      console.log('Initial admin user created:', adminEmail);
    } else {
      console.log('Admin user already exists:', adminEmail);
    }
  } catch (err) {
    console.error('Error creating initial admin user:', err);
  }
}

app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/store-owner', storeOwnerRoutes);

const PORT = process.env.PORT || 3000;

createInitialAdmin().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});

module.exports = app;
