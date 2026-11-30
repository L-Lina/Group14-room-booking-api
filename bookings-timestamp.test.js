const request = require('supertest');
const { createApp } = require('./app');

const validInput = {
  roomId: 'room1',
  startTime: '2026-12-01T09:00:00Z',
  endTime: '2026-12-01T10:00:00Z',
};

const invalidTimestamps = [
  ['null', null],
  ['number', 0],
  ['boolean', true],
  ['array', ['2026-12-01T09:00:00Z']],
  ['object', {}],
  ['empty string', ''],
  ['unparseable text', 'not-a-date'],
  ['missing Z', '2026-12-01T09:00:00'],
  ['timezone offset', '2026-12-01T09:00:00+00:00'],
  ['surrounding whitespace', ' 2026-12-01T09:00:00Z '],
  ['February 30', '2026-02-30T09:00:00Z'],
  ['non-leap February 29', '2026-02-29T09:00:00Z'],
  ['leap second', '2026-12-01T09:00:60Z'],
  ['hour 24', '2026-12-01T24:00:00Z'],
  ['two fractional digits', '2026-12-01T09:00:00.12Z'],
];

describe.each(['startTime', 'endTime'])(
  'POST /bookings invalid %s',
  (field) => {
    test.each(invalidTimestamps)(
      'rejects %s without changing state or consuming an ID',
      async (label, value) => {
        const app = createApp();

        const rejected = await request(app)
          .post('/bookings')
          .set('X-User-Id', 'user1')
          .send({ ...validInput, [field]: value });

        expect(rejected.status).toBe(400);
        expect(rejected.body).toEqual({ error: 'INVALID_TIMESTAMP' });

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
  },
);

const validTimestamps = [
  [
    'whole seconds',
    '2026-12-01T09:00:00Z',
    '2026-12-01T10:00:00Z',
    '2026-12-01T09:00:00.000Z',
    '2026-12-01T10:00:00.000Z',
  ],
  [
    'three millisecond digits',
    '2026-12-01T09:00:00.123Z',
    '2026-12-01T10:00:00.123Z',
    '2026-12-01T09:00:00.123Z',
    '2026-12-01T10:00:00.123Z',
  ],
  [
    'valid leap day',
    '2028-02-29T09:00:00Z',
    '2028-02-29T10:00:00Z',
    '2028-02-29T09:00:00.000Z',
    '2028-02-29T10:00:00.000Z',
  ],
];

describe('POST /bookings valid timestamps', () => {
  test.each(validTimestamps)(
    'accepts %s and returns canonical UTC timestamps',
    async (label, startTime, endTime, expectedStart, expectedEnd) => {
      const app = createApp();

      const response = await request(app)
        .post('/bookings')
        .set('X-User-Id', 'user1')
        .send({ roomId: 'room1', startTime, endTime });

      expect(response.status).toBe(201);
      expect(response.body).toEqual({
        id: 'b1',
        roomId: 'room1',
        userId: 'user1',
        startTime: expectedStart,
        endTime: expectedEnd,
        status: 'active',
      });
    },
  );
});