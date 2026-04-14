const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/appError');
const { validateProfileUpdate } = require('../utils/validator');
const { blacklistToken } = require('../utils/jwt');
const userService = require('../services/user.services');

const getProfile = asyncHandler(async (req, res) => {
  const user = await userService.getUserById(req.user.userId);
  res.status(200).json(user);
});

const updateProfile = asyncHandler(async (req, res) => {
  const validation = validateProfileUpdate(req.body);
  if (!validation.isValid) {
    throw new AppError(400, 'Validation error', validation.details);
  }

  const user = await userService.updateProfile(req.user.userId, req.body);
  res.status(200).json(user);
});

const deleteAccount = asyncHandler(async (req, res) => {
  const result = await userService.deactivateAccount(req.user.userId);
  blacklistToken(req.token);
  res.status(200).json(result);
});

module.exports = {
  getProfile,
  updateProfile,
  deleteAccount,
};
