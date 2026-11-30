const request = require('supertest');
const { createApp } = require('./app');

describe('POST /bookings', () => {
  test('creates a booking owned by the authenticated user', async () => {
    const app = createApp();

    const response = await request(app)
      .post('/bookings')
      .set('X-User-Id', 'user1')
      .send({
        roomId: 'room1',
        startTime: '2026-12-01T09:00:00Z',
        endTime: '2026-12-01T10:00:00Z',
      });

    expect(response.status).toBe(201);
    expect(response.headers['content-type']).toMatch(/application\/json/);
    expect(response.body).toEqual({
      id: 'b1',
      roomId: 'room1',
      userId: 'user1',
      startTime: '2026-12-01T09:00:00.000Z',
      endTime: '2026-12-01T10:00:00.000Z',
      status: 'active',
    });
  });
});