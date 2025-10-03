import React from 'react';
import ForecastCard from './ForecastCard';

const weekdayAr = ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];

const buildDailyFrom3h = (forecast) => {
  if (!forecast || !forecast.list) return [];
  const byDate = forecast.list.reduce((acc, item) => {
    const date = new Date(item.dt * 1000);
    const key = date.toISOString().slice(0, 10); // YYYY-MM-DD
    acc[key] = acc[key] || [];
    acc[key].push(item);
    return acc;
  }, {});

  const days = Object.keys(byDate)
    .sort()
    .slice(0, 9) // sorted unique days from forecast
    .map((key) => {
      const items = byDate[key];
      // pick closest to 12:00 if available
      let pick = items[0];
      const targetHour = 12;
      let bestDiff = Infinity;
      for (const it of items) {
        const h = new Date(it.dt * 1000).getHours();
        const diff = Math.abs(h - targetHour);
        if (diff < bestDiff) { bestDiff = diff; pick = it; }
      }

      const min = Math.min(...items.map((i) => i.main.temp_min));
      const max = Math.max(...items.map((i) => i.main.temp_max));
      const humidityAvg = items.reduce((s, i) => s + i.main.humidity, 0) / items.length;
      const windAvg = items.reduce((s, i) => s + (i.wind?.speed || 0), 0) / items.length;
      const d = new Date(key);
      return {
        day: weekdayAr[d.getDay()],
        dateStr: d.toLocaleDateString('ar-SA'),
        description: pick.weather?.[0]?.description || '',
        icon: pick.weather?.[0]?.icon,
        temp: pick.main?.temp,
        humidity: humidityAvg,
        wind: windAvg,
        min,
        max,
        dateMs: new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(),
      };
    });

  return days;
};

// Build exactly the next 'count' consecutive days (today+1..today+count)
const buildFutureDays = (list, todayMs, count = 6) => {
  const byDate = new Map(list.map((d) => [d.dateMs, d]));
  const out = [];
  const dayMs = 24 * 60 * 60 * 1000;
  for (let i = 1; i <= count; i++) {
    const targetMs = todayMs + i * dayMs;
    const d = byDate.get(targetMs);
    if (d) {
      out.push(d);
    } else {
      const dt = new Date(targetMs);
      out.push({
        day: weekdayAr[dt.getDay()],
        dateStr: dt.toLocaleDateString('ar-SA'),
        description: '-',
        icon: undefined,
        temp: undefined,
        humidity: undefined,
        wind: undefined,
        min: undefined,
        max: undefined,
        dateMs: targetMs,
      });
    }
  }
  return out;
};

// Map Open-Meteo daily arrays to our card format
const mapOpenMeteoDaily = (omDaily) => {
  if (!omDaily || !Array.isArray(omDaily.time)) return [];
  const codeToIconDesc = (code) => {
    // Minimal mapping
    if (code === 0) return { icon: '01d', description: 'صحو' };
    if ([1,2,3].includes(code)) return { icon: '02d', description: 'غائم جزئياً' };
    if ([45,48].includes(code)) return { icon: '50d', description: 'ضباب' };
    if ([51,53,55,56,57].includes(code)) return { icon: '09d', description: 'رذاذ' };
    if ([61,63,65].includes(code)) return { icon: '10d', description: 'أمطار' };
    if ([66,67,71,73,75,77,85,86].includes(code)) return { icon: '13d', description: 'ثلوج' };
    if ([80,81,82].includes(code)) return { icon: '09d', description: 'زخات مطر' };
    if ([95,96,99].includes(code)) return { icon: '11d', description: 'عواصف رعدية' };
    return { icon: '04d', description: 'غائم' };
  };
  const n = Math.min(7, omDaily.time.length);
  const out = [];
  for (let i = 0; i < n; i++) {
    const date = new Date(omDaily.time[i]);
    const code = omDaily.weathercode?.[i];
    const { icon, description } = codeToIconDesc(code);
    const min = omDaily.temperature_2m_min?.[i];
    const max = omDaily.temperature_2m_max?.[i];
    const wind = omDaily.windspeed_10m_max?.[i];
    const temp = typeof min === 'number' && typeof max === 'number' ? (min + max) / 2 : undefined;
    out.push({
      day: weekdayAr[date.getDay()],
      dateStr: date.toLocaleDateString('ar-SA'),
      description,
      icon,
      temp,
      humidity: undefined,
      wind,
      min,
      max,
      dateMs: new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime(),
    });
  }
  return out;
};

const WeatherScreen = ({ weather, forecast, daily }) => {
  if (!weather) {
    return <div className="placeholder">ابحث عن مدينة لعرض حالة الطقس</div>;
  }
  const name = weather.name;
  const description = weather.weather?.[0]?.description || '';
  const icon = weather.weather?.[0]?.icon;
  const temp = weather.main?.temp;
  const humidity = weather.main?.humidity;
  const wind = weather.wind?.speed ?? 0;
  const pressure = weather.main?.pressure;
  const feelsLike = weather.main?.feels_like;
  const visibilityKm = weather.visibility != null ? Math.round(weather.visibility / 1000) : '-';
  const min = weather.main?.temp_min;
  const max = weather.main?.temp_max;
  const clouds = weather.clouds?.all;
  const sunrise = weather.sys?.sunrise ? new Date(weather.sys.sunrise * 1000) : null;
  const sunset = weather.sys?.sunset ? new Date(weather.sys.sunset * 1000) : null;
  const sunriseStr = sunrise ? sunrise.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' }) : '-';
  const sunsetStr = sunset ? sunset.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' }) : '-';

  const today = new Date();
  const todayDateStr = today.toLocaleDateString('ar-SA');
  const todayMs = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const todayCard = {
    day: weekdayAr[today.getDay()],
    dateStr: todayDateStr,
    description,
    icon,
    temp,
    humidity,
    wind,
    min,
    max,
  };

  let days = [];
  if (daily && Array.isArray(daily.daily)) {
    const mappedAll = daily.daily.map((dObj) => {
      const d = new Date(dObj.dt * 1000);
      return {
        day: weekdayAr[d.getDay()],
        dateStr: d.toLocaleDateString('ar-SA'),
        description: dObj.weather?.[0]?.description || '',
        icon: dObj.weather?.[0]?.icon,
        temp: typeof dObj.temp?.day === 'number' ? dObj.temp.day : undefined,
        humidity: dObj.humidity,
        wind: dObj.wind_speed,
        min: dObj.temp?.min,
        max: dObj.temp?.max,
        dateMs: new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(),
      };
    });
    const future = buildFutureDays(mappedAll, todayMs, 6);
    days = [todayCard, ...future];
  } else if (daily && daily.daily && Array.isArray(daily.daily.time)) {
    // Open-Meteo format
    const mapped = mapOpenMeteoDaily(daily.daily);
    const future = buildFutureDays(mapped, todayMs, 6);
    days = [todayCard, ...future];
  } else {
    const dailyFromForecast = buildDailyFrom3h(forecast);
    const future = buildFutureDays(dailyFromForecast, todayMs, 6);
    days = [todayCard, ...future];
  }
  return (
    <div className="weather-screen">
      <div className="main-card">
        <div className="city-name">{name}</div>
        <div className="city-subtitle">{weekdayAr[today.getDay()]} • {todayDateStr}</div>
        <div className="desc-row">
          {icon && (
            <img
              src={`https://openweathermap.org/img/wn/${icon}@2x.png`}
              alt={description}
              className="main-icon"
            />
          )}
          <div className="description">{description}</div>
        </div>
        <div className="temp-now">{Math.round(temp)}°C</div>

        <div className="stats-grid">
          <div>الرطوبة: {humidity}%</div>
          <div>الرياح: {wind.toFixed(2)} m/s</div>
          <div>الضغط: {pressure} hPa</div>
          <div>الإحساس: {Math.round(feelsLike)}°C</div>
          <div>مدى الرؤية: {visibilityKm} كم</div>
          <div>الصغرى / العظمى: {Math.round(min)}° / {Math.round(max)}°</div>
          <div>السحب: {typeof clouds === 'number' ? Math.round(clouds) : '-'}%</div>
          <div>الشروق: {sunriseStr}</div>
          <div>الغروب: {sunsetStr}</div>
        </div>
      </div>

      <div className="forecast-row">
        {days.map((d, idx) => (
          <ForecastCard key={idx} {...d} isToday={idx === 0} />
        ))}
      </div>
    </div>
  );
};

export default WeatherScreen;
