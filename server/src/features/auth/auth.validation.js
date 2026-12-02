const AppError = require('../../shared/errors/AppError');
const { isNonEmptyString, isValidEmail } = require('../../shared/utils/validation');

function validateRegisterInput(body = {}) {
  const { name, email, password } = body;

  if (!isNonEmptyString(name)) {
    throw new AppError('Name is required', 400);
  }
  if (!isValidEmail(email)) {
    throw new AppError('Valid email is required', 400);
  }
  if (typeof password !== 'string' || password.length < 6) {
    throw new AppError('Password must be at least 6 characters', 400);
  }

  return {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password
  };
}

function validateLoginInput(body = {}) {
  const { email, password } = body;

  if (!isValidEmail(email) || typeof password !== 'string' || password.length === 0) {
    throw new AppError('Email and password are required', 400);
  }

  return {
    email: email.trim().toLowerCase(),
    password
  };
}

module.exports = {
  validateRegisterInput,
  validateLoginInput
};
