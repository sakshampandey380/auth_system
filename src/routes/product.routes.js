const express = require('express');
const productController = require('../controllers/product.controller');
const { authenticate } = require('../middleware/auth.middleware');
const checkPermission = require('../middleware/permission.middleware');

const router = express.Router();

router.get('/products', authenticate, checkPermission('products', 'read'), productController.getProducts);
router.post('/products', authenticate, checkPermission('products', 'create'), productController.createProduct);
router.put('/products/:id', authenticate, checkPermission('products', 'update'), productController.updateProduct);
router.delete('/products/:id', authenticate, checkPermission('products', 'delete'), productController.deleteProduct);

module.exports = router;
