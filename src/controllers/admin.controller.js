const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/appError');
const { validatePermissionPayload } = require('../utils/validator');
const permissionService = require('../services/permission.model');

const getPermissions = asyncHandler(async (req, res) => {
  const permissions = await permissionService.getPermissionsOverview();
  res.status(200).json(permissions);
});

const updatePermissions = asyncHandler(async (req, res) => {
  const validation = validatePermissionPayload(req.body);
  if (!validation.isValid) {
    throw new AppError(400, 'Validation error', validation.details);
  }

  const permission = await permissionService.upsertPermissionRule(req.body);
  res.status(200).json(permission);
});

module.exports = {
  getPermissions,
  updatePermissions,
};
