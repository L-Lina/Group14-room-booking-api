const { createApp } = require('./app');

const host = '127.0.0.1';
const port = 3000;

const app = createApp();

app.listen(port, host, () => {
  console.log(`Room Booking API is running at http://${host}:${port}`);
});