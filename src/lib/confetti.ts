'use client';

import confetti from 'canvas-confetti';

/**
 * Fire a party confetti burst themed to a specific calculator.
 *
 * @param theme  'cyan' | 'magenta' | 'green' — matches the three calculators
 */
export function fireConfetti(theme: 'cyan' | 'magenta' | 'green') {
  const palettes: Record<string, string[]> = {
    cyan: ['#00f0ff', '#00d4e6', '#0891b2', '#67e8f9', '#a5f3fc', '#ffffff'],
    magenta: ['#ff00e5', '#c026d3', '#d946ef', '#e879f9', '#f0abfc', '#ffffff'],
    green: ['#00ff88', '#00cc6a', '#059669', '#34d399', '#6ee7b7', '#ffffff'],
  };

  const goldPalette = ['#ffd700', '#ffb700', '#fbbf24', '#f59e0b', '#ffffff'];
  const colors = palettes[theme] ?? palettes.cyan;

  // ── First burst: center cannon ──
  confetti({
    particleCount: 80,
    spread: 100,
    origin: { y: 0.65, x: 0.5 },
    colors,
    startVelocity: 45,
    gravity: 1.2,
    ticks: 200,
    shapes: ['circle', 'square'],
    scalar: 1.1,
  });

  // ── Second burst: left cannon (slight delay) ──
  setTimeout(() => {
    confetti({
      particleCount: 40,
      angle: 60,
      spread: 55,
      origin: { y: 0.65, x: 0.35 },
      colors,
      startVelocity: 35,
      gravity: 1.3,
      ticks: 180,
      shapes: ['circle', 'square'],
      scalar: 0.9,
    });
  }, 100);

  // ── Third burst: right cannon ──
  setTimeout(() => {
    confetti({
      particleCount: 40,
      angle: 120,
      spread: 55,
      origin: { y: 0.65, x: 0.65 },
      colors,
      startVelocity: 35,
      gravity: 1.3,
      ticks: 180,
      shapes: ['circle', 'square'],
      scalar: 0.9,
    });
  }, 200);

  // ── Star shower from top (finale) ──
  setTimeout(() => {
    confetti({
      particleCount: 30,
      spread: 160,
      startVelocity: 25,
      origin: { y: 0, x: 0.5 },
      colors,
      gravity: 1.5,
      ticks: 160,
      shapes: ['circle'],
      scalar: 0.8,
    });
  }, 400);

  // ── NEW: Gold starburst from center ──
  setTimeout(() => {
    confetti({
      particleCount: 25,
      spread: 360,
      startVelocity: 55,
      origin: { y: 0.5, x: 0.5 },
      colors: goldPalette,
      gravity: 0.8,
      ticks: 180,
      shapes: ['circle', 'square'],
      scalar: 1.0,
      drift: 0,
    });
  }, 300);

  // ── NEW: Side cannons with mixed colors ──
  setTimeout(() => {
    confetti({
      particleCount: 20,
      angle: 45,
      spread: 35,
      origin: { y: 0.7, x: 0.1 },
      colors: [...colors, ...goldPalette],
      startVelocity: 50,
      gravity: 1.0,
      ticks: 200,
      shapes: ['circle', 'square'],
      scalar: 1.0,
    });
    confetti({
      particleCount: 20,
      angle: 135,
      spread: 35,
      origin: { y: 0.7, x: 0.9 },
      colors: [...colors, ...goldPalette],
      startVelocity: 50,
      gravity: 1.0,
      ticks: 200,
      shapes: ['circle', 'square'],
      scalar: 1.0,
    });
  }, 500);

  // ── NEW: Final celebratory pop ──
  setTimeout(() => {
    confetti({
      particleCount: 50,
      spread: 120,
      startVelocity: 60,
      origin: { y: 0.6, x: 0.5 },
      colors: [...colors, '#ffd700', '#ff6b6b', '#ffffff'],
      gravity: 0.9,
      ticks: 200,
      shapes: ['circle', 'square'],
      scalar: 1.2,
    });
  }, 650);
}
