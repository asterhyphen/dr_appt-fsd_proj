module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/tests/**/*.test.js'],
  collectCoverageFrom: [
    'src/features/**/*.controller.js',
    'src/features/**/*.service.js',
    'src/shared/**/*.js',
    '!src/shared/utils/asyncHandler.js'
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  },
  verbose: true
};
