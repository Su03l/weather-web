import React, { useState } from 'react';

const SearchBar = ({ onSearch, loading }) => {
  const [city, setCity] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const value = city.trim();
    if (!value) return;
    onSearch(value);
  };

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="أدخل اسم المدينة..."
        value={city}
        onChange={(e) => setCity(e.target.value)}
        aria-label="city-name"
      />
      <button type="submit" disabled={loading}>
        {loading ? 'جارٍ البحث...' : 'بحث'}
      </button>
    </form>
  );
};

export default SearchBar;
