import React from 'react';

const ForecastCard = ({ day, dateStr, description, icon, temp, humidity, wind, min, max, isToday }) => {
  return (
    <div className={`forecast-card${isToday ? ' today' : ''}`}>
      <div className="forecast-day">
        {day}
        {dateStr && <div style={{ fontSize: 12, opacity: 0.8 }}>{dateStr}</div>}
      </div>
      <div className="forecast-desc">
        {icon && (
          <img
            src={`https://openweathermap.org/img/wn/${icon}@2x.png`}
            alt={description}
            className="forecast-icon"
          />
        )}
        <span>{description}</span>
      </div>
      <div className="forecast-temp">{typeof temp === 'number' ? Math.round(temp) : '-'}°C</div>
      <div className="forecast-meta">
        <span>الرطوبة: {typeof humidity === 'number' ? Math.round(humidity) : '-'}%</span>
        <span>الرياح: {typeof wind === 'number' ? wind.toFixed(1) : '-'} m/s</span>
        <span>
          {typeof min === 'number' ? Math.round(min) : '-'}° / {typeof max === 'number' ? Math.round(max) : '-'}°
        </span>
      </div>
    </div>
  );
};

export default ForecastCard;
