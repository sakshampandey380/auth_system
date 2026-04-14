const express = require('express');
const adminController = require('../controllers/admin.controller');
const { authenticate, requireAdmin } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/admin/permissions', authenticate, requireAdmin, adminController.getPermissions);
router.put('/admin/permissions', authenticate, requireAdmin, adminController.updatePermissions);

module.exports = router;
