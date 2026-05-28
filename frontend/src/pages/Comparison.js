import { useState } from 'react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, CartesianGrid,
         Tooltip, Legend, ResponsiveContainer } from 'recharts';
 
const API    = process.env.REACT_APP_API_URL || 'http://localhost:8000';
const TOWNS  = ['ANG MO KIO','BEDOK','BISHAN','BUKIT BATOK',
                'BUKIT MERAH','BUKIT TIMAH','CENTRAL AREA',
                'CHOA CHU KANG','CLEMENTI','GEYLANG','HOUGANG',
                'JURONG EAST','JURONG WEST','KALLANG/WHAMPOA',
                'MARINE PARADE','PASIR RIS','PUNGGOL','QUEENSTOWN',
                'SEMBAWANG','SENGKANG','SERANGOON','TAMPINES',
                'TOA PAYOH','WOODLANDS','YISHUN'];
const COLOURS = ['#1F5C99','#E6AC00','#27AE60','#E74C3C','#8E44AD'];
 
// Merge data from multiple towns into one array for Recharts
function mergeData(apiResult) {
  const yearMap = {};
  Object.entries(apiResult).forEach(([town, rows]) => {
    rows.forEach(r => {
      if (!yearMap[r.year]) yearMap[r.year] = { year: r.year };
      yearMap[r.year][town] = r.median_price;
    });
  });
  return Object.values(yearMap).sort((a, b) => a.year - b.year);
}
 
export default function Comparison() {
  const [selectedTowns, setSelectedTowns] = useState(['BEDOK','TAMPINES']);
  const [chartData, setChartData]         = useState([]);
  const [flatType, setFlatType]           = useState('');
  const [loading, setLoading]             = useState(false);
 
  const fetchData = () => {
    setLoading(true);
    const params = new URLSearchParams();
    selectedTowns.forEach(t => params.append('towns', t));
    if (flatType) params.append('flat_type', flatType);
    axios.get(`${API}/api/comparison?${params}`)
         .then(r => { setChartData(mergeData(r.data)); setLoading(false); })
         .catch(() => setLoading(false));
  };
 
  const toggleTown = (town) => {
    setSelectedTowns(prev =>
      prev.includes(town)
        ? prev.filter(t => t !== town)
        : prev.length < 4 ? [...prev, town] : prev
    );
  };
 
  return (
    <div style={{ padding: '2rem' }}>
      <h1>Town Comparison</h1>
      <p>Select up to 4 towns to compare median resale prices.</p>
 
      {/* Town selector pills */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
        {TOWNS.map(t => (
          <button key={t}
            onClick={() => toggleTown(t)}
            style={{
              padding: '0.3rem 0.8rem',
              borderRadius: '20px',
              border: '2px solid #1F5C99',
              background: selectedTowns.includes(t) ? '#1F5C99' : '#fff',
              color:  selectedTowns.includes(t) ? '#fff' : '#1F5C99',
              cursor: 'pointer', fontSize: '0.8rem'
            }}>
            {t}
          </button>
        ))}
      </div>
 
      {/* Flat type filter */}
      <select value={flatType} onChange={e => setFlatType(e.target.value)}
              style={{ marginRight: '1rem' }}>
        <option value=''>All Flat Types</option>
        <option value='3 ROOM'>3 Room</option>
        <option value='4 ROOM'>4 Room</option>
        <option value='5 ROOM'>5 Room</option>
        <option value='EXECUTIVE'>Executive</option>
      </select>
      <button onClick={fetchData} disabled={loading}
              style={{ padding: '0.4rem 1.2rem', background: '#1F5C99',
                       color: '#fff', border: 'none', borderRadius: '4px',
                       cursor: 'pointer' }}>
        {loading ? 'Loading...' : 'Compare'}
      </button>
 
      {/* Chart */}
      {chartData.length > 0 && (
        <ResponsiveContainer width='100%' height={450} style={{ marginTop: '2rem' }}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray='3 3' />
            <XAxis dataKey='year' />
            <YAxis tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
            <Tooltip formatter={v => [`$${Number(v).toLocaleString()}`, '']} />
            <Legend />
            {selectedTowns.map((town, i) => (
              <Line key={town} type='monotone' dataKey={town}
                    stroke={COLOURS[i]} strokeWidth={2}
                    dot={{ r: 3 }} name={town} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
