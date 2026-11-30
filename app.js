const express = require('express');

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

  app.post('/bookings', requireUser, express.json(), (req, res) => {
    const booking = {
      id: `b${nextBookingId}`,
      roomId: req.body.roomId,
      userId: req.userId,
      startTime: new Date(req.body.startTime).toISOString(),
      endTime: new Date(req.body.endTime).toISOString(),
      status: 'active',
    };

    bookings.push(booking);
    nextBookingId += 1;

    res.status(201).json(booking);
  });

  app.get('/bookings/:id', requireUser);
  app.post('/bookings/:id/cancel', requireUser);

  return app;
}

module.exports = { createApp };