import React, { useEffect, useState } from 'react';
import './styles/weather.css';
import SearchBar from './components/SearchBar';
import WeatherScreen from './components/WeatherScreen';
import { getWeatherData, getForecastData, getDailyOneCall, getOpenMeteoDaily } from './services/weatherService';

function App() {
  const [query, setQuery] = useState(''); // last searched city
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [daily, setDaily] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = (city) => {
    // Clicking search only updates the query; fetching happens in useEffect
    setQuery(city);
  };

  useEffect(() => {
    if (!query) return;

    const controller = new AbortController();
    const { signal } = controller;
    const fetchAll = async () => {
      try {
        setLoading(true);
        setError('');
        const w = await getWeatherData(query, signal);
        setWeather(w);
        const f = await getForecastData(query, signal);
        setForecast(f);
        // Try One Call but don't fail the whole flow if it errors (e.g., 401)
        if (w?.coord) {
          try {
            const d = await getDailyOneCall(w.coord.lat, w.coord.lon, signal);
            setDaily(d);
          } catch (e) {
            try {
              const om = await getOpenMeteoDaily(w.coord.lat, w.coord.lon, signal);
              setDaily(om);
            } catch (_) {
              setDaily(null);
            }
          }
        } else {
          setDaily(null);
        }
      } catch (e) {
        if (e?.name === 'CanceledError' || e?.code === 'ERR_CANCELED') return; // axios abort
        setError(e?.response?.data?.message || e.message || 'حدث خطأ');
        setWeather(null);
        setForecast(null);
        setDaily(null);
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
    return () => { controller.abort(); };
  }, [query]);

  return (
    <div className="container" dir="rtl">
      <SearchBar onSearch={handleSearch} loading={loading} />
      {error && <div style={{ color: '#b91c1c', textAlign: 'center' }}>{error}</div>}
      <WeatherScreen weather={weather} forecast={forecast} daily={daily} />
    </div>
  );
}

export default App;
