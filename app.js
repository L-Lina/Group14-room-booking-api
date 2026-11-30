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

  app.get('/rooms', (req, res) => {
    res.status(200).json([
      { id: 'room1' },
      { id: 'room2' },
    ]);
  });

  app.get('/bookings', requireUser, (req, res) => {
    res.status(200).json([]);
  });
  app.post('/bookings', requireUser);
  app.get('/bookings/:id', requireUser);
  app.post('/bookings/:id/cancel', requireUser);

  return app;
}

module.exports = { createApp };