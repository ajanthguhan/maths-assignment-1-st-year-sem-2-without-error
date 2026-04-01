'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { useTheme } from 'next-themes';

const emptySubscribe = () => () => {};
function useHydrated() {
  return useSyncExternalStore(emptySubscribe, () => true, () => false);
}

export default function AuroraBackground() {
  const { resolvedTheme } = useTheme();
  const mounted = useHydrated();

  const blobs = useMemo(() => [
    { color: '#00f0ff', w: 600, h: 200, top: '10%', left: '5%', duration: '12s', delay: '0s', blur: 80 },
    { color: '#ff00e5', w: 500, h: 180, top: '15%', left: '40%', duration: '15s', delay: '3s', blur: 70 },
    { color: '#00ff88', w: 550, h: 220, top: '8%', right: '10%', duration: '18s', delay: '6s', blur: 90 },
    { color: '#ffd700', w: 400, h: 150, top: '20%', left: '60%', duration: '14s', delay: '2s', blur: 60 },
    { color: '#00f0ff', w: 350, h: 160, top: '5%', left: '20%', duration: '16s', delay: '4s', blur: 75 },
    { color: '#ff00e5', w: 450, h: 190, top: '12%', left: '70%', duration: '20s', delay: '1s', blur: 85 },
  ], []);

  if (!mounted) return null;

  const isDark = resolvedTheme === 'dark';
  const baseOpacity = isDark ? 0.08 : 0.02;

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {blobs.map((blob, i) => (
        <div
          key={`aurora-${i}`}
          className="aurora-blob"
          style={{
            width: blob.w,
            height: blob.h,
            backgroundColor: blob.color,
            filter: `blur(${blob.blur}px)`,
            top: blob.top,
            left: 'left' in blob ? blob.left : undefined,
            right: 'right' in blob ? blob.right : undefined,
            animationDuration: blob.duration,
            animationDelay: blob.delay,
            opacity: baseOpacity,
          }}
        />
      ))}
    </div>
  );
}
