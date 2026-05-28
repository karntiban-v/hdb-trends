export default function Footer() {
  return (
    <footer style={{
      background: '#1A3A5C', color: '#aac', textAlign: 'center',
      padding: '1.2rem', fontSize: '0.85rem', marginTop: '3rem'
    }}>
      <p>HDB Trends & Comparison Dashboard &mdash; Data from{' '}
        <a href='https://data.gov.sg' target='_blank' rel='noreferrer'
           style={{ color: '#7bcfff' }}>data.gov.sg</a>
      </p>
      <p style={{ marginTop: '0.3rem', color: '#889' }}>
        For informational purposes only. Not financial advice.
      </p>
    </footer>
  );
}
