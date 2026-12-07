// Reproduce a fixed measured cohort without deleting later tests.
const cohort = process.env.MUTATION_COHORT;
const baseline = [
  'rooms.test.js', 'auth.test.js', 'bookings-list.test.js',
  'bookings-create.test.js', 'bookings-ownership-list.test.js',
  'bookings-get.test.js', 'bookings-cancel.test.js',
];
const enhanced = [
  ...baseline, 'bookings-body.test.js', 'bookings-room.test.js',
  'bookings-timestamp.test.js', 'bookings-duration.test.js',
  'bookings-overlap.test.js', 'bookings-rebooking.test.js',
  'http-errors.test.js',
];
const cohorts = {
  baseline28: baseline,
  enhanced128: enhanced,
  followup135: [...enhanced, 'mutation-followup.test.js'],
};
if (!Object.hasOwn(cohorts, cohort)) {
  throw new Error('Set MUTATION_COHORT to baseline28, enhanced128 or followup135.');
}
process.env.MUTATION_SUITE = cohort === 'baseline28' ? 'baseline' : 'enhanced';
const config = require('./stryker.config.cjs');
module.exports = {
  ...config,
  jest: {
    ...config.jest,
    config: {
      ...config.jest.config,
      testMatch: cohorts[cohort].map((name) => `<rootDir>/${name}`),
    },
  },
};
