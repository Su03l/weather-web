import axios from 'axios';

const API_KEY = (process.env.REACT_APP_OPENWEATHER_API_KEY || '').trim();
const BASE_URL = "https://api.openweathermap.org/data/2.5";

// Preconfigured axios instance with default params
const api = axios.create({
  baseURL: BASE_URL,
  params: {
    appid: API_KEY,
    units: 'metric',
    lang: 'ar',
  },
});

// Minimal debug to verify API key is injected (masked)
if (process.env.NODE_ENV !== 'production') {
  if (!API_KEY) {
    // eslint-disable-next-line no-console
    console.error('OpenWeather API key is missing. Ensure .env has REACT_APP_OPENWEATHER_API_KEY and restart dev server.');
  } else {
    // eslint-disable-next-line no-console
    console.debug(`OpenWeather API key loaded (length=${API_KEY.length}, endsWith=...${API_KEY.slice(-4)})`);
  }
}

// Current weather by city name
export const getWeatherData = async (city, signal) => {
  if (!API_KEY) throw new Error("Missing REACT_APP_OPENWEATHER_API_KEY");
  const res = await api.get('/weather', { params: { q: city }, signal });
  return res.data;
};

// 5 day / 3 hour forecast by city
export const getForecastData = async (city, signal) => {
  if (!API_KEY) throw new Error("Missing REACT_APP_OPENWEATHER_API_KEY");
  const res = await api.get('/forecast', { params: { q: city }, signal });
  return res.data;
};

// One Call Daily forecast by coordinates (up to 7+ days depending on plan)
export const getDailyOneCall = async (lat, lon, signal) => {
  if (!API_KEY) throw new Error("Missing REACT_APP_OPENWEATHER_API_KEY");
  // Using One Call 2.5 endpoint for broader compatibility
  const res = await api.get('/onecall', {
    params: {
      lat,
      lon,
      exclude: 'minutely,hourly,alerts',
    },
    signal,
  });
  return res.data;
};

// Open-Meteo daily forecast (no API key required) as a fallback for 7 days
export const getOpenMeteoDaily = async (lat, lon, signal) => {
  const url = 'https://api.open-meteo.com/v1/forecast';
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    daily: 'weathercode,temperature_2m_max,temperature_2m_min,windspeed_10m_max',
    timezone: 'auto',
    forecast_days: '7',
  });
  const res = await fetch(`${url}?${params.toString()}`, { signal });
  if (!res.ok) throw new Error(`Open-Meteo error: ${res.status}`);
  return res.json();
};
