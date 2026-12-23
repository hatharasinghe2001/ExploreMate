import axios from 'axios';
import NodeCache from 'node-cache';

// Geocoding via OpenStreetMap Nominatim (free, no API key).
// Usage policy: max 1 request/second, identify the app, cache results.
// https://operations.osmfoundation.org/policies/nominatim/
const NOMINATIM_URL = 'https://nominatim.openstreetmap.org';
const USER_AGENT = 'ExploreMate/1.0 (travel guide app)';
const MIN_INTERVAL_MS = 1100;

const cache = new NodeCache({ stdTTL: 60 * 60 * 24, maxKeys: 5000 });

// Serialise requests so we never exceed 1 per second.
let queue = Promise.resolve();
let lastRequestAt = 0;

function throttled(fn) {
  const run = queue.then(async () => {
    const wait = lastRequestAt + MIN_INTERVAL_MS - Date.now();
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    lastRequestAt = Date.now();
    return fn();
  });
  queue = run.catch(() => {});
  return run;
}

async function nominatim(path, params) {
  const key = `${path}?${new URLSearchParams(params)}`;
  const cached = cache.get(key);
  if (cached) return cached;

  const { data } = await throttled(() =>
    axios.get(`${NOMINATIM_URL}${path}`, {
      params: { format: 'jsonv2', 'accept-language': 'en', ...params },
      headers: { 'User-Agent': USER_AGENT },
      timeout: 10000,
    })
  );
  cache.set(key, data);
  return data;
}

// Short readable address from Nominatim's address parts.
function shortAddress(address = {}, fallback = '') {
  const parts = [
    address.road,
    address.suburb || address.village || address.hamlet || address.neighbourhood,
    address.town || address.city || address.municipality,
    address.state_district || address.county,
  ].filter(Boolean);
  const unique = [...new Set(parts)];
  return unique.length ? unique.join(', ') : fallback;
}

// Search for places by name. countryCode limits results (e.g. "lk").
// Nominatim matches plain names best (adding the district to the query often
// returns nothing), so we search by name and rank results that lie in the
// given district first.
export async function searchPlaces(query, countryCode, district) {
  const data = await nominatim('/search', {
    q: query,
    limit: 8,
    addressdetails: 1,
    ...(countryCode ? { countrycodes: countryCode.toLowerCase() } : {}),
  });

  const districtLower = district?.toLowerCase();
  const results = data.map((r) => {
    const districtName = r.address?.state_district || r.address?.county || '';
    return {
      name: r.name || r.display_name.split(',')[0],
      displayName: r.display_name,
      address: shortAddress(r.address, r.display_name),
      type: r.type,
      lat: Number(r.lat),
      lon: Number(r.lon),
      inDistrict: Boolean(districtLower && districtName.toLowerCase().startsWith(districtLower)),
    };
  });

  // Stable sort: in-district results first, otherwise keep Nominatim's ranking.
  return results.sort((a, b) => Number(b.inDistrict) - Number(a.inDistrict));
}

// Address for a coordinate.
export async function reverseGeocode(lat, lon) {
  const data = await nominatim('/reverse', {
    lat: lat.toFixed(6),
    lon: lon.toFixed(6),
    zoom: 18,
    addressdetails: 1,
  });
  if (data.error) return null;
  return {
    displayName: data.display_name,
    address: shortAddress(data.address, data.display_name),
  };
}
