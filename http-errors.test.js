const request = require('supertest');
const { createApp } = require('./app');

const validInput = {
  roomId: 'room1',
  startTime: '2026-12-01T09:00:00Z',
  endTime: '2026-12-01T10:00:00Z',
};

async function expectNoBookingCreated(app) {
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
}

describe('POST /bookings HTTP errors', () => {
  test.each([
    ['unfinished object', '{"roomId":'],
    ['trailing comma', '{"roomId":"room1",}'],
    ['invalid JSON text', 'not-json'],
  ])('rejects %s as INVALID_JSON', async (label, rawBody) => {
    const app = createApp();

    const response = await request(app)
      .post('/bookings')
      .set('X-User-Id', 'user1')
      .set('Content-Type', 'application/json')
      .send(rawBody);

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: 'INVALID_JSON' });

    await expectNoBookingCreated(app);
  });

  test.each([
    'text/plain',
    'application/x-www-form-urlencoded',
  ])('rejects Content-Type %s', async (contentType) => {
    const app = createApp();

    const response = await request(app)
      .post('/bookings')
      .set('X-User-Id', 'user1')
      .set('Content-Type', contentType)
      .send(JSON.stringify(validInput));

    expect(response.status).toBe(415);
    expect(response.body).toEqual({ error: 'UNSUPPORTED_MEDIA_TYPE' });

    await expectNoBookingCreated(app);
  });

  test('rejects a request without Content-Type', async () => {
    const app = createApp();

    const response = await request(app)
      .post('/bookings')
      .set('X-User-Id', 'user1');

    expect(response.status).toBe(415);
    expect(response.body).toEqual({ error: 'UNSUPPORTED_MEDIA_TYPE' });

    await expectNoBookingCreated(app);
  });

  test('rejects an empty application/json body', async () => {
    const app = createApp();

    const response = await request(app)
      .post('/bookings')
      .set('X-User-Id', 'user1')
      .set('Content-Type', 'application/json');

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: 'INVALID_BODY' });

    await expectNoBookingCreated(app);
  });

  test.each([null, 'user3'])(
    'checks identity before parsing malformed JSON: %s',
    async (userId) => {
      const app = createApp();

      const pending = request(app)
        .post('/bookings')
        .set('Content-Type', 'application/json');

      if (userId !== null) {
        pending.set('X-User-Id', userId);
      }

      const response = await pending.send('{"roomId":');

      expect(response.status).toBe(401);
      expect(response.body).toEqual({ error: 'UNAUTHORIZED' });

      await expectNoBookingCreated(app);
    },
  );
});

describe('Unknown paths and unsupported methods', () => {
  test.each([
    ['get', '/missing'],
    ['get', '/bookings/b1/extra'],
    ['post', '/rooms'],
    ['put', '/bookings'],
  ])('%s %s returns NOT_FOUND', async (method, path) => {
    const app = createApp();

    const response = await request(app)[method](path);

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: 'NOT_FOUND' });
  });
});