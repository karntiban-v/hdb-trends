// src/pages/Search.js
import { useState } from 'react';
import axios from 'axios';
import FilterBar from '../components/Filterbar.js';  // ← new import

const API = process.env.REACT_APP_API_URL || 'http://localhost:8000';

export default function Search() {
  const [results, setResults] = useState([]);
  const [filters, setFilters] = useState({   // ← aligned to FilterBar's expected shape
    town:      '',
    flat_type: '',
    year_from: 2020,
    year_to:   2024,
  });

  const handleSearch = () => {               // ← same logic, now passed to onSearch
    axios.get(`${API}/api/search`, {
      params: {
        town:      filters.town      || undefined,
        flat_type: filters.flat_type || undefined,
        year_from: filters.year_from,
        year_to:   filters.year_to,
      }
    }).then(r => setResults(r.data));
  };

  return (
    <div style={{ padding: '2rem' }}>
      <h1>Transaction Search</h1>

      {/* ← replaces the inline <input> + <button> */}
      <FilterBar
        filters={filters}
        onChange={setFilters}
        onSearch={handleSearch}
      />

      <table>
        <thead>
          <tr>
            <th>Month</th><th>Town</th><th>Type</th>
            <th>Storey</th><th>Area (sqm)</th><th>Price</th>
          </tr>
        </thead>
        <tbody>
          {results.map((r, i) => (
            <tr key={i}>
              <td>{r.month}</td>
              <td>{r.town}</td>
              <td>{r.flat_type}</td>
              <td>{r.storey_range}</td>
              <td>{r.floor_area_sqm}</td>
              <td>${Number(r.resale_price).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}