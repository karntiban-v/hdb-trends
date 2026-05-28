import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
 
const API = process.env.REACT_APP_API_URL || 'http://localhost:8000';
 
// Reusable stat card component
function StatCard({ label, value, colour }) {
  return (
    <div style={{
      background: '#fff', borderRadius: '8px', padding: '1.5rem',
      borderTop: `4px solid ${colour}`, boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
      textAlign: 'center', flex: '1 1 160px'
    }}>
      <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: colour }}>{value}</div>
      <div style={{ fontSize: '0.85rem', color: '#666', marginTop: '0.3rem' }}>{label}</div>
    </div>
  );
}
 
// Navigation tile component
function NavTile({ title, desc, path, colour, emoji }) {
  const navigate = useNavigate();
  return (
    <div onClick={() => navigate(path)} style={{
      background: '#fff', borderRadius: '8px', padding: '1.5rem',
      borderLeft: `4px solid ${colour}`, boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
      cursor: 'pointer', flex: '1 1 200px',
      transition: 'transform 0.15s', ':hover': { transform: 'translateY(-2px)' }
    }}>
      <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{emoji}</div>
      <div style={{ fontWeight: 'bold', color: colour, marginBottom: '0.3rem' }}>{title}</div>
      <div style={{ fontSize: '0.85rem', color: '#555' }}>{desc}</div>
    </div>
  );
}
 
export default function Home() {
  const [stats, setStats] = useState(null);
 
  useEffect(() => {
    axios.get(`${API}/api/stats`).then(r => setStats(r.data));
  }, []);
 
  const fmt = n => n ? Number(n).toLocaleString() : '...';
 
  return (
    <div style={{ padding: '2rem', maxWidth: '1100px', margin: '0 auto' }}>
      {/* Hero */}
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <h1 style={{ color: '#1F5C99', fontSize: '2.2rem', marginBottom: '0.5rem' }}>
          HDB Trends & Comparison Dashboard
        </h1>
        <p style={{ color: '#555', fontSize: '1.05rem' }}>
          Free, open analytics for Singapore HDB resale flat transactions.
          No login required.
        </p>
      </div>
 
      {/* Stat cards */}
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '2.5rem' }}>
        <StatCard label='Total Transactions'
                  value={fmt(stats?.total_transactions)} colour='#1F5C99' />
        <StatCard label='Overall Median Price'
                  value={stats ? `$${fmt(stats.overall_median_price)}` : '...'} colour='#27AE60' />
        <StatCard label='Overall Avg Price'
                  value={stats ? `$${fmt(stats.overall_avg_price)}` : '...'} colour='#E6AC00' />
        <StatCard label='HDB Towns Covered'
                  value={fmt(stats?.num_towns)} colour='#8E44AD' />
      </div>
 
      {/* Navigation tiles */}
      <h2 style={{ color: '#1A3A5C', marginBottom: '1rem' }}>Explore the Dashboard</h2>
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <NavTile title='Price Trends' emoji='📈'
                 desc='View resale price changes over time by town and flat type'
                 path='/trends' colour='#1F5C99' />
        <NavTile title='Town Comparison' emoji='🏘️'
                 desc='Compare median prices across multiple towns side by side'
                 path='/comparison' colour='#27AE60' />
        <NavTile title='Transaction Search' emoji='🔍'
                 desc='Search and filter all HDB resale transaction records freely'
                 path='/search' colour='#E6AC00' />
        <NavTile title='Price Map' emoji='🗺️'
                 desc='See resale price intensity across Singapore on an interactive map'
                 path='/map' colour='#E74C3C' />
      </div>
    </div>
  );
}
