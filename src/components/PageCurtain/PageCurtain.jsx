import React, { useState, useEffect } from 'react';
import './PageCurtain.css';

/**
 * Full-Webpage Vertical Strips Curtain Reveal
 * Mirrors rotaract3011.org's 5-strip full-viewport curtain animation
 * styled with the Career Bridge District 3011 brand palette.
 */
export const PageCurtain = () => {
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const [visible, setVisible] = useState(!prefersReducedMotion);
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion) return undefined;

    let animTimer;
    let hideTimer;

    const runCurtain = () => {
      clearTimeout(animTimer);
      clearTimeout(hideTimer);
      setAnimate(false);
      setVisible(true);

      animTimer = setTimeout(() => setAnimate(true), 150);
      hideTimer = setTimeout(() => setVisible(false), 2200);
    };

    runCurtain();

    const handleReplay = () => runCurtain();
    window.addEventListener('cb-replay-curtain', handleReplay);

    return () => {
      clearTimeout(animTimer);
      clearTimeout(hideTimer);
      window.removeEventListener('cb-replay-curtain', handleReplay);
    };
  }, [prefersReducedMotion]);

  if (!visible) return null;

  return (
    <div
      className={`page-curtain-container ${animate ? 'animate' : ''}`}
      aria-hidden="true"
    >
      <div className="page-curtain-strip" />
      <div className="page-curtain-strip" />
      <div className="page-curtain-strip" />
      <div className="page-curtain-strip" />
      <div className="page-curtain-strip" />
    </div>
  );
};

export default PageCurtain;
