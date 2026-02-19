'use strict';

const { randomUUID } = require('crypto');
const { CITIES, PET_TYPES, PET_SIZES, SERVICE_TYPES, bookings } = require('../data');

/**
 * Estimate fare based on pet type, size, service type, and a flat km rate.
 * Returns fare in Egyptian Pounds (EGP).
 */
function estimateFare({ petType, petSize, serviceType, distanceKm }) {
  const pet = PET_TYPES.find((p) => p.id === petType);
  const size = PET_SIZES.find((s) => s.id === petSize);
  const service = SERVICE_TYPES.find((sv) => sv.id === serviceType);

  if (!pet || !size || !service) return null;

  const distanceFare = (distanceKm || 0) * 5; // 5 EGP per km
  const total = (pet.baseFare + distanceFare) * size.multiplier * service.multiplier;
  return Math.round(total);
}

// GET /api/config  — return lookup data for the frontend
function getConfig(req, res) {
  res.json({ cities: CITIES, petTypes: PET_TYPES, petSizes: PET_SIZES, serviceTypes: SERVICE_TYPES });
}

// POST /api/fare-estimate
function fareEstimate(req, res) {
  const { petType, petSize, serviceType, distanceKm } = req.body;

  if (!petType || !petSize || !serviceType) {
    return res.status(400).json({ error: 'petType, petSize, and serviceType are required' });
  }

  const fare = estimateFare({ petType, petSize, serviceType, distanceKm: Number(distanceKm) || 0 });
  if (fare === null) {
    return res.status(400).json({ error: 'Invalid petType, petSize, or serviceType' });
  }

  res.json({ fareEGP: fare });
}

// GET /api/bookings
function listBookings(req, res) {
  res.json(Array.from(bookings.values()));
}

// POST /api/bookings
function createBooking(req, res) {
  const { ownerName, ownerPhone, pickupCity, dropoffCity, petName, petType, petSize, serviceType, scheduledAt } =
    req.body;

  const missing = ['ownerName', 'ownerPhone', 'pickupCity', 'dropoffCity', 'petName', 'petType', 'petSize', 'serviceType'].filter(
    (f) => !req.body[f],
  );
  if (missing.length) {
    return res.status(400).json({ error: `Missing required fields: ${missing.join(', ')}` });
  }

  if (!CITIES.includes(pickupCity)) {
    return res.status(400).json({ error: `Unknown pickup city: ${pickupCity}` });
  }
  if (!CITIES.includes(dropoffCity)) {
    return res.status(400).json({ error: `Unknown dropoff city: ${dropoffCity}` });
  }
  if (!PET_TYPES.find((p) => p.id === petType)) {
    return res.status(400).json({ error: `Unknown petType: ${petType}` });
  }
  if (!PET_SIZES.find((s) => s.id === petSize)) {
    return res.status(400).json({ error: `Unknown petSize: ${petSize}` });
  }
  if (!SERVICE_TYPES.find((sv) => sv.id === serviceType)) {
    return res.status(400).json({ error: `Unknown serviceType: ${serviceType}` });
  }

  const id = randomUUID();
  const booking = {
    id,
    ownerName: ownerName.trim(),
    ownerPhone: ownerPhone.trim(),
    pickupCity,
    dropoffCity,
    petName: petName.trim(),
    petType,
    petSize,
    serviceType,
    scheduledAt: scheduledAt || null,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  bookings.set(id, booking);
  res.status(201).json(booking);
}

// GET /api/bookings/:id
function getBooking(req, res) {
  const booking = bookings.get(req.params.id);
  if (!booking) {
    return res.status(404).json({ error: 'Booking not found' });
  }
  res.json(booking);
}

// PATCH /api/bookings/:id/status
function updateBookingStatus(req, res) {
  const booking = bookings.get(req.params.id);
  if (!booking) {
    return res.status(404).json({ error: 'Booking not found' });
  }

  const VALID_STATUSES = ['pending', 'confirmed', 'in-transit', 'completed', 'cancelled'];
  const { status } = req.body;
  if (!status || !VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${VALID_STATUSES.join(', ')}` });
  }

  booking.status = status;
  res.json(booking);
}

module.exports = { getConfig, fareEstimate, listBookings, createBooking, getBooking, updateBookingStatus, estimateFare };
