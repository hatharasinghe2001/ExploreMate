import axios from 'axios';

const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
// Long-range (seasonal) model: less accurate, but goes beyond the 16-day limit.
const SEASONAL_URL = 'https://seasonal-api.open-meteo.com/v1/seasonal';

const FORECAST_DAYS = 16; // Open-Meteo's maximum for the regular forecast
const TOTAL_DAYS = 31; // today + the next 30 days

async function getForecast({ lat, lon }, signal) {
  const { data } = await axios.get(FORECAST_URL, {
    signal,
    params: {
      latitude: lat,
      longitude: lon,
      timezone: 'auto',
      forecast_days: FORECAST_DAYS,
      forecast_hours: 48,
      current: [
        'temperature_2m',
        'apparent_temperature',
        'relative_humidity_2m',
        'precipitation',
        'weather_code',
        'wind_speed_10m',
      ].join(','),
      hourly: ['temperature_2m', 'weather_code', 'precipitation_probability'].join(','),
      daily: [
        'weather_code',
        'temperature_2m_max',
        'temperature_2m_min',
        'precipitation_probability_max',
        'precipitation_sum',
        'wind_speed_10m_max',
        'uv_index_max',
        'sunrise',
        'sunset',
      ].join(','),
    },
  });
  return data;
}

async function getSeasonal({ lat, lon }, signal) {
  const { data } = await axios.get(SEASONAL_URL, {
    signal,
    params: {
      latitude: lat,
      longitude: lon,
      timezone: 'auto',
      forecast_days: TOTAL_DAYS,
      daily: ['weather_code', 'temperature_2m_max', 'temperature_2m_min', 'precipitation_sum'].join(
        ','
      ),
    },
  });
  return data.daily;
}

// Fetches current conditions, the next 48 hours, a 16-day forecast and a
// long-range outlook up to 30 days ahead (`extended`, may be null if the
// seasonal service is unavailable — the rest still works).
export async function getWeather(coords, { signal } = {}) {
  const [forecast, seasonal] = await Promise.all([
    getForecast(coords, signal),
    getSeasonal(coords, signal).catch((err) => {
      if (axios.isCancel(err)) throw err;
      return null;
    }),
  ]);

  let extended = null;
  if (seasonal?.time) {
    const lastForecastDate = forecast.daily.time.at(-1);
    const idx = seasonal.time
      .map((date, i) => (date > lastForecastDate ? i : -1))
      .filter((i) => i >= 0);
    extended = {
      time: idx.map((i) => seasonal.time[i]),
      weather_code: idx.map((i) => seasonal.weather_code?.[i]),
      temperature_2m_max: idx.map((i) => seasonal.temperature_2m_max?.[i]),
      temperature_2m_min: idx.map((i) => seasonal.temperature_2m_min?.[i]),
      precipitation_sum: idx.map((i) => seasonal.precipitation_sum?.[i]),
    };
  }

  return { ...forecast, extended };
}
