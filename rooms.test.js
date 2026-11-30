const request = require('supertest');
const { createApp } = require('./app');

describe('GET /rooms', () => {
  test('returns the two rooms in order without authentication', async () => {
    const app = createApp();

    const response = await request(app).get('/rooms');

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toMatch(/application\/json/);
    expect(response.body).toEqual([
      { id: 'room1' },
      { id: 'room2' },
    ]);
  });
});