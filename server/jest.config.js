module.exports = {
  testEnvironment: 'node',
  testTimeout: 15000,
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
