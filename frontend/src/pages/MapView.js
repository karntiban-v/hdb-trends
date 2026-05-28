// src/pages/MapView.js
import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, GeoJSON } from 'react-leaflet';
import axios from 'axios';
import 'leaflet/dist/leaflet.css';

const API = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const FLAT_TYPES = [
  { value: '',              label: 'All Flat Types' },
  { value: '1 ROOM',       label: '1 Room' },
  { value: '2 ROOM',       label: '2 Room' },
  { value: '3 ROOM',       label: '3 Room' },
  { value: '4 ROOM',       label: '4 Room' },
  { value: '5 ROOM',       label: '5 Room' },
  { value: 'EXECUTIVE',    label: 'Executive' },
];

// Green → Yellow → Red based on price relative to min/max in current dataset
function getColour(price, min, max) {
  if (!price || max === min) return '#aaaaaa';  // grey for towns with no data
  const ratio = (price - min) / (max - min);   // 0 = cheapest, 1 = most expensive

  if (ratio < 0.25) return '#1a9850';   // dark green   — cheapest tier
  if (ratio < 0.45) return '#91cf60';   // light green
  if (ratio < 0.60) return '#d9ef8b';   // yellow-green
  if (ratio < 0.75) return '#fee08b';   // yellow
  if (ratio < 0.88) return '#fc8d59';   // orange
  return '#d73027';                      // red           — most expensive tier
}

export default function MapView() {
  const [priceData, setPriceData] = useState({});
  const [geoData, setGeoData]     = useState(null);
  const [flatType, setFlatType]   = useState('');
  const [year, setYear]           = useState(2024);
  const [minPrice, setMinPrice]   = useState(0);
  const [maxPrice, setMaxPrice]   = useState(1);
  const [geoKey, setGeoKey]       = useState(0);  // forces GeoJSON re-render on filter change

  // Load GeoJSON once on mount
  useEffect(() => {
    fetch('/sg-towns.geojson')
      .then(r => r.json())
      .then(setGeoData);
  }, []);

  // Fetch price data whenever filters change
  useEffect(() => {
    axios.get(`${API}/api/map`, {
      params: {
        year,
        flat_type: flatType || undefined,
      }
    }).then(r => {
      const map = {};
      r.data.forEach(d => { map[d.town] = Number(d.avg_price); });
      setPriceData(map);

      // Compute min/max from this dataset for relative colouring
      const prices = r.data.map(d => Number(d.avg_price));
      if (prices.length > 0) {
        setMinPrice(Math.min(...prices));
        setMaxPrice(Math.max(...prices));
      }

      // Increment key so React remounts GeoJSON with fresh styles
      setGeoKey(k => k + 1);
    });
  }, [flatType, year]);

  const styleFeature = feature => {
    const town  = feature.properties.PLN_AREA_N;
    const price = priceData[town];
    return {
      fillColor:   getColour(price, minPrice, maxPrice),
      fillOpacity: price ? 0.75 : 0.2,
      color:       '#ffffff',
      weight:      1.5,
    };
  };

  const onEachFeature = (feature, layer) => {
    const town  = feature.properties.PLN_AREA_N;
    const price = priceData[town];
    layer.bindTooltip(
      `<b>${town}</b><br/>
       Avg price: ${price ? '$' + price.toLocaleString() : 'No data'}<br/>
       ${flatType || 'All flat types'} · ${year}`,
      { sticky: true }
    );
  };

  return (
    <div style={{ padding: '1rem' }}>
      <h1>Price Map by Town</h1>

      {/* Filter bar */}
      <div style={{
        display: 'flex', flexWrap: 'wrap', gap: '0.75rem',
        background: '#fff', padding: '1rem', borderRadius: '8px',
        boxShadow: '0 1px 4px rgba(0,0,0,0.08)', marginBottom: '1rem',
        alignItems: 'center',
      }}>
        <label style={{ fontWeight: '500', fontSize: '0.9rem' }}>
          Flat Type:
          <select
            value={flatType}
            onChange={e => setFlatType(e.target.value)}
            style={{ marginLeft: '0.5rem' }}
          >
            {FLAT_TYPES.map(ft => (
              <option key={ft.value} value={ft.value}>{ft.label}</option>
            ))}
          </select>
        </label>

        <label style={{ fontWeight: '500', fontSize: '0.9rem' }}>
          Year:
          <input
            type="number"
            value={year}
            min={2010} max={2024}
            onChange={e => setYear(Number(e.target.value))}
            style={{ marginLeft: '0.5rem', width: '80px' }}
          />
        </label>
      </div>

      {/* Colour legend */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '0.5rem',
        marginBottom: '0.75rem', fontSize: '0.82rem',
        color: '#555',
      }}>
        <span>Lower price</span>
        {['#1a9850','#91cf60','#d9ef8b','#fee08b','#fc8d59','#d73027'].map(c => (
          <span key={c} style={{
            display: 'inline-block', width: '28px', height: '14px',
            background: c, borderRadius: '2px',
          }} />
        ))}
        <span>Higher price</span>
        <span style={{
          marginLeft: '1rem', display: 'inline-flex',
          alignItems: 'center', gap: '0.3rem',
        }}>
          <span style={{
            display: 'inline-block', width: '28px', height: '14px',
            background: '#aaaaaa', borderRadius: '2px',
          }} />
          No data
        </span>
      </div>

      {/* Map */}
      <MapContainer
        center={[1.3521, 103.8198]}
        zoom={11}
        style={{ height: '600px', width: '100%', borderRadius: '8px' }}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {geoData && (
          <GeoJSON
            key={geoKey}
            data={geoData}
            style={styleFeature}
            onEachFeature={onEachFeature}
          />
        )}
      </MapContainer>
    </div>
  );
}