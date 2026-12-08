module.exports = {
  testEnvironment: 'jest-fixed-jsdom',
  testEnvironmentOptions: {
    customExportConditions: [''],
    url: 'http://localhost:5173/',
  },
  setupFilesAfterEnv: ['<rootDir>/src/test/setup.js'],
  testMatch: ['<rootDir>/src/**/*.test.{js,jsx}'],
  transform: {
    '^.+\\.[jt]sx?$': 'babel-jest',
  },
  transformIgnorePatterns: [
    '/node_modules/(?!(msw|@mswjs|until-async|@apollo/client|@wry|ts-invariant|zen-observable-ts|optimism|react-router|cookie|graphql|rxjs)/)',
  ],
  collectCoverageFrom: [
    'src/**/*.{js,jsx}',
    '!src/main.jsx',
    '!src/mocks/browser.js',
    '!src/test/**',
    '!src/**/*.test.{js,jsx}',
  ],
  coverageReporters: ['text', 'html'],
};
