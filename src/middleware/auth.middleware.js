const AppError = require('../utils/appError');
const { verifyToken, isBlacklisted } = require('../utils/jwt');
const { getActiveUserContext } = require('../services/user.services');
const { isAdminRole } = require('../services/permission.model');

const extractBearerToken = (authorizationHeader) => {
  if (!authorizationHeader || !authorizationHeader.startsWith('Bearer ')) {
    return null;
  }
  return authorizationHeader.split(' ')[1];
};

const authenticate = async (req, res, next) => {
  try {
    const token = extractBearerToken(req.headers.authorization);

    if (!token) {
      throw new AppError(401, 'Unauthorized: token missing');
    }

    if (isBlacklisted(token)) {
      throw new AppError(401, 'Unauthorized: token invalidated');
    }

    let decoded;
    try {
      decoded = verifyToken(token);
    } catch (err) {
      throw new AppError(401, 'Unauthorized: invalid or expired token');
    }

    const activeUser = await getActiveUserContext(decoded.userId);

    if (!activeUser || !activeUser.is_active) {
      throw new AppError(401, 'Unauthorized: user inactive');
    }

    // ✅ attach full user context
    req.token = token;
    req.user = {
      userId: decoded.userId,
      roleId: activeUser.role_id,
      email: activeUser.email,
    };

    next();
  } catch (error) {
    next(error);
  }
};

const requireAdmin = async (req, res, next) => {
  try {
    if (!req.user) {
      throw new AppError(401, 'Unauthorized');
    }

    const admin = await isAdminRole(req.user.roleId);
    if (!admin) {
      throw new AppError(403, 'Forbidden: admin only');
    }

    next();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  authenticate,
  requireAdmin,
};