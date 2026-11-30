const express = require('express');

function createApp() {
  const app = express();

  app.get('/rooms', (req, res) => {
    res.status(200).json([
      { id: 'room1' },
      { id: 'room2' },
    ]);
  });

  return app;
}

module.exports = { createApp };