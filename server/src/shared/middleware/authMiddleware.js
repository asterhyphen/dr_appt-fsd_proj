const jwt = require('jsonwebtoken');
const env = require('../../config/env');
const AppError = require('../errors/AppError');
const asyncHandler = require('../utils/asyncHandler');
const User = require('../../features/auth/auth.model');

/**
 * Verifies the Bearer JWT and attaches the authenticated patient to `req.user`.
 */
const authenticate = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError('Authentication token is required', 401);
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    throw new AppError('Authentication token is required', 401);
  }

  const payload = jwt.verify(token, env.jwtSecret);
  const user = await User.findById(payload.sub).select('_id name email').lean();
  if (!user) {
    throw new AppError('Invalid or expired token', 401);
  }

  req.user = {
    id: user._id.toString(),
    name: user.name,
    email: user.email
  };

  next();
});

module.exports = authenticate;
