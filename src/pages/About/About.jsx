import React, { useState, useEffect } from 'react';
import RotaryWheel from '../../components/RotaryWheel/RotaryWheel';
import rotaractLogo from '../../assets/rotaract3011.png';
import { ROTARACT_DISTRICT_URL } from '../../utils/constants';
import { ShieldCheck, HeartHandshake, Award, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';
import './About.css';

export const About = () => {
  const [curtainActive, setCurtainActive] = useState(true);

  useEffect(() => {
    // Automatically trigger curtain reveal on page mount
    const timer = setTimeout(() => {
      setCurtainActive(false);
    }, 1100);
    return () => clearTimeout(timer);
  }, []);

  const replayCurtain = () => {
    setCurtainActive(true);
    setTimeout(() => {
      setCurtainActive(false);
    }, 1100);
  };

  return (
    <div className="about-page-root">
      {/* Hero Header */}
      <section className="about-hero-section">
        <div className="container about-hero-container">
          <RotaryWheel size={56} className="about-hero-wheel" />
          <span className="about-hero-tag">Rotaract District 3011</span>
          <h1 className="about-hero-title">About Career Bridge</h1>
          <p className="about-hero-subtitle">
            Empowering youth through ethical vocational service, transparent employment pathways, and professional excellence.
          </p>
        </div>
      </section>

      {/* Main Narrative with Vertical Curtain Animation (Section 42) */}
      <section className="about-curtain-container-section">
        <div className="container">
          <div className="curtain-container card about-card-curtain">
            {/* Staggered Vertical Curtain Overlay */}
            <div className="curtain-overlay-grid" aria-hidden="true">
              <div className={`curtain-bar ${curtainActive ? 'active' : ''}`} />
              <div className={`curtain-bar ${curtainActive ? 'active' : ''}`} />
              <div className={`curtain-bar ${curtainActive ? 'active' : ''}`} />
              <div className={`curtain-bar ${curtainActive ? 'active' : ''}`} />
              <div className={`curtain-bar ${curtainActive ? 'active' : ''}`} />
            </div>

            <div className="about-core-body">
              <div className="about-logo-heading">
                <img src={rotaractLogo} alt="Rotaract District 3011" className="about-rotaract-logo" />
                <div>
                  <span className="about-badge">District Initiative</span>
                  <h2 className="section-title">Our Vision &amp; Purpose</h2>
                </div>
              </div>

              {/* Exact official prompt description per Section 8 */}
              <div className="official-about-statement">
                <p>
                  <strong>Career Bridge</strong> is an initiative by <strong>Rotaract District 3011</strong> created
                  to build a meaningful bridge between employers and individuals seeking opportunities to learn, grow
                  and develop their careers. The platform brings employers and aspiring professionals together through
                  accessible opportunities, structured applications and a simple digital experience.
                </p>
              </div>

              <div className="about-replay-trigger">
                <button onClick={replayCurtain} className="btn btn-outline btn-sm">
                  <Sparkles size={14} />
                  <span>Replay Curtain Reveal</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pillars Section */}
      <section className="about-pillars-section">
        <div className="container">
          <div className="text-center" style={{ marginBottom: '2.5rem' }}>
            <h2 className="section-title">The Foundation of Career Bridge</h2>
            <p className="section-subtitle" style={{ margin: '0 auto' }}>
              Built upon Rotary's timeless vocational ethics and youth empowerment commitment.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-6">
            <div className="card pillar-card">
              <div className="pillar-icon">
                <HeartHandshake size={32} />
              </div>
              <h3 className="pillar-title">Youth Vocational Empowerment</h3>
              <p className="pillar-desc">
                Providing university students, fresh graduates, and aspiring professionals with real-world industry
                exposure through structured internships, traineeships, and entry-level positions.
              </p>
            </div>

            <div className="card pillar-card">
              <div className="pillar-icon">
                <ShieldCheck size={32} />
              </div>
              <h3 className="pillar-title">Vetted Employer Network</h3>
              <p className="pillar-desc">
                Partnering exclusively with reputable corporations, startups, non-profits, and Rotary-affiliated enterprises
                committed to fair stipends, workplace dignity, and mentorship.
              </p>
            </div>

            <div className="card pillar-card">
              <div className="pillar-icon">
                <Award size={32} />
              </div>
              <h3 className="pillar-title">The Four-Way Test</h3>
              <p className="pillar-desc">
                Guiding every transaction by: Is it the TRUTH? Is it FAIR to all concerned? Will it build GOODWILL and
                BETTER FRIENDSHIPS? Will it be BENEFICIAL to all concerned?
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Rotary District 3011 Deep Dive */}
      <section className="about-district-section">
        <div className="container">
          <div className="district-info-box card">
            <div className="district-info-content">
              <span className="district-pretitle">Global Service &bull; Local Impact</span>
              <h3 className="district-title">Rotaract District 3011</h3>
              <p className="district-text">
                Comprising Delhi, parts of Haryana and Uttar Pradesh, Rotaract District 3011 is one of the most vibrant
                youth service districts in the Rotary International world. With dozens of institutional and community-based
                clubs, our members pioneer healthcare campaigns, literacy drives, environmental sustainability, and professional development.
              </p>

              <div className="district-features-list">
                <div className="district-feature-item">
                  <CheckCircle2 size={18} className="feature-check" />
                  <span>Free, non-profit community platform for youth career readiness</span>
                </div>
                <div className="district-feature-item">
                  <CheckCircle2 size={18} className="feature-check" />
                  <span>Strict data privacy and candidate resume security</span>
                </div>
                <div className="district-feature-item">
                  <CheckCircle2 size={18} className="feature-check" />
                  <span>Real-time sync to verified district spreadsheets</span>
                </div>
              </div>

              <div className="district-cta-row">
                <a
                  href={ROTARACT_DISTRICT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  <span>Visit rotaract3011.org</span>
                  <ArrowRight size={16} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
