const request = require('supertest');
const { createApp } = require('./app');

const existingBooking = {
  id: 'b1',
  roomId: 'room1',
  userId: 'user1',
  startTime: '2026-12-01T09:00:00.000Z',
  endTime: '2026-12-01T10:00:00.000Z',
  status: 'active',
};

const overlappingCases = [
  ['identical interval', '09:00:00.000', '10:00:00.000'],
  ['overlap at the beginning', '08:30:00.000', '09:30:00.000'],
  ['overlap at the end', '09:30:00.000', '10:30:00.000'],
  ['inside the existing interval', '09:15:00.000', '09:45:00.000'],
  ['contains the existing interval', '08:30:00.000', '10:30:00.000'],
  ['one millisecond into the beginning', '08:30:00.001', '09:00:00.001'],
  ['one millisecond into the end', '09:59:59.999', '10:29:59.999'],
];

const allowedCases = [
  ['adjacent before', 'room1', '08:00:00.000', '09:00:00.000'],
  ['adjacent after', 'room1', '10:00:00.000', '11:00:00.000'],
  ['one millisecond gap before', 'room1', '07:59:59.999', '08:59:59.999'],
  ['one millisecond gap after', 'room1', '10:00:00.001', '11:00:00.001'],
  ['same interval in another room', 'room2', '09:00:00.000', '10:00:00.000'],
];

function bookingInput(roomId, start, end) {
  return {
    roomId,
    startTime: `2026-12-01T${start}Z`,
    endTime: `2026-12-01T${end}Z`,
  };
}

describe.each(['user1', 'user2'])(
  'Booking overlap checks for %s',
  (userId) => {
    let app;

    beforeEach(async () => {
      app = createApp();

      const created = await request(app)
        .post('/bookings')
        .set('X-User-Id', 'user1')
        .send(bookingInput('room1', '09:00:00.000', '10:00:00.000'));

      expect(created.status).toBe(201);
      expect(created.body).toEqual(existingBooking);
    });

    test.each(overlappingCases)(
      'rejects %s without changing state or consuming an ID',
      async (label, start, end) => {
        const rejected = await request(app)
          .post('/bookings')
          .set('X-User-Id', userId)
          .send(bookingInput('room1', start, end));

        expect(rejected.status).toBe(409);
        expect(rejected.body).toEqual({ error: 'BOOKING_CONFLICT' });

        const ownerList = await request(app)
          .get('/bookings')
          .set('X-User-Id', 'user1');

        expect(ownerList.status).toBe(200);
        expect(ownerList.body).toEqual([existingBooking]);

        const otherList = await request(app)
          .get('/bookings')
          .set('X-User-Id', 'user2');

        expect(otherList.status).toBe(200);
        expect(otherList.body).toEqual([]);

        const created = await request(app)
          .post('/bookings')
          .set('X-User-Id', userId)
          .send(bookingInput('room1', '12:00:00.000', '13:00:00.000'));

        expect(created.status).toBe(201);
        expect(created.body.id).toBe('b2');
      },
    );

    test.each(allowedCases)(
      'accepts %s',
      async (label, roomId, start, end) => {
        const input = bookingInput(roomId, start, end);

        const response = await request(app)
          .post('/bookings')
          .set('X-User-Id', userId)
          .send(input);

        expect(response.status).toBe(201);
        expect(response.body).toEqual({
          id: 'b2',
          ...input,
          userId,
          status: 'active',
        });

        const original = await request(app)
          .get('/bookings/b1')
          .set('X-User-Id', 'user1');

        expect(original.status).toBe(200);
        expect(original.body).toEqual(existingBooking);
      },
    );
  },
);