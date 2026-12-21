const nextJest = require('next/jest');

const createJestConfig = nextJest({
  dir: './',
});

// Settings every project needs. Jest does not pass root-level transform or
// moduleNameMapper down to entries in `projects`, so each project is built
// through next/jest to get the SWC transform and CSS/module mappings.
const shared = {
  moduleNameMapper: {
    '^.+\\.(css|less|scss|sass)$': 'identity-obj-proxy',
    '^components/(.*)$': '<rootDir>/components/$1',
    '^data/(.*)$': '<rootDir>/data/$1',
    '^menuOptions$': '<rootDir>/data/menuOptions',
    '^utils/(.*)$': '<rootDir>/utils/$1',
  },
  testPathIgnorePatterns: ['/node_modules/', '/.next/', '/tests/e2e/'],
};

const projects = [
  {
    displayName: 'unit',
    testMatch: ['<rootDir>/tests/unit/**/*.test.{js,jsx,ts,tsx}'],
    testEnvironment: 'node',
  },
  {
    displayName: 'component',
    testMatch: ['<rootDir>/tests/components/**/*.test.{js,jsx,ts,tsx}'],
    testEnvironment: 'jest-environment-jsdom',
    setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  },
  {
    displayName: 'integration',
    testMatch: ['<rootDir>/tests/integration/**/*.test.{js,jsx,ts,tsx}'],
    testEnvironment: 'node',
    setupFilesAfterEnv: ['<rootDir>/tests/integration/setup.js'],
  },
  {
    displayName: 'contract',
    testMatch: ['<rootDir>/tests/contract/**/*.test.{js,jsx,ts,tsx}'],
    testEnvironment: 'node',
  },
];

module.exports = async () => {
  const builtProjects = await Promise.all(
    projects.map((project) => createJestConfig({ ...shared, ...project })()),
  );

  return {
    projects: builtProjects,
    collectCoverageFrom: [
      'app/**/*.{js,jsx,ts,tsx}',
      'components/**/*.{js,jsx,ts,tsx}',
      'utils/**/*.{js,jsx,ts,tsx}',
      '!**/*.d.ts',
      '!**/node_modules/**',
    ],
    coverageThreshold: {
      global: {
        lines: 60,
        branches: 40,
        functions: 60,
        statements: 60,
      },
    },
    coverageReporters: ['text', 'lcov', 'html'],
    maxWorkers: process.env.CI ? 1 : '50%',
  };
};
