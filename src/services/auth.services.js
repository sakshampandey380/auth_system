const pool = require('../config/db');
const { toSafeUser } = require('../models/user.model');
const { hashPassword, comparePassword } = require('../utils/hash');
const { signToken, blacklistToken } = require('../utils/jwt');
const AppError = require('../utils/appError');

const getRoleByName = async (name) => {
  const [rows] = await pool.execute('SELECT id, name FROM roles WHERE name = ? LIMIT 1', [name]);
  return rows[0] || null;
};

const findUserByEmail = async (email) => {
  const [rows] = await pool.execute(
    `SELECT id, first_name, last_name, email, password, is_active, role_id, created_at, updated_at
     FROM users
     WHERE email = ?
     LIMIT 1`,
    [email],
  );

  return rows[0] || null;
};

const registerUser = async ({ first_name, last_name, email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await findUserByEmail(normalizedEmail);
  if (existingUser) {
    throw new AppError(400, 'Validation error', ['Email is already registered']);
  }

  const defaultRole = await getRoleByName('user');
  if (!defaultRole) {
    throw new AppError(500, 'Default role not found');
  }

  const hashedPassword = await hashPassword(password);

  await pool.execute(
    `INSERT INTO users (first_name, last_name, email, password, role_id)
     VALUES (?, ?, ?, ?, ?)`,
    [first_name.trim(), last_name.trim(), normalizedEmail, hashedPassword, defaultRole.id],
  );

  return { message: 'User registered successfully' };
};

const loginUser = async ({ email, password }) => {
  const user = await findUserByEmail(email.trim().toLowerCase());

  if (!user) {
    throw new AppError(401, 'Invalid credentials');
  }

  if (!user.is_active) {
    throw new AppError(401, 'Account is deactivated');
  }

  const passwordMatches = await comparePassword(password, user.password);
  if (!passwordMatches) {
    throw new AppError(401, 'Invalid credentials');
  }

  const token = signToken({ userId: user.id, roleId: user.role_id });

  return {
    token,
    user: toSafeUser(user),
  };
};

const logoutUser = (token) => {
  // JWT is stateless; a production blacklist should live in a shared store like Redis.
  blacklistToken(token);
  return { message: 'Logged out successfully' };
};

module.exports = {
  registerUser,
  loginUser,
  logoutUser,
  findUserByEmail,
};
