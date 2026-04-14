const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const env = require('../config/env');

const tokenBlacklist = new Set();

const signToken = (payload) =>
  jwt.sign(
    {
      ...payload,
      jti: crypto.randomUUID(),
    },
    env.jwt.secret,
    { expiresIn: env.jwt.expiresIn },
  );

const verifyToken = (token) => jwt.verify(token, env.jwt.secret);

const blacklistToken = (token) => {
  if (token) {
    tokenBlacklist.add(token);
  }
};

const isBlacklisted = (token) => tokenBlacklist.has(token);

module.exports = {
  signToken,
  verifyToken,
  blacklistToken,
  isBlacklisted,
  tokenBlacklist,
};
