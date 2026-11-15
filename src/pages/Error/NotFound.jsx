import React from 'react';
import { Link } from 'react-router-dom';
import RotaryWheel from '../../components/RotaryWheel/RotaryWheel';
import { Home, Compass } from 'lucide-react';

export const NotFound = () => {
  return (
    <div className="container" style={{ padding: '6rem 1.5rem', textAlign: 'center' }}>
      <div className="card" style={{ maxWidth: '540px', margin: '0 auto', padding: '3.5rem 2rem' }}>
        <RotaryWheel size={56} style={{ margin: '0 auto 1.5rem auto' }} />
        <h1 style={{ fontSize: '3rem', fontWeight: 700, color: 'var(--primary-dark-blue)', lineHeight: 1 }}>
          404
        </h1>
        <h2 style={{ fontSize: '1.35rem', color: 'var(--color-text-main)', margin: '1rem 0 0.5rem 0' }}>
          Page Not Found
        </h2>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '2rem' }}>
          The link you followed may have expired, or the page does not exist on Career Bridge.
        </p>

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <Link to="/" className="btn btn-primary">
            <Home size={16} />
            <span>Return to Home</span>
          </Link>
          <Link to="/jobs" className="btn btn-outline">
            <Compass size={16} />
            <span>Browse Jobs</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
