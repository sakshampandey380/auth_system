const express = require('express');
const orderController = require('../controllers/order.controller');
const { authenticate } = require('../middleware/auth.middleware');
const checkPermission = require('../middleware/permission.middleware');

const router = express.Router();

router.get('/orders', authenticate, checkPermission('orders', 'read'), orderController.getOrders);
router.post('/orders', authenticate, checkPermission('orders', 'create'), orderController.createOrder);

module.exports = router;
