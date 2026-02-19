'use strict';

const request = require('supertest');
const app = require('../src/app');
const { bookings } = require('../src/data');

beforeEach(() => {
  bookings.clear();
});

describe('GET /api/config', () => {
  it('returns cities, petTypes, petSizes, and serviceTypes', async () => {
    const res = await request(app).get('/api/config');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.cities)).toBe(true);
    expect(res.body.cities).toContain('Cairo');
    expect(Array.isArray(res.body.petTypes)).toBe(true);
    expect(Array.isArray(res.body.petSizes)).toBe(true);
    expect(Array.isArray(res.body.serviceTypes)).toBe(true);
  });
});

describe('POST /api/fare-estimate', () => {
  it('returns a fare for valid input', async () => {
    const res = await request(app)
      .post('/api/fare-estimate')
      .send({ petType: 'dog', petSize: 'medium', serviceType: 'standard', distanceKm: 10 });
    expect(res.status).toBe(200);
    expect(typeof res.body.fareEGP).toBe('number');
    expect(res.body.fareEGP).toBeGreaterThan(0);
  });

  it('returns 400 when required fields are missing', async () => {
    const res = await request(app)
      .post('/api/fare-estimate')
      .send({ petType: 'dog' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  it('returns 400 for unknown petType', async () => {
    const res = await request(app)
      .post('/api/fare-estimate')
      .send({ petType: 'dragon', petSize: 'small', serviceType: 'standard' });
    expect(res.status).toBe(400);
  });
});

const validBooking = {
  ownerName: 'Ahmed Hassan',
  ownerPhone: '+201001234567',
  pickupCity: 'Cairo',
  dropoffCity: 'Alexandria',
  petName: 'Buddy',
  petType: 'dog',
  petSize: 'medium',
  serviceType: 'standard',
};

describe('POST /api/bookings', () => {
  it('creates a booking with valid data', async () => {
    const res = await request(app).post('/api/bookings').send(validBooking);
    expect(res.status).toBe(201);
    expect(res.body.id).toBeDefined();
    expect(res.body.status).toBe('pending');
    expect(res.body.ownerName).toBe('Ahmed Hassan');
  });

  it('returns 400 when required fields are missing', async () => {
    const res = await request(app).post('/api/bookings').send({ ownerName: 'Test' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/Missing required fields/);
  });

  it('returns 400 for unknown city', async () => {
    const res = await request(app)
      .post('/api/bookings')
      .send({ ...validBooking, pickupCity: 'Atlantis' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/Unknown pickup city/);
  });

  it('returns 400 for unknown petType', async () => {
    const res = await request(app)
      .post('/api/bookings')
      .send({ ...validBooking, petType: 'dragon' });
    expect(res.status).toBe(400);
  });
});

describe('GET /api/bookings', () => {
  it('returns empty array initially', async () => {
    const res = await request(app).get('/api/bookings');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('returns created bookings', async () => {
    await request(app).post('/api/bookings').send(validBooking);
    const res = await request(app).get('/api/bookings');
    expect(res.body.length).toBe(1);
  });
});

describe('GET /api/bookings/:id', () => {
  it('returns a booking by ID', async () => {
    const create = await request(app).post('/api/bookings').send(validBooking);
    const { id } = create.body;
    const res = await request(app).get(`/api/bookings/${id}`);
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(id);
  });

  it('returns 404 for unknown ID', async () => {
    const res = await request(app).get('/api/bookings/nonexistent-id');
    expect(res.status).toBe(404);
  });
});

describe('PATCH /api/bookings/:id/status', () => {
  it('updates booking status', async () => {
    const create = await request(app).post('/api/bookings').send(validBooking);
    const { id } = create.body;
    const res = await request(app)
      .patch(`/api/bookings/${id}/status`)
      .send({ status: 'confirmed' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('confirmed');
  });

  it('returns 400 for invalid status', async () => {
    const create = await request(app).post('/api/bookings').send(validBooking);
    const { id } = create.body;
    const res = await request(app)
      .patch(`/api/bookings/${id}/status`)
      .send({ status: 'flying' });
    expect(res.status).toBe(400);
  });

  it('returns 404 for unknown booking ID', async () => {
    const res = await request(app)
      .patch('/api/bookings/bad-id/status')
      .send({ status: 'confirmed' });
    expect(res.status).toBe(404);
  });
});
