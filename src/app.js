'use strict';

const express = require('express');
const path = require('path');
const rateLimit = require('express-rate-limit');
const {
  getConfig,
  fareEstimate,
  listBookings,
  createBooking,
  getBooking,
  updateBookingStatus,
} = require('./routes/bookings');

const app = express();

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(limiter);
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

// API routes
app.get('/api/config', getConfig);
app.post('/api/fare-estimate', fareEstimate);
app.get('/api/bookings', listBookings);
app.post('/api/bookings', createBooking);
app.get('/api/bookings/:id', getBooking);
app.patch('/api/bookings/:id/status', updateBookingStatus);

// Catch-all: serve the frontend for any unmatched GET
app.get('/{*path}', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

module.exports = app;
