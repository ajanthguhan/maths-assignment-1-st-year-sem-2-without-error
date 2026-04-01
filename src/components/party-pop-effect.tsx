'use client';

import { useEffect, useReducer, useRef, useCallback } from 'react';

/* ── Types ── */
type ThemeColor = 'cyan' | 'magenta' | 'green';

interface Particle {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
  rotation: number;
  vx: number;
  vy: number;
  shape: 'star' | 'circle' | 'rect' | 'ring' | 'diamond';
  delay: number;
  duration: number;
}

interface Ripple {
  id: number;
  color: string;
  delay: number;
}

interface SparkleBurst {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
  delay: number;
  duration: number;
}

interface ScreenFlash {
  active: boolean;
  color: string;
}

interface PartyState {
  particles: Particle[];
  ripples: Ripple[];
  sparkles: SparkleBurst[];
  flash: ScreenFlash;
  active: boolean;
}

type PartyAction =
  | { type: 'trigger'; payload: Omit<PartyState, 'active'> }
  | { type: 'clear' }
  | { type: 'set-flash'; payload: ScreenFlash };

/* ── Theme Palettes ── */
const PALETTES: Record<ThemeColor, { primary: string[]; secondary: string[]; accent: string }> = {
  cyan: {
    primary: ['#00f0ff', '#00d4e6', '#67e8f9', '#a5f3fc'],
    secondary: ['#0891b2', '#06b6d4', '#22d3ee'],
    accent: '#ffffff',
  },
  magenta: {
    primary: ['#ff00e5', '#c026d3', '#d946ef', '#f0abfc'],
    secondary: ['#e879f9', '#a855f7', '#fb7185'],
    accent: '#ffffff',
  },
  green: {
    primary: ['#00ff88', '#00cc6a', '#34d399', '#6ee7b7'],
    secondary: ['#059669', '#10b981', '#4ade80'],
    accent: '#ffffff',
  },
};

const ALL_PARTY_COLORS = [
  '#00f0ff', '#ff00e5', '#00ff88', '#ffd700', '#c026d3',
  '#67e8f9', '#e879f9', '#4ade80', '#fb7185', '#fbbf24',
  '#ffffff',
];

/* ── Helpers ── */
function randomRange(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function createParticles(theme: ThemeColor): Particle[] {
  const palette = PALETTES[theme];
  const allColors = [...palette.primary, ...palette.secondary, palette.accent];
  const count = 50;
  return Array.from({ length: count }, (_, i) => {
    const angle = (Math.random() * 360 * Math.PI) / 180;
    const velocity = randomRange(120, 320);
    const shapes: Particle['shape'][] = ['star', 'circle', 'rect', 'ring', 'diamond'];
    // Bias toward stars and circles for a festive look
    const weightedShapes = ['star', 'star', 'circle', 'circle', 'rect', 'ring', 'diamond'];
    return {
      id: Date.now() + i,
      x: 0,
      y: 0,
      color: Math.random() > 0.3 ? pickRandom(allColors) : pickRandom(ALL_PARTY_COLORS),
      size: randomRange(4, 12),
      rotation: Math.random() * 360,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity - 180,
      shape: pickRandom(weightedShapes),
      delay: Math.random() * 0.15,
      duration: randomRange(0.8, 1.6),
    };
  });
}

function createRipples(theme: ThemeColor): Ripple[] {
  const palette = PALETTES[theme];
  return [0, 100, 200].map((delay, i) => ({
    id: Date.now() + 1000 + i,
    color: palette.primary[i % palette.primary.length],
    delay,
  }));
}

function createSparkles(theme: ThemeColor): SparkleBurst[] {
  const palette = PALETTES[theme];
  const sparkles: SparkleBurst[] = [];
  for (let i = 0; i < 12; i++) {
    const angle = (Math.random() * 360 * Math.PI) / 180;
    const dist = randomRange(30, 120);
    sparkles.push({
      id: Date.now() + 2000 + i,
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist - 60,
      color: pickRandom([...palette.primary, '#ffd700', '#ffffff']),
      size: randomRange(6, 14),
      delay: randomRange(0.1, 0.5),
      duration: randomRange(0.5, 1.0),
    });
  }
  return sparkles;
}

/* ── Reducer ── */
function partyReducer(state: PartyState, action: PartyAction): PartyState {
  switch (action.type) {
    case 'trigger':
      return { ...action.payload, active: true };
    case 'clear':
      return {
        particles: [],
        ripples: [],
        sparkles: [],
        flash: { active: false, color: '' },
        active: false,
      };
    case 'set-flash':
      return { ...state, flash: action.payload };
    default:
      return state;
  }
}

const initialState: PartyState = {
  particles: [],
  ripples: [],
  sparkles: [],
  flash: { active: false, color: '' },
  active: false,
};

/* ── Star SVG Path ── */
function StarShape({ size, color }: { size: number; color: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.27 5.82 22 7 14.14l-5-4.87 6.91-1.01L12 2z" />
    </svg>
  );
}

/* ── Component ── */
interface PartyPopEffectProps {
  trigger: boolean;
  theme?: ThemeColor;
  originX?: number;
  originY?: number;
}

export default function PartyPopEffect({
  trigger,
  theme = 'cyan',
  originX,
  originY,
}: PartyPopEffectProps) {
  const [state, dispatch] = useReducer(partyReducer, initialState);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();
  const flashTimerRef = useRef<ReturnType<typeof setTimeout>>();
  const triggerCount = useRef(0);

  const clearEffects = useCallback(() => {
    dispatch({ type: 'clear' });
  }, []);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (flashTimerRef.current) clearTimeout(flashTimerRef.current);

    if (trigger) {
      triggerCount.current += 1;
      const currentTrigger = triggerCount.current;

      // Brief flash
      const palette = PALETTES[theme];
      flashTimerRef.current = setTimeout(() => {
        if (triggerCount.current === currentTrigger) {
          dispatch({
            type: 'trigger',
            payload: {
              particles: createParticles(theme),
              ripples: createRipples(theme),
              sparkles: createSparkles(theme),
              flash: {
                active: true,
                color: palette.primary[0],
              },
            },
          });

          // Remove flash quickly
          flashTimerRef.current = setTimeout(() => {
            if (triggerCount.current === currentTrigger) {
              dispatch({ type: 'set-flash', payload: { active: false, color: '' } });
            }
          }, 200);
        }
      }, 0);

      // Clear all effects after animation
      timerRef.current = setTimeout(() => {
        clearEffects();
      }, 2000);
    } else {
      clearEffects();
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
    };
  }, [trigger, theme, clearEffects]);

  const particleOriginX = originX ?? '50vw';
  const particleOriginY = originY ?? '50vh';

  return (
    <div className="fixed inset-0 pointer-events-none z-[100] overflow-hidden">
      {/* Screen Flash */}
      <div>
        {state.flash.active && (
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(circle at ${typeof particleOriginX === 'number' ? `${particleOriginX}px` : '50%'} ${typeof particleOriginY === 'number' ? `${particleOriginY}px` : '50%'}, ${state.flash.color}40 0%, transparent 60%)`,
            }}
          />
        )}
      </div>

      {/* Ripple Waves */}
      <div>
        {state.active &&
          state.ripples.map((r) => (
            <div
              key={`ripple-${r.id}`}
              className="absolute rounded-full border-2"
              style={{
                borderColor: r.color,
                left: typeof particleOriginX === 'number' ? particleOriginX : '50%',
                top: typeof particleOriginY === 'number' ? particleOriginY : '50%',
              }}
            />
          ))}
      </div>

      {/* Sparkle Bursts */}
      <div>
        {state.active &&
          state.sparkles.map((s) => (
            <div
              key={`sparkle-${s.id}`}
              className="absolute"
              style={{
                left: typeof particleOriginX === 'number' ? particleOriginX + s.x : `calc(50% + ${s.x}px)`,
                top: typeof particleOriginY === 'number' ? particleOriginY + s.y : `calc(50% + ${s.y}px)`,
              }}
            >
              <StarShape size={s.size} color={s.color} />
            </div>
          ))}
      </div>

      {/* Main Particle Explosion */}
      <div>
        {state.active &&
          state.particles.map((p) => (
            <div
              key={`particle-${p.id}`}
              className="absolute"
              style={{ top: 0, left: 0 }}
            >
              {p.shape === 'star' && (
                <StarShape size={p.size} color={p.color} />
              )}
              {p.shape === 'circle' && (
                <div
                  style={{
                    width: p.size,
                    height: p.size,
                    backgroundColor: p.color,
                    borderRadius: '50%',
                  }}
                />
              )}
              {p.shape === 'rect' && (
                <div
                  style={{
                    width: p.size,
                    height: p.size * 0.6,
                    backgroundColor: p.color,
                    borderRadius: 2,
                  }}
                />
              )}
              {p.shape === 'ring' && (
                <div
                  style={{
                    width: p.size,
                    height: p.size,
                    borderRadius: '50%',
                    border: `2px solid ${p.color}`,
                  }}
                />
              )}
              {p.shape === 'diamond' && (
                <div
                  style={{
                    width: p.size,
                    height: p.size,
                    backgroundColor: p.color,
                    clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
                    transform: 'rotate(45deg)',
                  }}
                />
              )}
            </div>
          ))}
      </div>
    </div>
  );
}
