import React, { useEffect, useRef } from 'react';
import rotaryWheelImg from '../../assets/rotary_wheel.png';
import './SideRotaryWheel.css';

/**
 * Ambient Left-Side Rotary Wheel
 * Matches rotaract3011.org behavior mirrored to the left edge (~60% visible):
 * - Idle rotation: 3 deg/s clockwise (120s per 360 deg)
 * - Scroll-linked rotation: +0.075 deg/px on scroll down, -0.075 deg/px on scroll up
 * - Frame-rate-independent exponential smoothing (decay = 14 / s)
 * - Smoothstep scale (1.0 -> 0.8) and horizontal tuck (-42px) over 0..1000px scroll
 * - Hidden below 768px and respects prefers-reduced-motion
 */
export const SideRotaryWheel = () => {
  const wheelRef = useRef(null);
  const targetScrollRef = useRef(0);
  const lerpedScrollRef = useRef(0);
  const idleAngleRef = useRef(0);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const getScrollY = () =>
      window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;

    targetScrollRef.current = getScrollY();
    lerpedScrollRef.current = targetScrollRef.current;

    if (prefersReducedMotion) {
      if (wheelRef.current) {
        wheelRef.current.style.transform = 'translate3d(-40%, -50%, 0) scale(1) rotate(0deg)';
      }
      return undefined;
    }

    const handleScroll = () => {
      targetScrollRef.current = getScrollY();
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    let rafId = null;
    let lastTime = performance.now();

    const tick = (now) => {
      if (window.innerWidth >= 768 && wheelRef.current) {
        const dt = Math.min((now - lastTime) / 1000, 0.1);
        lastTime = now;

        const lerpFactor = 1 - Math.exp(-14 * dt);
        lerpedScrollRef.current += (targetScrollRef.current - lerpedScrollRef.current) * lerpFactor;
        idleAngleRef.current += dt * 3;

        const scrollVal = lerpedScrollRef.current;
        const w = Math.min(1, Math.max(0, scrollVal / 1000));
        const smooth = w * w * (3 - 2 * w);
        const scale = 1 - smooth * 0.2;
        const shiftX = -smooth * 42;
        const angle = idleAngleRef.current + scrollVal * 0.075;

        wheelRef.current.style.transform = `translate3d(calc(-40% + ${shiftX}px), -50%, 0) scale(${scale}) rotate(${angle}deg)`;
      } else {
        lastTime = now;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <div
      ref={wheelRef}
      className="wide-only side-rotary-wheel"
      aria-hidden="true"
    >
      <img
        src={rotaryWheelImg}
        alt=""
        className="side-rotary-wheel-img"
        loading="eager"
        decoding="async"
      />
    </div>
  );
};

export default SideRotaryWheel;
