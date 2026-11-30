const request = require('supertest');
const { createApp } = require('./app');

const validInput = {
  roomId: 'room1',
  startTime: '2026-12-01T09:00:00Z',
  endTime: '2026-12-01T10:00:00Z',
};

const invalidRooms = [
  ['empty string', '', 400, 'INVALID_ROOM_ID'],
  ['null', null, 400, 'INVALID_ROOM_ID'],
  ['number', 1, 400, 'INVALID_ROOM_ID'],
  ['boolean', true, 400, 'INVALID_ROOM_ID'],
  ['array', ['room1'], 400, 'INVALID_ROOM_ID'],
  ['object', { id: 'room1' }, 400, 'INVALID_ROOM_ID'],
  ['unknown room', 'room3', 404, 'ROOM_NOT_FOUND'],
  ['different case', 'ROOM1', 404, 'ROOM_NOT_FOUND'],
  ['surrounding whitespace', ' room1 ', 404, 'ROOM_NOT_FOUND'],
];

describe('POST /bookings room validation', () => {
  test.each(invalidRooms)(
    'rejects %s without changing state or consuming an ID',
    async (label, roomId, status, error) => {
      const app = createApp();

      const rejected = await request(app)
        .post('/bookings')
        .set('X-User-Id', 'user1')
        .send({ ...validInput, roomId });

      expect(rejected.status).toBe(status);
      expect(rejected.body).toEqual({ error });

      const listed = await request(app)
        .get('/bookings')
        .set('X-User-Id', 'user1');

      expect(listed.status).toBe(200);
      expect(listed.body).toEqual([]);

      const created = await request(app)
        .post('/bookings')
        .set('X-User-Id', 'user1')
        .send(validInput);

      expect(created.status).toBe(201);
      expect(created.body.id).toBe('b1');
    },
  );
});