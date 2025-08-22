const express = require('express');
const router = express.Router();
const { authenticateToken, authorizeRoles } = require('../middlewares/authMiddleware');
const userController = require('../controllers/userController');
const ratingController = require('../controllers/ratingController');

router.post('/signup', userController.signup);
router.post('/login', userController.login);
router.put('/password', authenticateToken, authorizeRoles('normal_user'), userController.updatePassword);
router.get('/stores', authenticateToken, authorizeRoles('normal_user'), userController.listStores);
router.post('/logout', authenticateToken, authorizeRoles('normal_user'), userController.logout);

// Rating routes for normal users only
router.post('/ratings', authenticateToken, authorizeRoles('normal_user'), ratingController.submitRating);
router.put('/ratings/:id', authenticateToken, authorizeRoles('normal_user'), ratingController.updateRating);

module.exports = router;
