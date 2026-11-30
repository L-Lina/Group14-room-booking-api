const request = require('supertest');
const { createApp } = require('./app');

describe('GET /bookings on a fresh application', () => {
  test.each(['user1', 'user2'])(
    'returns an empty booking list for %s',
    async (userId) => {
      const app = createApp();

      const response = await request(app)
        .get('/bookings')
        .set('X-User-Id', userId);

      expect(response.status).toBe(200);
      expect(response.headers['content-type']).toMatch(/application\/json/);
      expect(response.body).toEqual([]);
    },
  );
});