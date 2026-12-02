const AppError = require('../errors/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { isValidObjectId } = require('../utils/validation');
const User = require('../../features/auth/auth.model');

/**
 * Authenticates requests using `Authorization: Bearer <userId>` for the demo prototype.
 */
const authenticate = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError('Authentication token is required', 401);
  }

  const token = authHeader.slice(7).trim();
  if (!isValidObjectId(token)) {
    throw new AppError('Invalid or expired token', 401);
  }

  const user = await User.findById(token).select('_id name email').lean();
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
