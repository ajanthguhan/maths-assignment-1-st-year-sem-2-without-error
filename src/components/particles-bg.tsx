'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { useTheme } from 'next-themes';

const emptySubscribe = () => () => {};

function useHydrated() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

export default function ParticlesBg() {
  const { resolvedTheme } = useTheme();
  const mounted = useHydrated();

  const particles = useMemo(() => {
    const colors = ['#00f0ff', '#ff00e5', '#00ff88'];
    return Array.from({ length: 40 }, (_, i) => ({
      size: Math.floor(Math.random() * 3) + 1,
      left: `${Math.random() * 100}%`,
      duration: `${(Math.random() * 12 + 8).toFixed(1)}s`,
      delay: `${(Math.random() * 10).toFixed(1)}s`,
      color: colors[i % 3],
    }));
  }, []);

  const shootingStars = useMemo(() => {
    const colors = ['#00f0ff', '#ff00e5', '#00ff88', '#ffd700'];
    return Array.from({ length: 10 }, (_, i) => ({
      size: Math.floor(Math.random() * 3) + 3,
      left: `${(Math.random() * 80 + 10).toFixed(0)}%`,
      duration: `${(Math.random() * 5 + 5).toFixed(1)}s`,
      delay: `${(Math.random() * 8).toFixed(1)}s`,
      color: colors[i % colors.length],
      width: `${(Math.random() * 40 + 30).toFixed(0)}px`,
      height: `${(Math.random() * 2 + 1).toFixed(0)}px`,
    }));
  }, []);

  const starParticles = useMemo(() => {
    const colors = ['#00f0ff', '#ff00e5', '#00ff88', '#ffd700'];
    return Array.from({ length: 8 }, (_, i) => ({
      size: Math.floor(Math.random() * 3) + 4,
      left: `${(Math.random() * 100).toFixed(0)}%`,
      duration: `${(Math.random() * 10 + 12).toFixed(1)}s`,
      delay: `${(Math.random() * 8).toFixed(1)}s`,
      color: colors[i % colors.length],
      sparkleDelay: `${(Math.random() * 2).toFixed(1)}s`,
    }));
  }, []);

  const diamondParticles = useMemo(() => {
    const colors = ['#00f0ff', '#ff00e5', '#00ff88'];
    return Array.from({ length: 6 }, (_, i) => ({
      size: Math.floor(Math.random() * 3) + 4,
      left: `${(Math.random() * 100).toFixed(0)}%`,
      duration: `${(Math.random() * 10 + 14).toFixed(1)}s`,
      delay: `${(Math.random() * 10).toFixed(1)}s`,
      color: colors[i % colors.length],
    }));
  }, []);

  const orbConfigs = [
    { color: '#00f0ff', w: 400, h: 400, top: '5%', left: '10%', baseOpacity: 0.08 },
    { color: '#ff00e5', w: 350, h: 350, top: '30%', right: '5%', baseOpacity: 0.06 },
    { color: '#00ff88', w: 300, h: 300, bottom: '10%', left: '30%', baseOpacity: 0.07 },
    { color: '#00f0ff', w: 250, h: 250, top: '60%', right: '25%', baseOpacity: 0.05 },
    { color: '#ff00e5', w: 200, h: 200, top: '15%', left: '60%', baseOpacity: 0.04 },
    { color: '#00ff88', w: 320, h: 320, bottom: '25%', right: '10%', baseOpacity: 0.06 },
  ];

  if (!mounted) return null;

  const isDark = resolvedTheme === 'dark';
  const particleOpacity = isDark ? 1 : 0.15;
  const orbScale = isDark ? 1 : 0.5;

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {/* Regular particles (40) */}
      {particles.map((p, i) => (
        <div
          key={`p-${i}`}
          className="css-particle"
          style={{
            width: `${p.size}px`,
            height: `${p.size}px`,
            left: p.left,
            backgroundColor: p.color,
            animationDuration: p.duration,
            animationDelay: p.delay,
            opacity: particleOpacity,
          }}
        />
      ))}

      {/* Shooting stars (10) */}
      {shootingStars.map((s, i) => (
        <div
          key={`ss-${i}`}
          className="css-shooting-star"
          style={{
            width: s.width,
            height: s.height,
            left: s.left,
            backgroundColor: s.color,
            animationDuration: s.duration,
            animationDelay: s.delay,
            opacity: particleOpacity,
            borderRadius: '50%',
            boxShadow: `0 0 ${s.size * 3}px ${s.color}, ${s.width} 0 ${s.size * 6}px ${s.color}`,
          }}
        />
      ))}

      {/* Star particles (8) */}
      {starParticles.map((s, i) => (
        <div
          key={`star-${i}`}
          className="css-star-particle animate-sparkle"
          style={{
            width: `${s.size}px`,
            height: `${s.size}px`,
            left: s.left,
            backgroundColor: s.color,
            animationDuration: s.duration,
            animationDelay: s.delay,
            opacity: particleOpacity,
            animationDelay: `${s.delay}, ${s.sparkleDelay}`,
            boxShadow: `0 0 ${s.size * 2}px ${s.color}`,
          }}
        />
      ))}

      {/* Diamond particles (6) */}
      {diamondParticles.map((d, i) => (
        <div
          key={`diamond-${i}`}
          className="css-diamond-particle"
          style={{
            width: `${d.size}px`,
            height: `${d.size}px`,
            left: d.left,
            backgroundColor: d.color,
            animationDuration: d.duration,
            animationDelay: d.delay,
            opacity: particleOpacity,
            boxShadow: `0 0 ${d.size * 2}px ${d.color}`,
          }}
        />
      ))}

      {/* Ambient glow orbs */}
      {orbConfigs.map((orb, i) => (
        <div
          key={`orb-${i}`}
          className="bg-orb"
          style={{
            width: `${orb.w * orbScale}px`,
            height: `${orb.h * orbScale}px`,
            backgroundColor: orb.color,
            opacity: isDark ? orb.baseOpacity : orb.baseOpacity * 0.3,
            top: orb.top,
            left: 'left' in orb ? orb.left : undefined,
            right: 'right' in orb ? orb.right : undefined,
            bottom: 'bottom' in orb ? orb.bottom : undefined,
            animation: `floatOrb ${15 + i * 3}s ease-in-out infinite`,
            animationDelay: `${i * 2}s`,
          }}
        />
      ))}
    </div>
  );
}
