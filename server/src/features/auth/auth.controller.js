const AppError = require('../../shared/errors/AppError');
const asyncHandler = require('../../shared/utils/asyncHandler');
const { isNonEmptyString, isValidEmail } = require('../../shared/utils/validation');
const User = require('./auth.model');

function formatAuthResponse(user) {
  return {
    token: user._id.toString(),
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      createdAt: user.createdAt
    }
  };
}

const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body || {};

  if (!isNonEmptyString(name)) {
    throw new AppError('Name is required', 400);
  }
  if (!isValidEmail(email)) {
    throw new AppError('Valid email is required', 400);
  }
  if (typeof password !== 'string' || password.length < 6) {
    throw new AppError('Password must be at least 6 characters', 400);
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail }).lean();
  if (existing) {
    throw new AppError('Email is already registered', 409);
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password
  });

  res.status(201).json(formatAuthResponse(user));
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};

  if (!isValidEmail(email) || typeof password !== 'string' || password.length === 0) {
    throw new AppError('Email and password are required', 400);
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user || user.password !== password) {
    throw new AppError('Invalid email or password', 401);
  }

  res.status(200).json(formatAuthResponse(user));
});

module.exports = {
  register,
  login
};
