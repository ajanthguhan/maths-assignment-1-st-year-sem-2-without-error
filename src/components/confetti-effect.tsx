'use client';

import { useEffect, useReducer, useRef } from 'react';

interface Particle {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
  rotation: number;
  vx: number;
  vy: number;
  shape: 'rect' | 'circle';
}

const COLORS = ['#00f0ff', '#ff00e5', '#00ff88', '#ffd700', '#c026d3', '#00d4e6'];

interface ConfettiEffectProps {
  trigger: boolean;
}

interface ConfettiState {
  particles: Particle[];
  active: boolean;
}

type ConfettiAction =
  | { type: 'spawn'; particles: Particle[] }
  | { type: 'clear' };

function confettiReducer(state: ConfettiState, action: ConfettiAction): ConfettiState {
  switch (action.type) {
    case 'spawn':
      return { particles: action.particles, active: true };
    case 'clear':
      return { particles: [], active: false };
    default:
      return state;
  }
}

export default function ConfettiEffect({ trigger }: ConfettiEffectProps) {
  const [state, dispatch] = useReducer(confettiReducer, { particles: [], active: false });
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = undefined;
    }

    if (trigger) {
      const count = Math.floor(Math.random() * 21) + 40;
      const newParticles: Particle[] = Array.from({ length: count }, (_, i) => {
        const angle = (Math.random() * 360 * Math.PI) / 180;
        const velocity = Math.random() * 200 + 100;
        return {
          id: Date.now() + i,
          x: 0,
          y: 0,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          size: Math.floor(Math.random() * 7) + 4,
          rotation: Math.random() * 360,
          vx: Math.cos(angle) * velocity,
          vy: Math.sin(angle) * velocity - 150,
          shape: Math.random() > 0.5 ? 'rect' : 'circle',
        };
      });
      dispatch({ type: 'spawn', particles: newParticles });

      timerRef.current = setTimeout(() => {
        dispatch({ type: 'clear' });
      }, 1500);
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [trigger]);

  if (!state.active) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {state.particles.map((p) => (
        <div
          key={p.id}
          className="confetti-particle"
          style={{
            position: 'fixed',
            width: `${p.size}px`,
            height: p.shape === 'rect' ? `${p.size * 0.6}px` : `${p.size}px`,
            backgroundColor: p.color,
            borderRadius: p.shape === 'circle' ? '50%' : '2px',
            top: 0,
            left: 0,
            animation: 'confetti-fly 1.5s ease-out forwards',
            '--confetti-vx': `${p.vx}px`,
            '--confetti-vy': `${p.vy + 300}px`,
            '--confetti-rotation': `${p.rotation}deg`,
          } as React.CSSProperties}
        />
      ))}
    </div>
  );
}
