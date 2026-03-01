const express = require('express');
const router = express.Router();
const { viewProducts, viewCart, addToCart, removeFromCart, createOrder, viewOrders } = require('../controllers/customerController');
const protect = require('../middleware/authMiddleware');

router.get('/products', viewProducts);
router.get('/cart', protect, viewCart);
router.post('/cart/add', protect, addToCart);
router.post('/cart/remove', protect, removeFromCart);
router.post('/order', protect, createOrder);
router.get('/orders', protect, viewOrders);

module.exports = router;
