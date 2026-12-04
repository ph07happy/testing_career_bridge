import React from 'react';
import rotaryWheelImg from '../../assets/rotary_wheel.png';
import './RotaryWheel.css';

/**
 * Inline Rotary Wheel Branding Asset
 * Used as static District 3011 badge inside headers, footers, and cards.
 * Ambient scroll-linked rotation is handled by SideRotaryWheel.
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
        className="rotary-wheel-img"
        style={{ width: size, height: size }}
        loading="lazy"
      />
    </div>
  );
};

export default RotaryWheel;
