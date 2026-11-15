import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import rotaractLogo from '../../assets/rotaract3011.png';
import './LogoTransition.css';

export const LogoTransition = () => {
  const [visible, setVisible] = useState(false);
  const location = useLocation();

  useEffect(() => {
    // Trigger transition on route change
    setVisible(true);
    const timer = setTimeout(() => {
      setVisible(false);
    }, 550); // within 300-700ms specification

    return () => clearTimeout(timer);
  }, [location.pathname]);

  if (!visible) return null;

  return (
    <div className="logo-transition-container" aria-hidden="true">
      <div className="logo-transition-backdrop">
        <img
          src={rotaractLogo}
          alt="Rotaract District 3011"
          className="logo-transition-center-img"
        />
      </div>
    </div>
  );
};

export default LogoTransition;
