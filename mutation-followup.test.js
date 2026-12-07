const request = require('supertest');
const { createApp } = require('./app');
const { parseUtcTimestamp } = require('./timestamp');
const { jsonErrorHandler } = require('./http-errors');

const validInput = {
  roomId: 'room1',
  startTime: '2026-12-01T09:00:00Z',
  endTime: '2026-12-01T10:00:00Z',
};

const wrongKeys = [
  ['roomId', { other: 'room1', startTime: validInput.startTime, endTime: validInput.endTime }],
  ['startTime', { roomId: 'room1', other: validInput.startTime, endTime: validInput.endTime }],
  ['endTime', { roomId: 'room1', startTime: validInput.startTime, other: validInput.endTime }],
];

describe('Mutation-guided follow-up: request contract', () => {
  test.each(wrongKeys)(
    'rejects a substituted %s key even when there are exactly three keys',
    async (label, body) => {
      const app = createApp();
      const rejected = await request(app)
        .post('/bookings')
        .set('X-User-Id', 'user1')
        .send(body);
      expect(rejected.status).toBe(400);
      expect(rejected.body).toEqual({ error: 'INVALID_BODY' });

      const listed = await request(app).get('/bookings').set('X-User-Id', 'user1');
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

  test.each([
    'Application/JSON; charset=utf-8',
    'application/json ; charset=utf-8',
  ])('accepts the supported JSON media type with formatting: %s', async (contentType) => {
    const response = await request(createApp())
      .post('/bookings')
      .set('X-User-Id', 'user1')
      .set('Content-Type', contentType)
      .send(JSON.stringify(validInput));
    expect(response.status).toBe(201);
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

describe('Mutation-guided follow-up: exported helper contracts', () => {
  test('rejects a boxed timestamp string because the input must be a primitive string', () => {
    expect(parseUtcTimestamp(new String(validInput.startTime))).toBeNull();
  });

  test('forwards a non-JSON-parse error unchanged without writing a response', () => {
    const err = Object.assign(new Error('upstream failure'), { type: 'upstream.failed' });
    const req = {};
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    const next = jest.fn();
    jsonErrorHandler(err, req, res, next);
    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith(err);
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });
});
