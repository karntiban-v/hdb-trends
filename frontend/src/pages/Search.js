// src/pages/Search.js
import { useState, useEffect } from 'react';
import axios from 'axios';
import FilterBar from '../components/Filterbar.js';  // ← new import

const API = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const TOWNS = [
  '', 'ANG MO KIO', 'BEDOK', 'BISHAN', 'BUKIT BATOK',
  'BUKIT MERAH', 'BUKIT TIMAH', 'CENTRAL AREA',
  'CHOA CHU KANG', 'CLEMENTI', 'GEYLANG', 'HOUGANG',
  'JURONG EAST', 'JURONG WEST', 'KALLANG/WHAMPOA',
  'MARINE PARADE', 'PASIR RIS', 'PUNGGOL', 'QUEENSTOWN',
  'SEMBAWANG', 'SENGKANG', 'SERANGOON', 'TAMPINES',
  'TOA PAYOH', 'WOODLANDS', 'YISHUN'
];

const FLAT_TYPES = [
  '', '1 ROOM', '2 ROOM', '3 ROOM',
  '4 ROOM', '5 ROOM', 'EXECUTIVE', 'MULTI-GENERATION'
];

const YEARS = Array.from({ length: 35 }, (_, i) => 2024 - i); // 2024 down to 1990

export default function Search() {
  const [filters, setFilters] = useState({
    town: '',
    flat_type: '',
    block: '',
    year_from: 2020,
    year_to: 2024,
  });

  // Cascading block state
  const [blocks, setBlocks]           = useState([]);
  const [blocksLoading, setBlocksLoading] = useState(false);

  // Results state
  const [results, setResults]         = useState([]);
  const [total, setTotal]             = useState(0);
  const [totalPages, setTotalPages]   = useState(0);
  const [page, setPage]               = useState(1);
  const [loading, setLoading]         = useState(false);
  const [searched, setSearched]       = useState(false);

  // When town changes, fetch its blocks and clear the block selection
  useEffect(() => {
    setFilters(f => ({ ...f, block: '' }));
    setBlocks([]);

    if (!filters.town) return;

    setBlocksLoading(true);
    axios
      .get(`${API}/api/search/blocks`, { params: { town: filters.town } })
      .then(r => setBlocks(r.data))
      .catch(() => setBlocks([]))
      .finally(() => setBlocksLoading(false));
  }, [filters.town]);

  const handleSearch = (newPage = 1) => {
    setLoading(true);
    setSearched(true);
    setPage(newPage);

    axios
      .get(`${API}/api/search`, {
        params: {
          town:      filters.town      || undefined,
          flat_type: filters.flat_type || undefined,
          block:     filters.block     || undefined,
          year_from: filters.year_from,
          year_to:   filters.year_to,
          page:      newPage,
          page_size: 20,
        }
      })
      .then(r => {
        setResults(r.data.results);
        setTotal(r.data.total);
        setTotalPages(r.data.total_pages);
      })
      .catch(() => {
        setResults([]);
        setTotal(0);
        setTotalPages(0);
      })
      .finally(() => setLoading(false));
  };

  const handleClear = () => {
    setFilters({ town: '', flat_type: '', block: '', year_from: 2020, year_to: 2024 });
    setBlocks([]);
    setResults([]);
    setTotal(0);
    setTotalPages(0);
    setPage(1);
    setSearched(false);
  };

  const set = (key, val) => setFilters(f => ({ ...f, [key]: val }));

  const fmtPrice  = n => `$${Number(n).toLocaleString()}`;
  const fmtMonth  = s => s ? s.slice(0, 7) : '—';   // "2023-04-01" → "2023-04"
  const fmtArea   = n => n ? `${n} sqm` : '—';

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <h1>Transaction Search</h1>
      <p style={{ color: '#555', marginBottom: '1.5rem' }}>
        Search all HDB resale transaction records. No login required.
      </p>

      {/* ── Filter Bar ── */}
      <div style={{
        background: '#fff', padding: '1.25rem', borderRadius: '8px',
        boxShadow: '0 1px 4px rgba(0,0,0,0.08)', marginBottom: '1.5rem',
        display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'flex-end'
      }}>

        {/* Town */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <label style={labelStyle}>Town</label>
          <select
            value={filters.town}
            onChange={e => set('town', e.target.value)}
            style={selectStyle}
          >
            {TOWNS.map(t => (
              <option key={t} value={t}>{t || 'All Towns'}</option>
            ))}
          </select>
        </div>

        {/* Block — only shown when a town is selected */}
        {filters.town && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <label style={labelStyle}>
              Block{blocksLoading ? ' (loading…)' : ` (${blocks.length} available)`}
            </label>
            <select
              value={filters.block}
              onChange={e => set('block', e.target.value)}
              disabled={blocksLoading || blocks.length === 0}
              style={{ ...selectStyle, minWidth: '120px' }}
            >
              <option value=''>All Blocks</option>
              {blocks.map(b => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>
        )}

        {/* Flat Type */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <label style={labelStyle}>Flat Type</label>
          <select
            value={filters.flat_type}
            onChange={e => set('flat_type', e.target.value)}
            style={selectStyle}
          >
            {FLAT_TYPES.map(f => (
              <option key={f} value={f}>{f || 'All Flat Types'}</option>
            ))}
          </select>
        </div>

        {/* Year From */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <label style={labelStyle}>From Year</label>
          <select
            value={filters.year_from}
            onChange={e => set('year_from', Number(e.target.value))}
            style={{ ...selectStyle, width: '100px' }}
          >
            {YEARS.map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>

        {/* Year To */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <label style={labelStyle}>To Year</label>
          <select
            value={filters.year_to}
            onChange={e => set('year_to', Number(e.target.value))}
            style={{ ...selectStyle, width: '100px' }}
          >
            {YEARS.map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>

        {/* Action buttons */}
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-end' }}>
          <button
            onClick={() => handleSearch(1)}
            disabled={loading}
            style={btnPrimary}
          >
            {loading ? 'Searching…' : 'Search'}
          </button>
          <button onClick={handleClear} style={btnSecondary}>
            Clear
          </button>
        </div>
      </div>

      {/* ── Results ── */}
      {searched && !loading && (
        <p style={{ marginBottom: '0.75rem', color: '#555', fontSize: '0.9rem' }}>
          {total > 0
            ? `${total.toLocaleString()} records found — page ${page} of ${totalPages}`
            : 'No records found for the selected filters.'}
        </p>
      )}

      {results.length > 0 && (
        <>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr>
                  {['Month', 'Town', 'Block', 'Street', 'Flat Type', 'Storey', 'Area', 'Price'].map(h => (
                    <th key={h} style={thStyle}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {results.map((r, i) => (
                  <tr key={i} style={{ background: i % 2 === 0 ? '#fff' : '#f4f8fd' }}>
                    <td style={tdStyle}>{fmtMonth(r.month)}</td>
                    <td style={tdStyle}>{r.town}</td>
                    <td style={tdStyle}>{r.block || '—'}</td>
                    <td style={tdStyle}>{r.street_name || '—'}</td>
                    <td style={tdStyle}>{r.flat_type}</td>
                    <td style={tdStyle}>{r.storey_range || '—'}</td>
                    <td style={tdStyle}>{fmtArea(r.floor_area_sqm)}</td>
                    <td style={{ ...tdStyle, fontWeight: 'bold', color: '#1F5C99' }}>
                      {fmtPrice(r.resale_price)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
            <button
              onClick={() => handleSearch(page - 1)}
              disabled={page <= 1 || loading}
              style={btnSecondary}
            >
              ← Previous
            </button>

            {/* Page number pills — show up to 7 around current page */}
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter(p => p === 1 || p === totalPages || Math.abs(p - page) <= 2)
              .reduce((acc, p, idx, arr) => {
                if (idx > 0 && arr[idx - 1] !== p - 1) acc.push('...');
                acc.push(p);
                return acc;
              }, [])
              .map((p, i) =>
                p === '...'
                  ? <span key={`ellipsis-${i}`} style={{ padding: '0.4rem 0.25rem', color: '#888' }}>…</span>
                  : <button
                      key={p}
                      onClick={() => handleSearch(p)}
                      disabled={loading}
                      style={{
                        ...btnSecondary,
                        background: p === page ? '#1F5C99' : '#eee',
                        color:      p === page ? '#fff'    : '#333',
                        border:     p === page ? 'none'    : '1px solid #ccc',
                        minWidth:   '36px'
                      }}
                    >
                      {p}
                    </button>
              )
            }

            <button
              onClick={() => handleSearch(page + 1)}
              disabled={page >= totalPages || loading}
              style={btnSecondary}
            >
              Next →
            </button>
          </div>
        </>
      )}

      {loading && (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#888' }}>
          Loading results…
        </div>
      )}
    </div>
  );
}

// ── Styles ──
const labelStyle = {
  fontSize: '0.78rem', fontWeight: '600',
  color: '#444', textTransform: 'uppercase', letterSpacing: '0.04em'
};

const selectStyle = {
  padding: '0.4rem 0.6rem',
  border: '1px solid #ccd6e0',
  borderRadius: '4px',
  fontSize: '0.9rem',
  outline: 'none',
  background: '#fff',
  minWidth: '150px',
};

const btnPrimary = {
  padding: '0.45rem 1.4rem',
  background: '#1F5C99', color: '#fff',
  border: 'none', borderRadius: '4px',
  fontSize: '0.9rem', cursor: 'pointer',
};

const btnSecondary = {
  padding: '0.4rem 0.9rem',
  background: '#eee', color: '#333',
  border: '1px solid #ccc', borderRadius: '4px',
  fontSize: '0.9rem', cursor: 'pointer',
};

const thStyle = {
  background: '#1F5C99', color: '#fff',
  padding: '0.6rem 0.8rem', textAlign: 'left',
  fontWeight: '600', fontSize: '0.85rem',
  whiteSpace: 'nowrap',
};

const tdStyle = {
  padding: '0.5rem 0.8rem',
  borderBottom: '1px solid #e0e8f0',
  whiteSpace: 'nowrap',
};
