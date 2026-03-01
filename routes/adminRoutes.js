const express = require('express');
const router = express.Router();
const { manageUsers, viewOrders, manageInventory, updateOrderStatus, viewTranslations, updateTranslations } = require('../controllers/adminController');
const protect = require('../middleware/authMiddleware');
const { isAdmin } = require('../middleware/roles');

router.get('/users', protect, isAdmin, manageUsers);
router.get('/orders', protect, isAdmin, viewOrders);
router.post('/orders/:id/status', protect, isAdmin, updateOrderStatus);
router.get('/inventory', protect, isAdmin, manageInventory);
router.get('/translations', protect, isAdmin, viewTranslations);
router.post('/translations', protect, isAdmin, updateTranslations);

module.exports = router;
