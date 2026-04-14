const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/appError');
const { validateRegistration, validateLogin } = require('../utils/validator');
const authService = require('../services/auth.services');

const register = asyncHandler(async (req, res) => {
  const validation = validateRegistration(req.body);
  if (!validation.isValid) {
    throw new AppError(400, 'Validation error', validation.details);
  }

  const result = await authService.registerUser(req.body);
  res.status(201).json(result);
});

const login = asyncHandler(async (req, res) => {
  const validation = validateLogin(req.body);
  if (!validation.isValid) {
    throw new AppError(400, 'Validation error', validation.details);
  }

  const result = await authService.loginUser(req.body);
  res.status(200).json(result);
});

const logout = asyncHandler(async (req, res) => {
  const token = req.headers.authorization?.startsWith('Bearer ')
    ? req.headers.authorization.split(' ')[1]
    : null;

  const result = authService.logoutUser(token);
  res.status(200).json(result);
});

module.exports = {
  register,
  login,
  logout,
};
