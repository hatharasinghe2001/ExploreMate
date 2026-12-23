import api from './api';

// Find places by name (admin only). Results inside `district` come first
// and are marked `inDistrict`.
export async function searchLocation(q, { country, district } = {}) {
  const { data } = await api.get('/geocode/search', { params: { q, country, district } });
  return data.results;
}

// Address for a map point, or null.
export async function reverseLocation(lat, lon) {
  const { data } = await api.get('/geocode/reverse', { params: { lat, lon } });
  return data.result;
}
