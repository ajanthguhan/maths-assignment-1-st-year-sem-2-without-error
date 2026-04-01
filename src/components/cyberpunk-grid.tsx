'use client';

import { useSyncExternalStore } from 'react';

const emptySubscribe = () => () => {};
function useHydrated() {
  return useSyncExternalStore(emptySubscribe, () => true, () => false);
}

export default function CyberpunkGrid() {
  const mounted = useHydrated();
  if (!mounted) return null;

  const lines = Array.from({ length: 15 }, (_, i) => ({
    bottom: `${(i + 1) * 4}%`,
    opacity: 1 - i * 0.05,
  }));

  const verticalLines = Array.from({ length: 20 }, (_, i) => ({
    left: `${(i + 1) * 5}%`,
    height: `${60 - i * 2}%`,
    opacity: 0.5 - i * 0.02,
  }));

  return (
    <div className="cyberpunk-grid">
      {/* Horizontal lines with perspective */}
      {lines.map((line, i) => (
        <div
          key={`h-${i}`}
          className="cyberpunk-grid-line"
          style={{
            bottom: line.bottom,
            opacity: line.opacity,
            transform: `translateY(-${i * 8}px)`,
          }}
        />
      ))}
      {/* Vertical glow lines */}
      {verticalLines.map((line, i) => (
        <div
          key={`v-${i}`}
          style={{
            position: 'absolute',
            bottom: 0,
            left: line.left,
            width: '1px',
            height: line.height,
            background: `linear-gradient(to top, #00f0ff ${line.opacity * 100}%, transparent)`,
            opacity: line.opacity * 0.5,
          }}
        />
      ))}
      {/* Horizon glow line */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: '-50%',
          width: '200%',
          height: '2px',
          background: 'linear-gradient(90deg, transparent, #00f0ff, #ff00e5, #00ff88, transparent)',
          boxShadow: '0 0 20px #00f0ff, 0 0 40px rgba(0, 240, 255, 0.3)',
        }}
      />
    </div>
  );
}
