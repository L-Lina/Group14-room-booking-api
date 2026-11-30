const request = require('supertest');
const { createApp } = require('./app');

const endpoints = [
  ['get', '/bookings'],
  ['post', '/bookings'],
  ['get', '/bookings/b1'],
  ['post', '/bookings/b1/cancel'],
];

describe.each(endpoints)('%s %s authentication', (method, path) => {
  test('rejects a missing user identity', async () => {
    const app = createApp();

    const response = await request(app)[method](path);

    expect(response.status).toBe(401);
    expect(response.headers['content-type']).toMatch(/application\/json/);
    expect(response.body).toEqual({ error: 'UNAUTHORIZED' });
  });

  test('rejects an unknown user identity', async () => {
    const app = createApp();

    const response = await request(app)[method](path)
      .set('X-User-Id', 'user3');

    expect(response.status).toBe(401);
    expect(response.headers['content-type']).toMatch(/application\/json/);
    expect(response.body).toEqual({ error: 'UNAUTHORIZED' });
  });
});