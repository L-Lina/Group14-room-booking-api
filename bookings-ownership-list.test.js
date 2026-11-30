const request = require('supertest');
const { createApp } = require('./app');

describe('GET /bookings after creation', () => {
  test.each([
    ['user1', 'user2'],
    ['user2', 'user1'],
  ])(
    'shows the booking to %s and hides it from %s',
    async (ownerId, otherId) => {
      const app = createApp();

      const created = await request(app)
        .post('/bookings')
        .set('X-User-Id', ownerId)
        .send({
          roomId: 'room1',
          startTime: '2026-12-01T09:00:00Z',
          endTime: '2026-12-01T10:00:00Z',
        });

      expect(created.status).toBe(201);

      const expectedBooking = {
        id: 'b1',
        roomId: 'room1',
        userId: ownerId,
        startTime: '2026-12-01T09:00:00.000Z',
        endTime: '2026-12-01T10:00:00.000Z',
        status: 'active',
      };

      const ownerList = await request(app)
        .get('/bookings')
        .set('X-User-Id', ownerId);

      expect(ownerList.status).toBe(200);
      expect(ownerList.body).toEqual([expectedBooking]);

      const otherList = await request(app)
        .get('/bookings')
        .set('X-User-Id', otherId);

      expect(otherList.status).toBe(200);
      expect(otherList.body).toEqual([]);
    },
  );
});