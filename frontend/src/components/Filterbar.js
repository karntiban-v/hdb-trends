const TOWNS = ['','ANG MO KIO','BEDOK','BISHAN','BUKIT BATOK',
               'BUKIT MERAH','CHOA CHU KANG','CLEMENTI','GEYLANG',
               'HOUGANG','JURONG EAST','JURONG WEST','KALLANG/WHAMPOA',
               'MARINE PARADE','PASIR RIS','PUNGGOL','QUEENSTOWN',
               'SEMBAWANG','SENGKANG','SERANGOON','TAMPINES',
               'TOA PAYOH','WOODLANDS','YISHUN'];
 
const FLAT_TYPES = ['','1 ROOM','2 ROOM','3 ROOM',
                    '4 ROOM','5 ROOM','EXECUTIVE','MULTI-GENERATION'];
 
export default function FilterBar({ filters, onChange, onSearch }) {
  const set = (key, val) => onChange({ ...filters, [key]: val });
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem',
                  background: '#fff', padding: '1rem', borderRadius: '8px',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.08)', marginBottom: '1.5rem' }}>
      <select value={filters.town} onChange={e => set('town', e.target.value)}>
        {TOWNS.map(t => <option key={t} value={t}>{t || 'All Towns'}</option>)}
      </select>
      <select value={filters.flat_type} onChange={e => set('flat_type', e.target.value)}>
        {FLAT_TYPES.map(f => <option key={f} value={f}>{f || 'All Flat Types'}</option>)}
      </select>
      <input type='number' placeholder='From year'
             value={filters.year_from} style={{ width: '100px' }}
             onChange={e => set('year_from', e.target.value)} />
      <input type='number' placeholder='To year'
             value={filters.year_to} style={{ width: '100px' }}
             onChange={e => set('year_to', e.target.value)} />
      <button onClick={onSearch}
              style={{ padding: '0.4rem 1.2rem', background: '#1F5C99',
                       color: '#fff', border: 'none', borderRadius: '4px' }}>
        Apply Filters
      </button>
      <button onClick={() => onChange(
                { town: '', flat_type: '', year_from: 2010, year_to: 2024 })}
              style={{ padding: '0.4rem 0.8rem', background: '#eee',
                       border: '1px solid #ccc', borderRadius: '4px' }}>
        Clear
      </button>
    </div>
  );
}
