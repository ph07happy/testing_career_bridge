import React from 'react';
import { Link } from 'react-router-dom';
import RotaryWheel from '../RotaryWheel/RotaryWheel';
import { ROTARACT_DISTRICT_URL } from '../../utils/constants';
import './Footer.css';

export const Footer = () => {
  return (
    <footer className="footer-root">
      <div className="container footer-container">
        {/* District Headline per specification */}
        <div className="footer-headline-section">
          <RotaryWheel size={36} className="footer-wheel" />
          <h3 className="footer-headline">start with rotaract &amp; good things happen</h3>
        </div>

        {/* Middle Links & District info */}
        <div className="footer-content-grid">
          <div className="footer-col footer-about-col">
            <h4 className="footer-title">Career Bridge</h4>
            <p className="footer-desc">
              An initiative by <strong>Rotaract District 3011</strong> created to build a meaningful bridge
              between employers and individuals seeking opportunities to learn, grow and develop their careers.
            </p>
          </div>

          <div className="footer-col">
            <h4 className="footer-title">Navigation</h4>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/jobs">Browse Opportunities</Link></li>
              <li><Link to="/about">About District 3011</Link></li>
              <li><Link to="/contact">Contact Support</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4 className="footer-title">District Portal</h4>
            <p className="footer-desc-sm">
              Explore service initiatives, leadership seminars, and fellowship programs across District 3011.
            </p>
            <a
              href={ROTARACT_DISTRICT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-rotaract-pill"
              title="Visit official District 3011 portal"
            >
              <span>rotaract3011.org</span>
              <span className="pill-arrow">↗</span>
            </a>
          </div>
        </div>

        {/* Bottom copyright & attribution */}
        <div className="footer-bottom">
          <p className="footer-copyright">
            &copy; Rotaract District 3011. All rights reserved.
          </p>
          <div className="footer-sub-links">
            <span className="footer-tagline">Youth Empowerment &bull; Fellowship &bull; Professional Service</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
