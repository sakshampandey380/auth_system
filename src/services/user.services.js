const pool = require('../config/db');
const { toSafeUser } = require('../models/user.model');
const AppError = require('../utils/appError');

const getUserById = async (userId) => {
  const [rows] = await pool.execute(
    `SELECT id, first_name, last_name, email, password, is_active, role_id, created_at, updated_at
     FROM users
     WHERE id = ?
     LIMIT 1`,
    [userId],
  );

  const user = rows[0];

  if (!user) {
    throw new AppError(404, 'Resource not found');
  }

  return toSafeUser(user);
};

const getActiveUserContext = async (userId) => {
  const [rows] = await pool.execute(
    'SELECT id, role_id, is_active FROM users WHERE id = ? LIMIT 1',
    [userId],
  );

  const user = rows[0];

  if (!user || !user.is_active) {
    throw new AppError(401, 'Unauthorized');
  }

  return user;
};

const updateProfile = async (userId, { first_name, last_name, email }) => {
  const normalizedEmail = email.trim().toLowerCase();

  const [existingUsers] = await pool.execute(
    'SELECT id FROM users WHERE email = ? AND id <> ? LIMIT 1',
    [normalizedEmail, userId],
  );

  if (existingUsers.length > 0) {
    throw new AppError(400, 'Validation error', ['Email is already in use']);
  }

  const [result] = await pool.execute(
    `UPDATE users
     SET first_name = ?, last_name = ?, email = ?
     WHERE id = ?`,
    [first_name.trim(), last_name.trim(), normalizedEmail, userId],
  );

  if (result.affectedRows === 0) {
    throw new AppError(404, 'Resource not found');
  }

  return getUserById(userId);
};

const deactivateAccount = async (userId) => {
  const [result] = await pool.execute(
    'UPDATE users SET is_active = FALSE WHERE id = ?',
    [userId],
  );

  if (result.affectedRows === 0) {
    throw new AppError(404, 'Resource not found');
  }

  return { message: 'Account deactivated successfully' };
};

module.exports = {
  getUserById,
  getActiveUserContext,
  updateProfile,
  deactivateAccount,
};
