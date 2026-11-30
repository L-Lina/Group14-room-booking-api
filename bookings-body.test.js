const request = require('supertest');
const { createApp } = require('./app');

const validInput = {
  roomId: 'room1',
  startTime: '2026-12-01T09:00:00Z',
  endTime: '2026-12-01T10:00:00Z',
};

const invalidBodies = [
  ['empty object', {}],
  ['missing roomId', {
    startTime: validInput.startTime,
    endTime: validInput.endTime,
  }],
  ['missing startTime', {
    roomId: validInput.roomId,
    endTime: validInput.endTime,
  }],
  ['missing endTime', {
    roomId: validInput.roomId,
    startTime: validInput.startTime,
  }],
  ['extra userId field', {
    ...validInput,
    userId: 'user2',
  }],
  ['array', []],
  ['null', null],
  ['number', 42],
];

describe('POST /bookings body validation', () => {
  test.each(invalidBodies)(
    'rejects %s without changing state or consuming an ID',
    async (label, body) => {
      const app = createApp();

      const rejected = await request(app)
        .post('/bookings')
        .set('X-User-Id', 'user1')
        .set('Content-Type', 'application/json')
        .send(JSON.stringify(body));

      expect(rejected.status).toBe(400);
      expect(rejected.body).toEqual({ error: 'INVALID_BODY' });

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