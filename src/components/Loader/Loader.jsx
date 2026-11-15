import React from 'react';
import RotaryWheel from '../RotaryWheel/RotaryWheel';
import './Loader.css';

export const Loader = ({ message = 'Loading...', fullScreen = false, size = 48 }) => {
  const content = (
    <div className="loader-box" role="status" aria-live="polite">
      <RotaryWheel size={size} className="loader-wheel" />
      {message && <p className="loader-text">{message}</p>}
    </div>
  );

  if (fullScreen) {
    return <div className="loader-fullscreen-backdrop">{content}</div>;
  }

  return <div className="loader-inline-wrapper">{content}</div>;
};

export default Loader;
