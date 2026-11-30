const express = require('express');
const { parseUtcTimestamp } = require('./timestamp');
const {
  requireJsonContentType,
  notFoundHandler,
  jsonErrorHandler,
} = require('./http-errors');

function requireUser(req, res, next) {
  const userId = req.get('X-User-Id');

  if (userId !== 'user1' && userId !== 'user2') {
    return res.status(401).json({ error: 'UNAUTHORIZED' });
  }

  req.userId = userId;
  next();
}

function createApp() {
  const app = express();
  const bookings = [];
  let nextBookingId = 1;

  app.get('/rooms', (req, res) => {
    res.status(200).json([
      { id: 'room1' },
      { id: 'room2' },
    ]);
  });

  app.get('/bookings', requireUser, (req, res) => {
    const ownBookings = bookings.filter(
      (booking) => booking.userId === req.userId,
    );

    res.status(200).json(ownBookings);
  });

  app.post(
    '/bookings',
    requireUser,
    express.json({ strict: false }),
    requireJsonContentType,
    (req, res) => {
      const body = req.body;
      const requiredFields = ['roomId', 'startTime', 'endTime'];

      const validBody =
        body !== null &&
        typeof body === 'object' &&
        !Array.isArray(body) &&
        Object.keys(body).length === requiredFields.length &&
        requiredFields.every((field) => Object.hasOwn(body, field));

      if (!validBody) {
        return res.status(400).json({ error: 'INVALID_BODY' });
      }
      if (typeof body.roomId !== 'string' || body.roomId.length === 0) {
        return res.status(400).json({ error: 'INVALID_ROOM_ID' });
      }

      if (body.roomId !== 'room1' && body.roomId !== 'room2') {
        return res.status(404).json({ error: 'ROOM_NOT_FOUND' });
      }
      const startTime = parseUtcTimestamp(body.startTime);
      const endTime = parseUtcTimestamp(body.endTime);

      if (startTime === null || endTime === null) {
        return res.status(400).json({ error: 'INVALID_TIMESTAMP' });
      }
      const startMilliseconds = Date.parse(startTime);
      const endMilliseconds = Date.parse(endTime);

      if (startMilliseconds >= endMilliseconds) {
        return res.status(400).json({ error: 'INVALID_TIME_ORDER' });
      }

      const durationMilliseconds = endMilliseconds - startMilliseconds;

      if (durationMilliseconds < 1800000 || durationMilliseconds > 7200000) {
        return res.status(400).json({ error: 'INVALID_DURATION' });
      }
      const hasConflict = bookings.some((existing) =>
        existing.status === 'active' &&
        existing.roomId === body.roomId &&
        startMilliseconds < Date.parse(existing.endTime) &&
        endMilliseconds > Date.parse(existing.startTime)
      );

      if (hasConflict) {
        return res.status(409).json({ error: 'BOOKING_CONFLICT' });
      }

      const booking = {
        id: `b${nextBookingId}`,
        roomId: body.roomId,
        userId: req.userId,
        startTime,
        endTime,
        status: 'active',
      };

      bookings.push(booking);
      nextBookingId += 1;

      res.status(201).json(booking);
    },
  );

  app.get('/bookings/:id', requireUser, (req, res) => {
    const booking = bookings.find(
      (item) => item.id === req.params.id,
    );

    if (!booking) {
      return res.status(404).json({ error: 'BOOKING_NOT_FOUND' });
    }

    if (booking.userId !== req.userId) {
      return res.status(403).json({ error: 'FORBIDDEN' });
    }

    res.status(200).json(booking);
  });

  app.post('/bookings/:id/cancel', requireUser, (req, res) => {
    const booking = bookings.find(
      (item) => item.id === req.params.id,
    );

    if (!booking) {
      return res.status(404).json({ error: 'BOOKING_NOT_FOUND' });
    }

    if (booking.userId !== req.userId) {
      return res.status(403).json({ error: 'FORBIDDEN' });
    }

    if (booking.status === 'cancelled') {
      return res.status(409).json({ error: 'ALREADY_CANCELLED' });
    }

    booking.status = 'cancelled';

    res.status(200).json(booking);
  });

  app.use(notFoundHandler);
  app.use(jsonErrorHandler);
  return app;
}

module.exports = { createApp };