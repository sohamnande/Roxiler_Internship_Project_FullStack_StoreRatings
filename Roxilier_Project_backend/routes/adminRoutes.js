const express = require('express');
const router = express.Router();
const { authenticateToken, authorizeRoles } = require('../middlewares/authMiddleware');
const adminController = require('../controllers/adminController');

// Dashboard statistics count
router.get('/dashboard', authenticateToken, authorizeRoles('system_admin'), adminController.getDashboardData);

// CRUD operations
router.post('/stores', authenticateToken, authorizeRoles('system_admin'), adminController.createStore);
router.post('/users', authenticateToken, authorizeRoles('system_admin'), adminController.createUser);
router.get('/stores', authenticateToken, authorizeRoles('system_admin'), adminController.listStores);
router.get('/users', authenticateToken, authorizeRoles('system_admin'), adminController.listUsers);
router.get('/users/:id', authenticateToken, authorizeRoles('system_admin'), adminController.getUserDetails);
router.post('/logout', authenticateToken, authorizeRoles('system_admin'), adminController.logout);

module.exports = router;
