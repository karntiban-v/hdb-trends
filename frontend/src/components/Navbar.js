import { NavLink } from 'react-router-dom';
import { useState } from 'react';
 
const links = [
  { to: '/',           label: 'Home' },
  { to: '/trends',     label: 'Price Trends' },
  { to: '/comparison', label: 'Town Comparison' },
  { to: '/search',     label: 'Transaction Search' },
  { to: '/map',        label: 'Price Map' },
  { to: '/about',      label: 'About' },
];
 
export default function Navbar() {
  const [open, setOpen] = useState(false);  // mobile menu toggle
 
  const linkStyle = ({ isActive }) => ({
    color: isActive ? '#E6AC00' : '#fff',
    textDecoration: 'none',
    fontWeight: isActive ? 'bold' : 'normal',
    padding: '0.4rem 0.8rem',
    borderRadius: '4px',
    background: isActive ? 'rgba(230,172,0,0.15)' : 'transparent',
    display: 'block'
  });
 
  return (
    <nav style={{ background: '#1F5C99', padding: '0 1.5rem',
                  display: 'flex', alignItems: 'center',
                  justifyContent: 'space-between', position: 'sticky',
                  top: 0, zIndex: 1000, boxShadow: '0 2px 8px rgba(0,0,0,0.2)' }}>
 
      {/* Logo */}
      <NavLink to='/' style={{ color: '#fff', textDecoration: 'none',
                              fontWeight: 'bold', fontSize: '1.2rem',
                              padding: '0.8rem 0' }}>
        HDB Trends & Comparison Dashboard
      </NavLink>
 
      {/* Desktop links */}
      <div className='nav-links' style={{ display: 'flex', gap: '0.25rem' }}>
        {links.map(l => (
          <NavLink key={l.to} to={l.to} style={linkStyle}>{l.label}</NavLink>
        ))}
      </div>
 
      {/* Mobile hamburger */}
      <button className='hamburger' onClick={() => setOpen(!open)}
              style={{ display: 'none', background: 'none', border: 'none',
                       color: '#fff', fontSize: '1.5rem', cursor: 'pointer' }}>
        {open ? '✕' : '☰'}
      </button>
 
      {/* Mobile dropdown */}
      {open && (
        <div className='mobile-menu' style={{
          position: 'absolute', top: '100%', left: 0, right: 0,
          background: '#1A4A80', padding: '0.5rem',
          display: 'flex', flexDirection: 'column', gap: '0.25rem'
        }}>
          {links.map(l => (
            <NavLink key={l.to} to={l.to} style={linkStyle}
                     onClick={() => setOpen(false)}>{l.label}</NavLink>
          ))}
        </div>
      )}
    </nav>
  );
}
