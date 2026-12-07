const suite = process.env.MUTATION_SUITE;
const output = process.env.MUTATION_OUTPUT;

if (!['baseline', 'enhanced'].includes(suite) || !output) {
  throw new Error('Set MUTATION_SUITE and MUTATION_OUTPUT before running.');
}

const baselineTests = [
  'rooms.test.js',
  'auth.test.js',
  'bookings-list.test.js',
  'bookings-create.test.js',
  'bookings-ownership-list.test.js',
  'bookings-get.test.js',
  'bookings-cancel.test.js',
];

module.exports = {
  testRunner: 'jest',

  mutate: [
    'app.js',
    'timestamp.js',
    'http-errors.js',
  ],

  files: [
    'app.js',
    'timestamp.js',
    'http-errors.js',
    '*.test.js',
    'package.json',
    'package-lock.json',
  ],

  jest: {
    projectType: 'custom',
    enableFindRelatedTests: false,
    config: {
      testEnvironment: 'node',
      testMatch: suite === 'baseline'
        ? baselineTests.map((name) => `<rootDir>/${name}`)
        : ['<rootDir>/*.test.js'],
    },
  },

  coverageAnalysis: 'perTest',
  concurrency: 1,
  timeoutMS: 10000,
  timeoutFactor: 1.5,
  incremental: false,
  tempDirName: 'stryker-tmp',
  allowConsoleColors: false,

  reporters: ['clear-text', 'progress', 'html', 'json'],

  htmlReporter: {
    fileName: `${output}/mutation.html`,
  },

  jsonReporter: {
    fileName: `${output}/mutation.json`,
  },
};