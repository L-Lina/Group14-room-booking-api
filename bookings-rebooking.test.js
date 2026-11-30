const request = require('supertest');
const { createApp } = require('./app');

const input = {
  roomId: 'room1',
  startTime: '2026-12-01T09:00:00.000Z',
  endTime: '2026-12-01T10:00:00.000Z',
};

describe('Rebooking after cancellation', () => {
  test.each(['user1', 'user2'])(
    'releases the interval for %s and preserves booking history',
    async (newOwnerId) => {
      const app = createApp();

      const original = await request(app)
        .post('/bookings')
        .set('X-User-Id', 'user1')
        .send(input);

      const originalBooking = {
        id: 'b1',
        ...input,
        userId: 'user1',
        status: 'active',
      };

      expect(original.status).toBe(201);
      expect(original.body).toEqual(originalBooking);

      const blocked = await request(app)
        .post('/bookings')
        .set('X-User-Id', newOwnerId)
        .send(input);

      expect(blocked.status).toBe(409);
      expect(blocked.body).toEqual({ error: 'BOOKING_CONFLICT' });

      const cancelledBooking = {
        ...originalBooking,
        status: 'cancelled',
      };

      const cancelled = await request(app)
        .post('/bookings/b1/cancel')
        .set('X-User-Id', 'user1');

      expect(cancelled.status).toBe(200);
      expect(cancelled.body).toEqual(cancelledBooking);

      const replacementBooking = {
        id: 'b2',
        ...input,
        userId: newOwnerId,
        status: 'active',
      };

      const replacement = await request(app)
        .post('/bookings')
        .set('X-User-Id', newOwnerId)
        .send(input);

      expect(replacement.status).toBe(201);
      expect(replacement.body).toEqual(replacementBooking);

      const oldRecord = await request(app)
        .get('/bookings/b1')
        .set('X-User-Id', 'user1');

      expect(oldRecord.status).toBe(200);
      expect(oldRecord.body).toEqual(cancelledBooking);

      const newRecord = await request(app)
        .get('/bookings/b2')
        .set('X-User-Id', newOwnerId);

      expect(newRecord.status).toBe(200);
      expect(newRecord.body).toEqual(replacementBooking);

      const blockedAgain = await request(app)
        .post('/bookings')
        .set('X-User-Id', 'user2')
        .send(input);

      expect(blockedAgain.status).toBe(409);
      expect(blockedAgain.body).toEqual({ error: 'BOOKING_CONFLICT' });

      const listed = await request(app)
        .get('/bookings')
        .set('X-User-Id', 'user1');

      expect(listed.status).toBe(200);
      expect(listed.body).toEqual(
        newOwnerId === 'user1'
          ? [cancelledBooking, replacementBooking]
          : [cancelledBooking],
      );
    },
  );
});