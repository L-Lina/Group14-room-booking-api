const request = require('supertest');
const { createApp } = require('./app');

const startTime = '2026-12-01T09:00:00.000Z';

function inputWithDuration(milliseconds) {
  return {
    roomId: 'room1',
    startTime,
    endTime: new Date(
      Date.parse(startTime) + milliseconds,
    ).toISOString(),
  };
}

const invalidDurations = [
  ['end before start by one hour', -3600000, 'INVALID_TIME_ORDER'],
  ['end before start by one millisecond', -1, 'INVALID_TIME_ORDER'],
  ['equal start and end', 0, 'INVALID_TIME_ORDER'],
  ['one millisecond', 1, 'INVALID_DURATION'],
  ['30 minutes minus one millisecond', 1799999, 'INVALID_DURATION'],
  ['120 minutes plus one millisecond', 7200001, 'INVALID_DURATION'],
];

describe('POST /bookings invalid time order and duration', () => {
  test.each(invalidDurations)(
    'rejects %s without changing state or consuming an ID',
    async (label, milliseconds, error) => {
      const app = createApp();

      const rejected = await request(app)
        .post('/bookings')
        .set('X-User-Id', 'user1')
        .send(inputWithDuration(milliseconds));

      expect(rejected.status).toBe(400);
      expect(rejected.body).toEqual({ error });

      const listed = await request(app)
        .get('/bookings')
        .set('X-User-Id', 'user1');

      expect(listed.status).toBe(200);
      expect(listed.body).toEqual([]);

      const created = await request(app)
        .post('/bookings')
        .set('X-User-Id', 'user1')
        .send(inputWithDuration(3600000));

      expect(created.status).toBe(201);
      expect(created.body.id).toBe('b1');
    },
  );
});

const validDurations = [
  ['exactly 30 minutes', 1800000],
  ['30 minutes plus one millisecond', 1800001],
  ['120 minutes minus one millisecond', 7199999],
  ['exactly 120 minutes', 7200000],
];

describe('POST /bookings valid duration boundaries', () => {
  test.each(validDurations)(
    'accepts %s',
    async (label, milliseconds) => {
      const app = createApp();
      const input = inputWithDuration(milliseconds);

      const response = await request(app)
        .post('/bookings')
        .set('X-User-Id', 'user1')
        .send(input);

      expect(response.status).toBe(201);
      expect(response.body).toEqual({
        id: 'b1',
        ...input,
        userId: 'user1',
        status: 'active',
      });
    },
  );

  test('accepts a valid booking across UTC midnight', async () => {
    const app = createApp();
    const input = {
      roomId: 'room1',
      startTime: '2026-12-01T23:30:00.000Z',
      endTime: '2026-12-02T00:30:00.000Z',
    };

    const response = await request(app)
      .post('/bookings')
      .set('X-User-Id', 'user1')
      .send(input);

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      id: 'b1',
      ...input,
      userId: 'user1',
      status: 'active',
    });
  });
});