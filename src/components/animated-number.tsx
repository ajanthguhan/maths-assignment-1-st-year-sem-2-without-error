'use client';

import { useState, useEffect, useRef } from 'react';

interface AnimatedNumberProps {
  value: number;
  decimals?: number;
  className?: string;
}

export default function AnimatedNumber({ value, decimals = 4, className = '' }: AnimatedNumberProps) {
  const [display, setDisplay] = useState(() => parseFloat(value.toFixed(decimals)).toString());
  const prevRef = useRef(value);
  const frameRef = useRef(0);

  useEffect(() => {
    const from = prevRef.current;
    const to = value;
    const duration = 800;
    const start = performance.now();

    if (from === to) {
      setDisplay(parseFloat(to.toFixed(decimals)).toString());
      return;
    }

    cancelAnimationFrame(frameRef.current);

    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = from + (to - from) * eased;
      setDisplay(parseFloat(current.toFixed(decimals)).toString());
      if (t < 1) {
        frameRef.current = requestAnimationFrame(tick);
      } else {
        prevRef.current = to;
      }
    };

    frameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameRef.current);
  }, [value, decimals]);

  return <span className={className}>{display}</span>;
}
