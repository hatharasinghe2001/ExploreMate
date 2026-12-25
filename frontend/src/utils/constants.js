// Countries shown in the Home page country tabs.
// `available: false` marks countries that are planned but not yet populated.
export const COUNTRIES = [
  {
    code: 'LK',
    name: 'Sri Lanka',
    flag: '🇱🇰',
    capital: 'Sri Jayawardenepura Kotte',
    description:
      'Golden beaches, misty tea country, ancient cities and rich wildlife on one tropical island.',
    available: true,
    provinces: [
      { name: 'Western', capital: 'Colombo', districts: ['Colombo', 'Gampaha', 'Kalutara'] },
      { name: 'Central', capital: 'Kandy', districts: ['Kandy', 'Matale', 'Nuwara Eliya'] },
      { name: 'Southern', capital: 'Galle', districts: ['Galle', 'Matara', 'Hambantota'] },
      {
        name: 'Northern',
        capital: 'Jaffna',
        districts: ['Jaffna', 'Kilinochchi', 'Mannar', 'Vavuniya', 'Mullaitivu'],
      },
      {
        name: 'Eastern',
        capital: 'Trincomalee',
        districts: ['Trincomalee', 'Batticaloa', 'Ampara'],
      },
      {
        name: 'North Western',
        capital: 'Kurunegala',
        districts: ['Kurunegala', 'Puttalam'],
      },
      {
        name: 'North Central',
        capital: 'Anuradhapura',
        districts: ['Anuradhapura', 'Polonnaruwa'],
      },
      { name: 'Uva', capital: 'Badulla', districts: ['Badulla', 'Monaragala'] },
      { name: 'Sabaragamuwa', capital: 'Ratnapura', districts: ['Ratnapura', 'Kegalle'] },
    ],
  },
  {
    code: 'IN',
    name: 'India',
    flag: '🇮🇳',
    capital: 'New Delhi',
    description:
      'From Himalayan peaks to Kerala backwaters, a land of vibrant cultures and timeless heritage.',
    available: false,
  },
  {
    code: 'MV',
    name: 'Maldives',
    flag: '🇲🇻',
    capital: 'Malé',
    description:
      'Crystal-clear lagoons, coral reefs and overwater villas across more than a thousand islands.',
    available: false,
  },
  {
    code: 'TH',
    name: 'Thailand',
    flag: '🇹🇭',
    capital: 'Bangkok',
    description:
      'Bustling markets, golden temples, island hopping and world-famous street food.',
    available: false,
  },
  {
    code: 'JP',
    name: 'Japan',
    flag: '🇯🇵',
    capital: 'Tokyo',
    description:
      'Neon cities, serene shrines, cherry blossoms and snowy mountain retreats.',
    available: false,
  },
];

export const DEFAULT_COUNTRY_CODE = 'LK';

// Approximate coordinates (district capital) used for weather lookups.
export const DISTRICT_COORDINATES = {
  Colombo: { lat: 6.9271, lon: 79.8612 },
  Gampaha: { lat: 7.0873, lon: 80.0144 },
  Kalutara: { lat: 6.5854, lon: 79.9607 },
  Kandy: { lat: 7.2906, lon: 80.6337 },
  Matale: { lat: 7.4675, lon: 80.6234 },
  'Nuwara Eliya': { lat: 6.9497, lon: 80.7891 },
  Galle: { lat: 6.0535, lon: 80.221 },
  Matara: { lat: 5.9549, lon: 80.555 },
  Hambantota: { lat: 6.1241, lon: 81.1185 },
  Jaffna: { lat: 9.6615, lon: 80.0255 },
  Kilinochchi: { lat: 9.3803, lon: 80.377 },
  Mannar: { lat: 8.981, lon: 79.9044 },
  Vavuniya: { lat: 8.7514, lon: 80.4971 },
  Mullaitivu: { lat: 9.2671, lon: 80.8142 },
  Trincomalee: { lat: 8.5874, lon: 81.2152 },
  Batticaloa: { lat: 7.731, lon: 81.6747 },
  Ampara: { lat: 7.2975, lon: 81.682 },
  Kurunegala: { lat: 7.4863, lon: 80.3623 },
  Puttalam: { lat: 8.0362, lon: 79.8283 },
  Anuradhapura: { lat: 8.3114, lon: 80.4037 },
  Polonnaruwa: { lat: 7.9403, lon: 81.0188 },
  Badulla: { lat: 6.9934, lon: 81.055 },
  Monaragala: { lat: 6.8728, lon: 81.3507 },
  Ratnapura: { lat: 6.6828, lon: 80.3992 },
  Kegalle: { lat: 7.2513, lon: 80.3464 },
};

// Categories an admin can choose when adding a visiting place.
export const PLACE_CATEGORIES = [
  'Beach',
  'Temple',
  'Historical Site',
  'Nature',
  'Waterfall',
  'Mountain / Viewpoint',
  'Wildlife / National Park',
  'Lake / River',
  'Museum',
  'Park / Garden',
  'Other',
];

// Feedback types (must match the backend's FEEDBACK_TYPES).
export const FEEDBACK_TYPE_LABELS = {
  suggestion: 'Suggestion',
  bug: 'Something is broken',
  place: 'Place information',
  other: 'Other',
};
