const express = require('express');
const router = express.Router();
const { authenticateToken, authorizeRoles } = require('../middlewares/authMiddleware');
const storeOwnerController = require('../controllers/storeOwnerController');

router.get('/my-stores', authenticateToken, authorizeRoles('store_owner'), storeOwnerController.getMyStores);
router.get('/stores/:storeId/ratings', authenticateToken, authorizeRoles('store_owner'), storeOwnerController.getStoreRatingsWithUsers);
router.put('/password', authenticateToken, authorizeRoles('store_owner'), storeOwnerController.updatePassword);
router.post('/logout', authenticateToken, authorizeRoles('store_owner'), storeOwnerController.logout);

module.exports = router;
