// src/pages/Trends.js
import { useState } from 'react';
import axios from 'axios';
import {
  LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import FilterBar from '../components/Filterbar.js';  // ← new import

const API = process.env.REACT_APP_API_URL || 'http://localhost:8000';

export default function Trends() {
  const [data, setData] = useState([]);
  const [filters, setFilters] = useState({   // ← replaces separate town/flatType states
    town: '',
    flat_type: '',
    year_from: 2017,
    year_to: 2024,
  });

  const fetchData = () => {                  // ← replaces useEffect
    axios.get(`${API}/api/trends`, {
      params: {
        town:      filters.town      || undefined,
        flat_type: filters.flat_type || undefined,
        year_from: filters.year_from,
        year_to:   filters.year_to,
      }
    }).then(r => setData(r.data));
  };

  return (
    <div style={{ padding: '2rem' }}>
      <h1>HDB Resale Price Trends</h1>

      {/* ← replaces the inline <select> controls */}
      <FilterBar
        filters={filters}
        onChange={setFilters}
        onSearch={fetchData}
      />

      {data.length > 0 && (
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="year" />
            <YAxis tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
            <Tooltip formatter={v => `$${Number(v).toLocaleString()}`} />
            <Legend />
            <Line
              type="monotone" dataKey="median_price"
              stroke="#1F5C99" name="Median Price" strokeWidth={2}
            />
            <Line
              type="monotone" dataKey="avg_price"
              stroke="#E6AC00" name="Average Price"
              strokeWidth={2} strokeDasharray="5 5"
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}