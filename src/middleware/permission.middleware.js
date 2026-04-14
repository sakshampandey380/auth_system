const AppError = require('../utils/appError');
const { getActionColumn, getPermissionRule } = require('../services/permission.model');

const checkPermission = (resource, action) => async (req, res, next) => {
  try {
    // ✅ 401: not authenticated
    if (!req.user) {
      throw new AppError(401, 'Unauthorized: user not authenticated');
    }

    const actionColumn = getActionColumn(action);
    if (!actionColumn) {
      throw new AppError(500, 'Invalid permission action');
    }

    // ✅ Fetch permission dynamically
    const permissionRule = await getPermissionRule(req.user.roleId, resource);

    if (!permissionRule) {
      throw new AppError(403, 'Forbidden: no permission rule found');
    }

    if (!permissionRule[actionColumn]) {
      throw new AppError(403, `Forbidden: ${action} permission denied`);
    }

    req.permissionRule = permissionRule;
    req.resource = resource;

    next();
  } catch (error) {
    next(error);
  }
};

module.exports = checkPermission;