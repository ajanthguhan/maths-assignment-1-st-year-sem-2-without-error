'use client';

import { useEffect, useCallback } from 'react';

export default function EnergyRipple() {
  const handleClick = useCallback((e: MouseEvent) => {
    // Don't create ripples on interactive elements
    const target = e.target as HTMLElement;
    if (target.closest('button, input, textarea, select, a, [role="button"], .tabs-list, .toggle-group')) return;

    const x = e.clientX;
    const y = e.clientY;

    // Create 3 ripple rings with different colors
    for (let i = 0; i < 3; i++) {
      const ripple = document.createElement('div');
      const ringClass = i === 0 ? 'energy-ripple' : i === 1 ? 'energy-ripple energy-ripple-ring-2' : 'energy-ripple energy-ripple-ring-3';
      ripple.className = ringClass;
      ripple.style.left = `${x}px`;
      ripple.style.top = `${y}px`;
      ripple.style.transform = 'translate(-50%, -50%)';
      document.body.appendChild(ripple);

      setTimeout(() => ripple.remove(), i === 0 ? 800 : i === 1 ? 1100 : 1400);
    }
  }, []);

  useEffect(() => {
    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, [handleClick]);

  return null;
}
