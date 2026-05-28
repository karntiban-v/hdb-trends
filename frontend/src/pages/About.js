export default function About() {
  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      <h1>About HDB Trends & Comparison Dashboard</h1>
      <p style={{ marginBottom: '1rem' }}>
        HDB Trends & Comparison Dashboard is a free, open-access dashboard providing analytics
        on Singapore HDB resale flat transactions. No login or registration
        is required.
      </p>
 
      <h2>Data Source</h2>
      <p style={{ marginBottom: '1rem' }}>
        All transaction data is sourced from the Singapore government's
        open data portal at{' '}
        <a href='https://data.gov.sg' target='_blank' rel='noreferrer'>
          data.gov.sg
        </a>.
        The dataset covers HDB resale flat transactions from 1990 to present,
        updated monthly by HDB.
      </p>
 
      <h2>Update Frequency</h2>
      <p style={{ marginBottom: '1rem' }}>
        The dashboard is refreshed monthly to include the latest
        transactions published by HDB.
      </p>
 
      <h2>Disclaimer</h2>
      <p>
        This dashboard is for informational purposes only.
        It does not constitute financial or property advice.
        Always consult a licensed property agent or financial adviser
        before making property decisions.
      </p>
    </div>
  );
}
