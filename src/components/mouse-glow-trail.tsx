'use client';

import { useEffect, useRef, useCallback } from 'react';

const TRAIL_COUNT = 12;
const TRAIL_COLORS = ['#00f0ff', '#ff00e5', '#00ff88'];

export default function MouseGlowTrail() {
  const trailRef = useRef<HTMLDivElement[]>([]);
  const mouseRef = useRef({ x: -100, y: -100 });
  const rafRef = useRef<number>(0);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    mouseRef.current = { x: e.clientX, y: e.clientY };
  }, []);

  useEffect(() => {
    // Create trail DOM elements
    for (let i = 0; i < TRAIL_COUNT; i++) {
      const dot = document.createElement('div');
      dot.className = 'mouse-trail-dot';
      dot.style.width = `${Math.max(4, 20 - i * 1.5)}px`;
      dot.style.height = `${Math.max(4, 20 - i * 1.5)}px`;
      dot.style.backgroundColor = TRAIL_COLORS[i % TRAIL_COLORS.length];
      dot.style.opacity = `${Math.max(0.05, 0.6 - i * 0.045)}`;
      dot.style.boxShadow = `0 0 ${Math.max(4, 12 - i)}px ${TRAIL_COLORS[i % TRAIL_COLORS.length]}`;
      document.body.appendChild(dot);
      trailRef.current[i] = dot;
    }

    window.addEventListener('mousemove', handleMouseMove);

    // Animation loop with position history
    const history: { x: number; y: number }[] = Array.from({ length: TRAIL_COUNT + 1 }, () => ({ x: -100, y: -100 }));

    const animate = () => {
      // Shift history
      for (let i = TRAIL_COUNT; i > 0; i--) {
        history[i] = { ...history[i - 1] };
      }
      history[0] = { ...mouseRef.current };

      // Update trail positions with lerp for smoothness
      for (let i = 0; i < TRAIL_COUNT; i++) {
        const dot = trailRef.current[i];
        if (!dot) continue;
        const target = history[i + 1];
        const currentX = parseFloat(dot.style.left || '-100');
        const currentY = parseFloat(dot.style.top || '-100');
        const lerpedX = currentX + (target.x - currentX) * 0.35;
        const lerpedY = currentY + (target.y - currentY) * 0.35;
        const size = parseFloat(dot.style.width || '20');
        dot.style.left = `${lerpedX - size / 2}px`;
        dot.style.top = `${lerpedY - size / 2}px`;
      }

      rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(rafRef.current);
      trailRef.current.forEach((dot) => dot?.remove());
    };
  }, [handleMouseMove]);

  return null;
}
