'use strict';

const CITIES = [
  'Cairo',
  'Alexandria',
  'Giza',
  'New Cairo',
  'Heliopolis',
  'Maadi',
  'Zamalek',
  'Nasr City',
  'Shubra',
  'Shoubra El Kheima',
  'Mansoura',
  'Tanta',
  'Asyut',
  'Port Said',
  'Suez',
  'Luxor',
  'Aswan',
  'Ismailia',
  'Fayoum',
  'Zagazig',
  'Hurghada',
  'Sharm El Sheikh',
  'Damietta',
  'Minya',
  'Beni Suef',
  'Sohag',
  'Qena',
  'Kafr El Sheikh',
  'Damanhour',
  'Menofia',
];

const PET_TYPES = [
  { id: 'dog', label: 'Dog', baseFare: 50 },
  { id: 'cat', label: 'Cat', baseFare: 40 },
  { id: 'rabbit', label: 'Rabbit', baseFare: 35 },
  { id: 'bird', label: 'Bird', baseFare: 30 },
  { id: 'reptile', label: 'Reptile', baseFare: 55 },
  { id: 'other', label: 'Other', baseFare: 45 },
];

const PET_SIZES = [
  { id: 'small', label: 'Small (under 5 kg)', multiplier: 1.0 },
  { id: 'medium', label: 'Medium (5–15 kg)', multiplier: 1.25 },
  { id: 'large', label: 'Large (15–30 kg)', multiplier: 1.5 },
  { id: 'xlarge', label: 'Extra Large (over 30 kg)', multiplier: 2.0 },
];

const SERVICE_TYPES = [
  {
    id: 'standard',
    label: 'Standard',
    description: 'Regular pet transport',
    multiplier: 1.0,
  },
  {
    id: 'express',
    label: 'Express',
    description: 'Priority pick-up within 1 hour',
    multiplier: 1.5,
  },
  {
    id: 'vet',
    label: 'Vet Visit',
    description: 'Transport to/from veterinary clinic',
    multiplier: 1.1,
  },
  {
    id: 'airport',
    label: 'Airport Transfer',
    description: 'Pet transport to/from airport',
    multiplier: 2.0,
  },
];

/** In-memory store for bookings (keyed by booking ID). */
const bookings = new Map();

module.exports = { CITIES, PET_TYPES, PET_SIZES, SERVICE_TYPES, bookings };
