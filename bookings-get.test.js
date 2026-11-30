const request = require('supertest');
const { createApp } = require('./app');

describe.each([
  ['user1', 'user2'],
  ['user2', 'user1'],
])('GET /bookings/:id owned by %s', (ownerId, otherId) => {
  let app;

  const expectedBooking = {
    id: 'b1',
    roomId: 'room1',
    userId: ownerId,
    startTime: '2026-12-01T09:00:00.000Z',
    endTime: '2026-12-01T10:00:00.000Z',
    status: 'active',
  };

  beforeEach(async () => {
    app = createApp();

    const created = await request(app)
      .post('/bookings')
      .set('X-User-Id', ownerId)
      .send({
        roomId: 'room1',
        startTime: '2026-12-01T09:00:00Z',
        endTime: '2026-12-01T10:00:00Z',
      });

    expect(created.status).toBe(201);
    expect(created.body).toEqual(expectedBooking);
  });

  test('returns the booking to its owner', async () => {
    const response = await request(app)
      .get('/bookings/b1')
      .set('X-User-Id', ownerId);

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toMatch(/application\/json/);
    expect(response.body).toEqual(expectedBooking);
  });

  test('rejects access by the other user', async () => {
    const response = await request(app)
      .get('/bookings/b1')
      .set('X-User-Id', otherId);

    expect(response.status).toBe(403);
    expect(response.body).toEqual({ error: 'FORBIDDEN' });
  });

  test('returns a JSON error for an unknown booking ID', async () => {
    const response = await request(app)
      .get('/bookings/b999')
      .set('X-User-Id', ownerId);

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: 'BOOKING_NOT_FOUND' });
  });
});