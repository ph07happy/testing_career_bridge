import React from 'react';
import rotaryWheelImg from '../../assets/rotary_wheel.png';
import './RotaryWheel.css';

/**
 * Rotary Wheel Branding Component
 * Requirements:
 * - 24 seconds per complete 360° rotation (rotaryWheelSpin 24s linear infinite)
 * - transform-origin: center center
 * - Subtle, slow Rotary branding (NOT a fast loading spinner)
 * - Respects prefers-reduced-motion
 */
export const RotaryWheel = ({ size = 48, className = '', alt = 'Rotary Wheel' }) => {
  return (
    <div
      className={`rotary-wheel-wrapper ${className}`}
      style={{ width: size, height: size }}
      title="Rotary International — Rotary District 3011"
    >
      <img
        src={rotaryWheelImg}
        alt={alt}
        className="rotary-wheel-img rotary-wheel-spin"
        style={{ width: size, height: size }}
        loading="lazy"
      />
    </div>
  );
};

export default RotaryWheel;
