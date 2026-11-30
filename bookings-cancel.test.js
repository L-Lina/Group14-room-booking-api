const request = require('supertest');
const { createApp } = require('./app');

describe.each([
  ['user1', 'user2'],
  ['user2', 'user1'],
])('POST /bookings/:id/cancel owned by %s', (ownerId, otherId) => {
  let app;

  const activeBooking = {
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
    expect(created.body).toEqual(activeBooking);
  });

  test('cancels a booking and preserves it in retrieval and listing', async () => {
    const expected = { ...activeBooking, status: 'cancelled' };

    const cancelled = await request(app)
      .post('/bookings/b1/cancel')
      .set('X-User-Id', ownerId);

    expect(cancelled.status).toBe(200);
    expect(cancelled.headers['content-type']).toMatch(/application\/json/);
    expect(cancelled.body).toEqual(expected);

    const retrieved = await request(app)
      .get('/bookings/b1')
      .set('X-User-Id', ownerId);

    expect(retrieved.status).toBe(200);
    expect(retrieved.body).toEqual(expected);

    const listed = await request(app)
      .get('/bookings')
      .set('X-User-Id', ownerId);

    expect(listed.status).toBe(200);
    expect(listed.body).toEqual([expected]);
  });

  test('rejects cancellation by another user without changing the booking', async () => {
    const response = await request(app)
      .post('/bookings/b1/cancel')
      .set('X-User-Id', otherId);

    expect(response.status).toBe(403);
    expect(response.body).toEqual({ error: 'FORBIDDEN' });

    const retrieved = await request(app)
      .get('/bookings/b1')
      .set('X-User-Id', ownerId);

    expect(retrieved.status).toBe(200);
    expect(retrieved.body).toEqual(activeBooking);
  });

  test('rejects cancellation of an unknown booking ID', async () => {
    const response = await request(app)
      .post('/bookings/b999/cancel')
      .set('X-User-Id', ownerId);

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: 'BOOKING_NOT_FOUND' });

    const listed = await request(app)
      .get('/bookings')
      .set('X-User-Id', ownerId);

    expect(listed.status).toBe(200);
    expect(listed.body).toEqual([activeBooking]);
  });

  test('rejects repeated cancellation and keeps the cancelled state', async () => {
    const expected = { ...activeBooking, status: 'cancelled' };

    const first = await request(app)
      .post('/bookings/b1/cancel')
      .set('X-User-Id', ownerId);

    expect(first.status).toBe(200);
    expect(first.body).toEqual(expected);

    const second = await request(app)
      .post('/bookings/b1/cancel')
      .set('X-User-Id', ownerId);

    expect(second.status).toBe(409);
    expect(second.body).toEqual({ error: 'ALREADY_CANCELLED' });

    const retrieved = await request(app)
      .get('/bookings/b1')
      .set('X-User-Id', ownerId);

    expect(retrieved.status).toBe(200);
    expect(retrieved.body).toEqual(expected);
  });
});