import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import RotaryWheel from '../RotaryWheel/RotaryWheel';
import rotaractLogo from '../../assets/rotaract3011.png';
import { ROTARACT_DISTRICT_URL } from '../../utils/constants';
import { Menu, X, User, LogOut, Briefcase, PlusCircle, LayoutDashboard, Clock } from 'lucide-react';
import './Navbar.css';

const formatSessionTimer = (totalSeconds) => {
  if (totalSeconds === null || totalSeconds === undefined) return null;
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

export const Navbar = () => {
  const { isAuthenticated, isEmployer, isApplicant, logout, openAuthPopup, sessionRemainingSeconds } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const formattedTimer = formatSessionTimer(sessionRemainingSeconds);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
      setMobileMenuOpen(false);
    } catch (e) {
      console.error('Logout error:', e);
    }
  };

  const closeMobile = () => setMobileMenuOpen(false);

  return (
    <header className="navbar-header">
      <div className={`container navbar-container ${isAuthenticated ? 'navbar-authenticated' : ''}`}>
        {/* Brand & Logos */}
        <Link to="/" className="navbar-brand" onClick={closeMobile}>
          <RotaryWheel size={40} className="nav-rotary-wheel" />
          <img src={rotaractLogo} alt="Rotaract District 3011" className="navbar-logo-img" />
          <div className="navbar-brand-text">
            <span className="brand-name">Career Bridge</span>
            <span className="brand-district">Rotaract District 3011</span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="nav-desktop-links" aria-label="Main Navigation">
          <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
            Home
          </NavLink>
          <NavLink to="/jobs" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Jobs &amp; Opportunities
          </NavLink>
          <NavLink to="/about" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            About
          </NavLink>
          <NavLink to="/contact" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Contact Us
          </NavLink>
          <a
            href={ROTARACT_DISTRICT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="nav-link nav-external-pill"
            title="Visit Rotaract District 3011 official site"
          >
            rotaract3011.org ↗
          </a>
        </nav>

        {/* Desktop Auth Controls */}
        <div className="nav-desktop-auth">
          {isAuthenticated ? (
            <div className="nav-user-actions">
              {formattedTimer && (
                <div
                  className="nav-session-timer"
                  title="Your login session ends automatically after 24 hours"
                  aria-label={`Session time remaining ${formattedTimer}`}
                >
                  <Clock size={14} />
                  <span>{formattedTimer}</span>
                </div>
              )}
              {isEmployer && (
                <>
                  <Link to="/employer/dashboard" className="btn btn-outline btn-sm">
                    <LayoutDashboard size={16} />
                    <span>Dashboard</span>
                  </Link>
                  <Link to="/employer/post-job" className="btn btn-primary btn-sm">
                    <PlusCircle size={16} />
                    <span>Post Job</span>
                  </Link>
                </>
              )}
              {isApplicant && (
                <>
                  <Link to="/applicant/dashboard" className="btn btn-outline btn-sm">
                    <Briefcase size={16} />
                    <span>Dashboard</span>
                  </Link>
                  <Link to="/applicant/profile" className="btn btn-outline btn-sm">
                    <User size={16} />
                    <span>Profile</span>
                  </Link>
                </>
              )}
              <button onClick={handleLogout} className="btn btn-ghost btn-sm" title="Log Out">
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <div className="nav-guest-actions">
              <button onClick={openAuthPopup} className="btn btn-outline btn-sm">
                Sign In
              </button>
              <button onClick={openAuthPopup} className="btn btn-primary btn-sm">
                Register
              </button>
            </div>
          )}
        </div>

        {/* Mobile Menu Toggle Button */}
        <button
          className="nav-mobile-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? 'Close Menu' : 'Open Menu'}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="nav-mobile-drawer animate-fade-in">
          <NavLink to="/" className="mobile-nav-link" onClick={closeMobile} end>
            Home
          </NavLink>
          <NavLink to="/jobs" className="mobile-nav-link" onClick={closeMobile}>
            Jobs &amp; Opportunities
          </NavLink>
          <NavLink to="/about" className="mobile-nav-link" onClick={closeMobile}>
            About
          </NavLink>
          <NavLink to="/contact" className="mobile-nav-link" onClick={closeMobile}>
            Contact Us
          </NavLink>
          <a
            href={ROTARACT_DISTRICT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mobile-nav-link mobile-external-link"
          >
            rotaract3011.org ↗
          </a>

          <div className="mobile-auth-actions">
            {isAuthenticated ? (
              <>
                {formattedTimer && (
                  <div className="mobile-session-timer">
                    <Clock size={15} />
                    <span>Session expires in: <strong>{formattedTimer}</strong></span>
                  </div>
                )}
                {isEmployer ? (
                  <>
                    <Link to="/employer/dashboard" className="btn btn-outline w-full" onClick={closeMobile}>
                      Dashboard
                    </Link>
                    <Link to="/employer/post-job" className="btn btn-primary w-full" onClick={closeMobile}>
                      Post Job
                    </Link>
                  </>
                ) : (
                  <>
                    <Link to="/applicant/dashboard" className="btn btn-outline w-full" onClick={closeMobile}>
                      Dashboard
                    </Link>
                    <Link to="/applicant/profile" className="btn btn-outline w-full" onClick={closeMobile}>
                      My Profile
                    </Link>
                  </>
                )}
                <button onClick={handleLogout} className="btn btn-danger w-full">
                  Logout
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => {
                    closeMobile();
                    openAuthPopup();
                  }}
                  className="btn btn-outline w-full"
                >
                  Sign In
                </button>
                <button
                  onClick={() => {
                    closeMobile();
                    openAuthPopup();
                  }}
                  className="btn btn-primary w-full"
                >
                  Register
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
