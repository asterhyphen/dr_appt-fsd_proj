const asyncHandler = require('../../shared/utils/asyncHandler');
const { validateRegisterInput, validateLoginInput } = require('./auth.validation');
const { registerUser, loginUser } = require('./auth.service');

const register = asyncHandler(async (req, res) => {
  const input = validateRegisterInput(req.body);
  const result = await registerUser(input);
  res.status(201).json(result);
});

const login = asyncHandler(async (req, res) => {
  const input = validateLoginInput(req.body);
  const result = await loginUser(input);
  res.status(200).json(result);
});

module.exports = {
  register,
  login
};
