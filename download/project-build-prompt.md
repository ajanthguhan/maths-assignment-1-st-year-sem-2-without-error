# Complete Project Build Prompt
## Numerical Methods Calculator — Step-by-Step Instructions

Copy everything below and paste it into a fresh AI chat session to build the entire project from scratch.

---

## PROMPT START

Build me a **Numerical Methods Calculator** web application from scratch. Follow these steps **exactly** in order. Do NOT skip any steps or take shortcuts.

---

### STEP 1: Project Setup

Create a Next.js 16 App Router project with TypeScript, Tailwind CSS 4, and shadcn/ui (New York style).

```bash
npx create-next-app@latest numerical-calculator --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-bun
cd numerical-calculator
```

Install required dependencies:
```bash
bun add next@latest react@latest react-dom@latest framer-motion@latest recharts@latest canvas-confetti@latest next-themes@latest sonner@latest lucide-react@latest tw-animate-css@latest z-ai-web-dev-sdk@latest
bun add -d @types/canvas-confetti @types/react @types/react-dom bun-types typescript@latest eslint@latest eslint-config-next@latest tailwindcss@latest @tailwindcss/postcss@latest
```

Then run shadcn init (New York style, no CSS variables, TypeScript):
```bash
npx shadcn@latest init
```

Then install these shadcn components:
```bash
npx shadcn@latest add button card tabs badge label input accordion toggle-group separator table toast tooltip
```

In `next.config.ts` set output to standalone:
```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
};

export default nextConfig;
```

In `tsconfig.json` add path alias: `"@/*": ["./src/*"]`

---

### STEP 2: Global CSS Theme

Create `src/app/globals.css` with this EXACT content — a neon cyberpunk dark/light theme with all utility classes needed by the calculators:

```css
@import "tailwindcss";
@import "tw-animate-css";

@custom-variant dark (&:is(.dark *));

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --font-sans: var(--font-geist-sans);
  --font-mono: var(--font-geist-mono);
  --color-neon-cyan: #00d4e6;
  --color-neon-magenta: #d600cc;
  --color-neon-green: #00cc6a;
  --color-neon-gold: #d4a800;
  --color-neon-red: #e6294d;
}

:root.dark {
  --radius: 0.75rem;
  --background: #06060f;
  --foreground: #e8e8ff;
  --card: rgba(12, 12, 30, 0.75);
  --card-foreground: #e8e8ff;
  --popover: rgba(15, 15, 40, 0.9);
  --popover-foreground: #e8e8ff;
  --primary: #00f0ff;
  --primary-foreground: #06060f;
  --secondary: rgba(255, 255, 255, 0.06);
  --secondary-foreground: #a0a0cc;
  --muted: rgba(255, 255, 255, 0.04);
  --muted-foreground: #666688;
  --accent: rgba(255, 255, 255, 0.08);
  --accent-foreground: #e8e8ff;
  --destructive: #ff3366;
  --border: rgba(255, 255, 255, 0.08);
  --input: rgba(255, 255, 255, 0.1);
  --ring: rgba(0, 240, 255, 0.4);
  --glass-border: rgba(255, 255, 255, 0.12);
  --glass-bg: rgba(12, 12, 30, 0.7);
  --inner-bg: rgba(0, 0, 0, 0.35);
  --inner-bg-2: rgba(0, 0, 0, 0.3);
  --inner-bg-3: rgba(0, 0, 0, 0.2);
  --input-bg: rgba(0, 0, 0, 0.3);
  --border-subtle: rgba(255, 255, 255, 0.08);
  --border-subtle-2: rgba(255, 255, 255, 0.05);
  --border-subtle-3: rgba(255, 255, 255, 0.04);
  --text-value: #e8e8ff;
  --glow-intensity: 1;
  --particle-opacity: 1;
  --scrollbar-track: #06060f;
}

:root.light {
  --radius: 0.75rem;
  --background: #f8fafc;
  --foreground: #0f172a;
  --card: rgba(255, 255, 255, 0.85);
  --card-foreground: #0f172a;
  --popover: rgba(255, 255, 255, 0.95);
  --popover-foreground: #0f172a;
  --primary: #0891b2;
  --primary-foreground: #ffffff;
  --secondary: rgba(0, 0, 0, 0.04);
  --secondary-foreground: #475569;
  --muted: rgba(0, 0, 0, 0.03);
  --muted-foreground: #64748b;
  --accent: rgba(0, 0, 0, 0.05);
  --accent-foreground: #0f172a;
  --destructive: #ef4444;
  --border: rgba(0, 0, 0, 0.1);
  --input: rgba(0, 0, 0, 0.08);
  --ring: rgba(8, 145, 178, 0.4);
  --glass-border: rgba(0, 0, 0, 0.08);
  --glass-bg: rgba(255, 255, 255, 0.8);
  --inner-bg: rgba(0, 0, 0, 0.03);
  --inner-bg-2: rgba(0, 0, 0, 0.025);
  --inner-bg-3: rgba(0, 0, 0, 0.02);
  --input-bg: rgba(0, 0, 0, 0.03);
  --border-subtle: rgba(0, 0, 0, 0.1);
  --border-subtle-2: rgba(0, 0, 0, 0.05);
  --border-subtle-3: rgba(0, 0, 0, 0.03);
  --text-value: #0f172a;
  --glow-intensity: 0.3;
  --particle-opacity: 0.15;
  --scrollbar-track: #f1f5f9;
}

@layer base {
  * { @apply border-border outline-ring/50; }
  body { @apply bg-background text-foreground transition-colors duration-300; }
}
```

Then add ALL these CSS utility classes to the same file (keep appending):

```css
/* Glass morphism card */
.glass-card {
  background: var(--glass-bg);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border: 1px solid var(--glass-border);
  border-radius: 1rem;
  position: relative;
  overflow: hidden;
}
.glass-card::before {
  content: '';
  position: absolute; top: 0; left: 0; right: 0; height: 1px;
  background: linear-gradient(90deg, transparent 0%, rgba(128,128,128,0.2) 50%, transparent 100%);
}

/* Neon glow classes */
.glow-cyan { box-shadow: 0 0 calc(30px * var(--glow-intensity)) rgba(0,240,255,0.4), 0 0 calc(80px * var(--glow-intensity)) rgba(0,240,255,0.15); }
.glow-magenta { box-shadow: 0 0 calc(30px * var(--glow-intensity)) rgba(255,0,229,0.4), 0 0 calc(80px * var(--glow-intensity)) rgba(255,0,229,0.15); }
.glow-green { box-shadow: 0 0 calc(30px * var(--glow-intensity)) rgba(0,255,136,0.4), 0 0 calc(80px * var(--glow-intensity)) rgba(0,255,136,0.15); }

/* Glow text */
.glow-text-cyan { color: #00d4e6; text-shadow: 0 0 calc(20px * var(--glow-intensity)) rgba(0,212,230,0.6); }
.dark .glow-text-cyan { color: #00f0ff; text-shadow: 0 0 20px rgba(0,240,255,0.6), 0 0 40px rgba(0,240,255,0.4); }
.glow-text-magenta { color: #c026d3; text-shadow: 0 0 calc(20px * var(--glow-intensity)) rgba(192,38,211,0.6); }
.dark .glow-text-magenta { color: #ff00e5; text-shadow: 0 0 20px rgba(255,0,229,0.6), 0 0 40px rgba(255,0,229,0.4); }
.glow-text-green { color: #059669; text-shadow: 0 0 calc(20px * var(--glow-intensity)) rgba(5,150,105,0.6); }
.dark .glow-text-green { color: #00ff88; text-shadow: 0 0 20px rgba(0,255,136,0.6), 0 0 40px rgba(0,255,136,0.4); }

/* Button glow on hover */
.btn-glow-cyan { box-shadow: 0 0 calc(25px * var(--glow-intensity)) rgba(0,212,230,0.3); transition: all 0.3s ease; }
.btn-glow-cyan:hover { box-shadow: 0 0 calc(50px * var(--glow-intensity)) rgba(0,212,230,0.5); transform: translateY(-2px); }
.dark .btn-glow-cyan { box-shadow: 0 0 25px rgba(0,240,255,0.3); }
.dark .btn-glow-cyan:hover { box-shadow: 0 0 50px rgba(0,240,255,0.5); }
.btn-glow-magenta { box-shadow: 0 0 calc(25px * var(--glow-intensity)) rgba(192,38,211,0.3); transition: all 0.3s ease; }
.btn-glow-magenta:hover { box-shadow: 0 0 calc(50px * var(--glow-intensity)) rgba(192,38,211,0.5); transform: translateY(-2px); }
.dark .btn-glow-magenta { box-shadow: 0 0 25px rgba(255,0,229,0.3); }
.dark .btn-glow-magenta:hover { box-shadow: 0 0 50px rgba(255,0,229,0.5); }
.btn-glow-green { box-shadow: 0 0 calc(25px * var(--glow-intensity)) rgba(5,150,105,0.3); transition: all 0.3s ease; }
.btn-glow-green:hover { box-shadow: 0 0 calc(50px * var(--glow-intensity)) rgba(5,150,105,0.5); transform: translateY(-2px); }
.dark .btn-glow-green { box-shadow: 0 0 25px rgba(0,255,136,0.3); }
.dark .btn-glow-green:hover { box-shadow: 0 0 50px rgba(0,255,136,0.5); }

/* Animations */
@keyframes iconPulse { 0%,100% { transform: scale(1); filter: drop-shadow(0 0 15px currentColor); } 50% { transform: scale(1.1); filter: drop-shadow(0 0 25px currentColor); } }
.animate-icon-pulse { animation: iconPulse 3s ease-in-out infinite; }
@keyframes glowPulse { 0%,100% { opacity: 0.6; filter: brightness(1); } 50% { opacity: 1; filter: brightness(1.3); } }
.animate-glow-pulse { animation: glowPulse 2s ease-in-out infinite; }
@keyframes resultReveal { 0% { opacity: 0; transform: scale(0.95) translateY(10px); } 100% { opacity: 1; transform: scale(1) translateY(0); } }
.animate-result-reveal { animation: resultReveal 0.6s cubic-bezier(0.34, 1.56, 0.64, 1); }

/* Rotating conic gradient border */
@property --border-angle { syntax: '<angle>'; inherits: false; initial-value: 0deg; }
.glass-card::after { content:''; position:absolute; inset:-1px; border-radius:inherit; padding:1px; background:conic-gradient(from var(--border-angle,0deg), transparent 30%, #00f0ff 50%, #ff00e5 70%, #00ff88 90%, transparent 100%); -webkit-mask:linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); mask:linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite:xor; mask-composite:exclude; opacity:calc(0.4 * var(--glow-intensity)); animation:rotateBorder 6s linear infinite; pointer-events:none; z-index:0; }
@keyframes rotateBorder { to { --border-angle: 360deg; } }

/* Formula box */
.formula-box { background:var(--inner-bg); border:1px solid var(--border-subtle-3); border-left:3px solid var(--current-accent, #00d4e6); border-radius:0.5rem; padding:1rem 1.25rem; font-family:var(--font-geist-mono),monospace; line-height:1.8; overflow-x:auto; }

/* Step item */
.step-item { background:var(--inner-bg-3); border:1px solid var(--border-subtle-3); border-radius:0.5rem; transition:all 0.3s ease; }
.step-item:hover { border-color: rgba(0,212,230,0.3); }
.dark .step-item:hover { border-color: rgba(0,240,255,0.3); }

/* Matrix cell */
.matrix-cell { width:4.5rem; height:2.5rem; background:var(--input-bg); border:1px solid var(--border-subtle); border-radius:0.375rem; color:var(--text-value); text-align:center; font-family:var(--font-geist-mono),monospace; font-size:0.9rem; outline:none; transition:all 0.2s ease; }
.matrix-cell:focus { border-color:#00d4e6; box-shadow: 0 0 calc(20px * var(--glow-intensity)) rgba(0,212,230,0.4); }
.dark .matrix-cell:focus { border-color:#00f0ff; box-shadow: 0 0 20px rgba(0,240,255,0.4); }
.matrix-cell.magenta:focus { border-color:#c026d3; }
.dark .matrix-cell.magenta:focus { border-color:#ff00e5; }
.matrix-cell.green:focus { border-color:#059669; }
.dark .matrix-cell.green:focus { border-color:#00ff88; }

/* Neon scrollbar */
::-webkit-scrollbar { width:6px; height:6px; }
::-webkit-scrollbar-track { background:var(--scrollbar-track); }
::-webkit-scrollbar-thumb { background:#00d4e6; border-radius:10px; }
.dark ::-webkit-scrollbar-thumb { background:#00f0ff; }

/* Theme toggle button */
.theme-toggle { position:relative; width:2.5rem; height:2.5rem; border-radius:0.5rem; display:flex; align-items:center; justify-content:center; cursor:pointer; border:1px solid var(--glass-border); background:var(--glass-bg); backdrop-filter:blur(12px); transition:all 0.3s ease; }

/* Floating particles */
.css-particle { position:fixed; border-radius:50%; pointer-events:none; z-index:0; opacity:0; animation:particleRise linear infinite; }
@keyframes particleRise { 0% { opacity:0; transform:translateY(100vh) scale(0); } 8% { opacity:0.7; } 85% { opacity:0.2; } 100% { opacity:0; transform:translateY(-5vh) scale(1); } }
.css-shooting-star { position:fixed; pointer-events:none; z-index:0; opacity:0; animation:shootingStar linear infinite; }
@keyframes shootingStar { 0% { opacity:0; transform:translate(0,100vh) rotate(-30deg); } 5% { opacity:0.9; } 80% { opacity:0.3; } 100% { opacity:0; transform:translate(80px,-10vh) rotate(-30deg); } }
.css-star-particle { position:fixed; pointer-events:none; z-index:0; opacity:0; clip-path:polygon(50% 0%,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%); animation:starFloat linear infinite; }
@keyframes starFloat { 0% { opacity:0; transform:translateY(100vh) scale(0) rotate(0deg); } 8% { opacity:0.8; } 50% { opacity:0.5; } 85% { opacity:0.15; } 100% { opacity:0; transform:translateY(-5vh) scale(1) rotate(180deg); } }
.css-diamond-particle { position:fixed; pointer-events:none; z-index:0; opacity:0; clip-path:polygon(50% 0%,100% 50%,50% 100%,0% 50%); animation:diamondFloat linear infinite; }
@keyframes diamondFloat { 0% { opacity:0; transform:translateY(100vh) scale(0) rotate(45deg); } 8% { opacity:0.7; } 85% { opacity:0.15; } 100% { opacity:0; transform:translateY(-5vh) scale(1) rotate(225deg); } }
.bg-orb { position:fixed; border-radius:50%; filter:blur(100px); pointer-events:none; z-index:0; }
@keyframes floatOrb { 0%,100% { transform:translate(0,0) scale(1); } 25% { transform:translate(80px,-40px) scale(1.1); } 50% { transform:translate(-50px,80px) scale(0.95); } 75% { transform:translate(60px,50px) scale(1.05); } }
@keyframes sparkle { 0%,100% { opacity:0.5; transform:scale(0.8); } 50% { opacity:1; transform:scale(1.2); } }
.animate-sparkle { animation:sparkle 2s ease-in-out infinite; }

/* Party effects */
@keyframes pulseRing { 0% { box-shadow:0 0 0 0 rgba(0,240,255,0.4); } 70% { box-shadow:0 0 0 15px rgba(0,240,255,0); } 100% { box-shadow:0 0 0 0 rgba(0,240,255,0); } }
.pulse-ring { animation:pulseRing 1.5s ease-out infinite; }
@keyframes popIn { 0% { transform:scale(0.85); } 50% { transform:scale(1.15); } 70% { transform:scale(0.95); } 100% { transform:scale(1); } }
.btn-party-pop { animation:popIn 0.5s cubic-bezier(0.34,1.56,0.64,1); }
@keyframes partyRing { 0% { box-shadow:0 0 0 0 rgba(0,240,255,0.6),0 0 0 0 rgba(255,0,229,0.4),0 0 0 0 rgba(0,255,136,0.4); } 40% { box-shadow:0 0 0 12px rgba(0,240,255,0),0 0 0 8px rgba(255,0,229,0),0 0 0 8px rgba(0,255,136,0); } 100% { box-shadow:0 0 0 0 rgba(0,240,255,0),0 0 0 0 rgba(255,0,229,0),0 0 0 0 rgba(0,255,136,0); } }
.btn-party-ring { animation:partyRing 0.6s ease-out; }
@keyframes partyBorderFlash { 0% { border-color:rgba(0,240,255,0.8); } 25% { border-color:rgba(255,0,229,0.8); } 50% { border-color:rgba(0,255,136,0.8); } 75% { border-color:rgba(255,215,0,0.8); } 100% { border-color:rgba(0,240,255,0.8); } }
.btn-party-border { animation:partyBorderFlash 0.8s linear; }
@keyframes wobblePop { 0% { transform:scale(1) rotate(0deg); } 15% { transform:scale(0.92) rotate(-3deg); } 30% { transform:scale(0.92) rotate(3deg); } 45% { transform:scale(0.95) rotate(-2deg); } 55% { transform:scale(1.2) rotate(0deg); } 70% { transform:scale(0.95) rotate(0deg); } 85% { transform:scale(1.05); } 100% { transform:scale(1) rotate(0deg); } }
.btn-party-wobble { animation:wobblePop 0.6s cubic-bezier(0.34,1.56,0.64,1); }
@keyframes rainbowGlow { 0% { box-shadow:0 0 15px rgba(0,240,255,0.6),0 0 30px rgba(0,240,255,0.2); } 20% { box-shadow:0 0 15px rgba(255,0,229,0.6),0 0 30px rgba(255,0,229,0.2); } 40% { box-shadow:0 0 15px rgba(0,255,136,0.6),0 0 30px rgba(0,255,136,0.2); } 60% { box-shadow:0 0 15px rgba(255,215,0,0.6),0 0 30px rgba(255,215,0,0.2); } 80% { box-shadow:0 0 15px rgba(251,113,133,0.6),0 0 30px rgba(251,113,133,0.2); } 100% { box-shadow:0 0 15px rgba(0,240,255,0.6),0 0 30px rgba(0,240,255,0.2); } }
.btn-party-rainbow { animation:rainbowGlow 1s ease-in-out; }

/* Floating sci-fi calculator */
.sc-body { position:fixed; top:72px; left:16px; width:176px; background:rgba(6,6,15,0.94); backdrop-filter:blur(16px); border:1px solid rgba(0,240,255,0.15); border-radius:12px; overflow:hidden; box-shadow:0 0 15px rgba(0,240,255,0.12),0 0 30px rgba(255,0,229,0.05),0 6px 24px rgba(0,0,0,0.6); animation:scAppear 0.25s ease-out forwards,scFloat 4s ease-in-out 0.25s infinite; z-index:9999; pointer-events:auto; }
@keyframes scFloat { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-5px); } }
@keyframes scAppear { 0% { opacity:0; transform:translateY(-12px) scale(0.92); } 100% { opacity:1; transform:translateY(0) scale(1); } }
.sc-screen { position:relative; background:rgba(0,0,0,0.65); margin:6px 7px 0; padding:5px 8px 6px; border:1px solid rgba(0,240,255,0.06); overflow:hidden; border-radius:4px; }
.sc-scanline { position:absolute; inset:0; background:repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,240,255,0.008) 2px,rgba(0,240,255,0.008) 4px); pointer-events:none; z-index:2; }
.sc-screen-glow { position:absolute; bottom:0; left:0; right:0; height:50%; background:linear-gradient(to top,rgba(0,240,255,0.025),transparent); pointer-events:none; }
.sc-history { font-size:9px; color:#444466; text-align:right; min-height:12px; overflow:hidden; white-space:nowrap; text-overflow:ellipsis; position:relative; z-index:1; font-family:var(--font-geist-mono),monospace; }
.sc-display { font-size:14px; font-weight:700; color:#00f0ff; text-shadow:0 0 6px rgba(0,240,255,0.5),0 0 12px rgba(0,240,255,0.12); text-align:right; overflow:hidden; white-space:nowrap; text-overflow:ellipsis; min-height:18px; position:relative; z-index:1; font-family:var(--font-geist-mono),monospace; }
.sc-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:3px; padding:5px 7px 7px; }
.sc-btn { display:flex; align-items:center; justify-content:center; height:28px; border-radius:8px; border:1px solid rgba(255,255,255,0.06); background:rgba(255,255,255,0.04); color:#9999bb; font-family:var(--font-geist-mono),monospace; font-size:11px; font-weight:600; cursor:pointer; transition:all .15s ease; user-select:none; -webkit-tap-highlight-color:transparent; padding:0; outline:none; }
.sc-btn:hover { background:rgba(255,255,255,0.08); border-color:rgba(255,255,255,0.1); }
.sc-btn:active { transform:scale(0.92); }
.sc-num { color:#d0d0ee; font-size:13px; font-weight:700; background:rgba(255,255,255,0.06); }
.sc-num:hover { background:rgba(255,255,255,0.1); }
.sc-fn { color:#c084fc; font-size:10px; background:rgba(192,132,252,0.08); border-color:rgba(192,132,252,0.1); }
.sc-fn:hover { background:rgba(192,132,252,0.15); border-color:rgba(192,132,252,0.2); }
.sc-op { color:#00f0ff; font-size:14px; font-weight:700; background:rgba(0,240,255,0.08); border-color:rgba(0,240,255,0.1); text-shadow:0 0 5px rgba(0,240,255,0.3); }
.sc-op:hover { background:rgba(0,240,255,0.15); border-color:rgba(0,240,255,0.2); box-shadow:0 0 10px rgba(0,240,255,0.15); }
.sc-clear { color:#ff00e5; font-size:11px; font-weight:700; background:rgba(255,0,229,0.08); border-color:rgba(255,0,229,0.1); }
.sc-clear:hover { background:rgba(255,0,229,0.15); border-color:rgba(255,0,229,0.2); }
.sc-eq { color:#06060f; font-weight:800; font-size:14px; background:linear-gradient(135deg,#00f0ff 0%,#00cc99 100%); border:none; border-radius:8px; box-shadow:0 0 8px rgba(0,240,255,0.2); }
.sc-eq:hover { box-shadow:0 0 14px rgba(0,240,255,0.35); }
.sc-const { color:#ffd700; font-weight:700; font-size:12px; background:rgba(255,215,0,0.06); border-color:rgba(255,215,0,0.1); text-shadow:0 0 4px rgba(255,215,0,0.3); }
.sc-const:hover { background:rgba(255,215,0,0.12); border-color:rgba(255,215,0,0.2); }
.sc-mode { color:#ffd700; font-size:10px; font-weight:700; background:rgba(255,215,0,0.04); border:1px dashed rgba(255,215,0,0.2); }
.sc-mode:hover { background:rgba(255,215,0,0.1); }
.sc-paren { color:#8888aa; font-size:13px; font-weight:700; }
.sc-shift { color:#555577; font-size:11px; }
.sc-shift:hover { color:#ff00e5; }
.sc-shift-on { color:#ff00e5; background:rgba(255,0,229,0.1); border-color:rgba(255,0,229,0.2); text-shadow:0 0 5px rgba(255,0,229,0.4); }

/* Light mode calculator */
:root.light .sc-body { background:rgba(255,255,255,0.92); box-shadow:0 4px 20px rgba(0,0,0,0.08); border-color:rgba(8,145,178,0.15); }
:root.light .sc-screen { background:rgba(0,0,0,0.03); border-color:rgba(8,145,178,0.1); }
:root.light .sc-display { color:#0891b2; text-shadow:none; }
:root.light .sc-history { color:#94a3b8; }
:root.light .sc-btn { background:rgba(0,0,0,0.03); color:#334155; border-color:rgba(0,0,0,0.06); }
:root.light .sc-num { color:#1e293b; background:rgba(255,255,255,0.8); }
```

---

### STEP 3: Layout + Theme Provider

Create `src/app/layout.tsx`:

```tsx
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "@/components/theme-provider";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Numerical Methods Calculator",
  description: "Advanced scientific calculator with Gauss Elimination, Lagrange Interpolation, and Taylor Method.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className="dark">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground min-h-screen`}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange={false}>
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
```

Create `src/components/theme-provider.tsx`:

```tsx
"use client";
import { ThemeProvider as NextThemesProvider } from "next-themes";
export function ThemeProvider({ children, ...props }: React.ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
```

---

### STEP 4: Numerical Engine

Create `src/lib/numerical.ts` — 652 lines of pure TypeScript implementing:

1. **`gaussElimination(A, b)`** — Forward elimination with partial pivoting + back substitution. Returns steps array, backSubstitution array, solution vector, variable names.
2. **`lagrangeInterpolation(points, xEval)`** — Computes all basis polynomials, total value, plot data (200 points clamped to ±1000), polynomial expression. Returns basisResults, basisTable, plotX, plotY, dataXs, dataYs, interpolationRange, degree.
3. **`taylorMethod(fExpr, x0, y0, h, xTarget)`** — 4th-order Taylor ODE solver using central finite differences for derivatives y', y'', y''', y''''. Returns steps with Taylor terms breakdown, iteration table, finalX, finalY, iterations, lastTermMagnitude.
4. **Utility functions**: `computeDeterminant()`, `computeTrace()`, `isSymmetric()`, `computeNorm()`, `computeInverse()` (Gauss-Jordan), `computeConditionNumber()`, `computePolynomialCoefficients()`.
5. **`safeEval(expr, x, y)`** — String-based expression evaluator for ODE functions. Replaces ^ with **, injects Math.* functions, handles sin/cos/tan/exp/log/sqrt/abs/pi/e.
6. All types exported as interfaces: `GaussResult`, `GaussStep`, `BackSubStep`, `LagrangeResult`, `BasisResult`, `BasisTableRow`, `TaylorResult`, `TaylorStep`, `TaylorTerms`, `TaylorTableRow`.

---

### STEP 5: API Routes

Create three API routes:

**`src/app/api/gauss/route.ts`** — POST handler. Accepts `{ matrix: number[][], b: number[] }`. Validates square matrix and matching dimensions. Calls `gaussElimination()`, then computes determinant, trace, symmetry, Frobenius norm, condition number, and residual norm `||Ax - b||₂`. Returns all data merged.

**`src/app/api/lagrange/route.ts`** — POST handler. Accepts `{ points: [number, number][], x_eval: number }`. Validates at least 2 points. Calls `lagrangeInterpolation()` and returns result.

**`src/app/api/taylor/route.ts`** — POST handler. Accepts `{ f: string, x0: number, y0: number, h: number, x_target: number }`. Validates non-empty function, non-zero step, different start/target. Calls `taylorMethod()` and returns result with finalY finiteness check.

---

### STEP 6: Utility Components

**`src/components/animated-number.tsx`** — Animated number ticker. Uses `requestAnimationFrame` with cubic ease-out to animate between old and new values. Props: `value`, `decimals`, `className`.

**`src/components/particles-bg.tsx`** — Background particle system. Uses `useMemo` to generate 40 regular particles, 10 shooting stars, 8 star particles, 6 diamond particles, and 6 ambient glow orbs. All use CSS-only animations from globals.css. Respects dark/light mode for opacity.

**`src/lib/confetti.ts`** — `fireConfetti(theme: 'cyan' | 'magenta' | 'green')`. Fires 6 sequential confetti bursts using canvas-confetti: center cannon, left cannon, right cannon, star shower from top, gold starburst, side cannons, and final celebratory pop. Each burst uses themed color palettes. Total ~335 particles.

**`src/components/party-pop-effect.tsx`** — React component with screen flash, ripple waves, sparkle bursts (SVG stars), and particle explosion (stars, circles, rectangles, rings, diamonds). Uses Framer Motion AnimatePresence. Props: `trigger`, `theme`, optional `originX/Y`.

---

### STEP 7: Calculator Components

**`src/components/gauss-calculator.tsx`** (~558 lines):
- ToggleGroup for matrix size (2×2 to 6×6)
- Augmented matrix input with bracket notation (left/right CSS borders for [ A | b ])
- System of equations display from current matrix state
- 7 pre-loaded example systems
- Calculate calls POST /api/gauss, shows confetti + party effects on success
- Results: solution cards with AnimatedNumber, Advanced Analysis (condition number badge with color coding, matrix norm, residual norm), Matrix Properties (determinant, trace, symmetry), Augmented Matrix visualization, Verification (Ax=b per equation), Solution Info, Step-by-Step accordion
- All styled with cyan theme color `#00d4e6` / `neon-cyan`

**`src/components/lagrange-calculator.tsx`** (~437 lines):
- ToggleGroup for number of points (2-6)
- Data points input with (x, y) pairs
- Evaluate at x input
- 6 pre-loaded example datasets including Runge-like
- Client-side polynomial coefficient computation using expanded basis multiplication
- First and second derivative evaluation at interpolation point
- Recharts ComposedChart with interpolation curve + scatter points + evaluation point
- Interpolation vs extrapolation detection with badge
- Runge's phenomenon warning for degree >= 5
- Basis polynomial summary table + detailed accordion
- All styled with magenta theme color `#c026d3` / `neon-magenta`

**`src/components/taylor-calculator.tsx`** (~412 lines):
- Input fields: f(x,y), x₀, y₀, h, target x
- 8 pre-loaded ODE examples
- Client-side Euler method comparison (1st-order vs 4th-order Taylor)
- Analytical solution comparison for known ODEs (y, -y, x+y, x*y, x-y) with exact formula display
- Error accumulation chart (Recharts LineChart) showing |h⁴/24 · y''''| per iteration
- Per-iteration Taylor terms breakdown (h·y', h²/2·y'', h³/6·y''', h⁴/24·y'''')
- Iteration table with all 4 derivative columns
- All styled with green theme color `#059669` / `neon-green`

ALL three calculators must:
- Import and use `PartyPopEffect` with proper theme color
- Have `celebrating` state (true for 1200ms) and `partyTrigger` (true for 1800ms) after successful calculation
- Calculate button gets classes: `btn-glow-{color} relative overflow-visible` + when celebrating: `btn-party-wobble btn-party-pop btn-party-ring btn-party-border btn-party-rainbow`
- When loading: `pulse-ring` class
- Support Ctrl+Enter keyboard shortcut
- Have "Copy" button that copies result to clipboard using `toast.success()`

---

### STEP 8: Floating Scientific Calculator

**`src/components/sci-calculator.tsx`** (~376 lines):
- Uses `createPortal(component, document.body)` for rendering
- Self-injects ALL styles via `<style dangerouslySetInnerHTML={{ __html: CALC_STYLES }} />` inside portal (do NOT rely on globals.css for calculator styles)
- Uses `useState(false)` for mounted check — returns null if not mounted
- Position: `position: fixed; top: 72px; left: 16px; width: 176px; z-index: 9999`
- Animations: appear (scale 0.92→1, fade in), idle floating (4s translateY oscillation)
- CRT screen: scanline overlay, bottom glow, history line, cyan display with text-shadow
- Outside-click close: `useEffect` with `document.addEventListener('pointerdown', handler)` — checks `boxRef.current?.contains(target)` and `target.closest('[data-calc-logo]')`, calls `onClose()`
- Uses `onCloseRef.current = onClose` pattern to avoid stale closure
- Props: `{ onClose: () => void }`
- CalcState: `{ display: string, history: string, mode: 'deg'|'rad', shift: boolean, justEvaluated: boolean }`
- `safeEval(expr, mode)` — String replacer: ×→*, ÷→/, −→-, π→Math.PI, injects Math.* functions, degree-mode wrappers __sinD/__cosD/__tanD, factorial via __fact, ^→**. Uses `new Function()` with strict scope.
- Button grid (4 columns, 9 rows):
  - Row 1: [⇧ shift] [DEG/RAD] [sin/asin] [cos/acos]
  - Row 2: [tan/atan] [log/10^x] [ln/e^x] [√]
  - Row 3: [x²] [xʸ/cbrt] [n!] [1/x]
  - Row 4: [π] [e] [(] [)]
  - Row 5-7: [7-9][÷] [4-6][×] [1-3][−]
  - Row 8: [.] [0] [%] [+]
  - Row 9: [±] [C] [⌫] [＝]
- Keyboard support: 0-9, ., +-*/^, (), Enter/=, Backspace, Escape, %, `/` calls preventDefault

---

### STEP 9: Main Page

**`src/app/page.tsx`** — Main page with:

```tsx
'use client';
import { useState, useCallback, useSyncExternalStore } from 'react';
import { useTheme } from 'next-themes';
import { AnimatePresence, motion } from 'framer-motion';
import ParticlesBg from '@/components/particles-bg';
import GaussCalculator from '@/components/gauss-calculator';
import LagrangeCalculator from '@/components/lagrange-calculator';
import TaylorCalculator from '@/components/taylor-calculator';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Grid3X3, TrendingUp, Waves, Atom, Sun, Moon, Zap } from 'lucide-react';
import SciCalculator from '@/components/sci-calculator';

// Tab animation variants (fade up/down)
const tabVariants = {
  hidden: { opacity: 0, y: 20 },
  enter: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
  exit: { opacity: 0, y: -20, transition: { duration: 0.25, ease: 'easeIn' } },
};

const emptySubscribe = () => () => {};
function useHydrated() {
  return useSyncExternalStore(emptySubscribe, () => true, () => false);
}

export default function Home() {
  const [activeTab, setActiveTab] = useState('gauss');
  const [showCalc, setShowCalc] = useState(false);
  const { setTheme, resolvedTheme } = useTheme();
  const mounted = useHydrated();

  return (
    <div className="min-h-screen bg-background text-foreground relative">
      <ParticlesBg />
      
      {/* Sticky Header */}
      <header className="relative z-10 border-b border-[var(--glass-border)] bg-background/80 backdrop-blur-xl sticky top-0">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <motion.div
              className={`w-9 h-9 rounded-lg flex items-center justify-center cursor-pointer transition-shadow ${showCalc ? 'bg-gradient-to-br from-[#c026d3] to-[#ff00e5]' : 'bg-gradient-to-br from-[#00d4e6] via-[#c026d3] to-[#059669]'}`}
              onClick={() => setShowCalc((v) => !v)}
              data-calc-logo
              whileTap={{ scale: 0.9 }}
              title={showCalc ? 'Close calculator' : 'Open calculator'}
            >
              <Atom className={`w-5 h-5 text-white transition-transform ${showCalc ? 'rotate-180' : ''}`} />
            </motion.div>
            <div>
              <h1 className="text-lg md:text-xl font-bold glow-text-cyan">Numerical Methods Calculator</h1>
              <span className="text-xs text-muted-foreground hidden sm:inline">Advanced Scientific Computing</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {mounted && resolvedTheme && (
              <motion.button onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')} className="theme-toggle" whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} aria-label="Toggle theme">
                <AnimatePresence mode="wait">
                  {resolvedTheme === 'dark'
                    ? <motion.div key="sun" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}><Sun className="w-4 h-4 text-foreground" /></motion.div>
                    : <motion.div key="moon" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}><Moon className="w-4 h-4 text-foreground" /></motion.div>
                  }
                </AnimatePresence>
              </motion.button>
            )}
          </div>
        </div>
      </header>

      {showCalc && <SciCalculator onClose={() => setShowCalc(false)} />}

      {/* Main Tabs */}
      <main className="relative z-10 max-w-6xl mx-auto px-4 py-8">
        <Tabs defaultValue="gauss" onValueChange={setActiveTab} className="w-full">
          <TabsList className="w-full grid grid-cols-3 bg-[var(--inner-bg-3)] border border-[var(--glass-border)] rounded-xl p-1 mb-8 h-auto">
            <TabsTrigger value="gauss" className="data-[state=active]:bg-[#00d4e6]/15 data-[state=active]:text-[#00d4e6] rounded-lg py-3 px-2 text-sm font-medium text-muted-foreground">
              <Grid3X3 className="w-4 h-4 mr-2 shrink-0" />
              <span className="hidden sm:inline">Gauss Elimination</span><span className="sm:hidden">Gauss</span>
            </TabsTrigger>
            <TabsTrigger value="lagrange" className="data-[state=active]:bg-[#c026d3]/15 data-[state=active]:text-[#c026d3] rounded-lg py-3 px-2 text-sm font-medium text-muted-foreground">
              <TrendingUp className="w-4 h-4 mr-2 shrink-0" />
              <span className="hidden sm:inline">Lagrange Interpolation</span><span className="sm:hidden">Lagrange</span>
            </TabsTrigger>
            <Tabs value="taylor" className="data-[state=active]:bg-[#059669]/15 data-[state=active]:text-[#059669] rounded-lg py-3 px-2 text-sm font-medium text-muted-foreground">
              <Waves className="w-4 h-4 mr-2 shrink-0" />
              <span className="hidden sm:inline">Taylor Method</span><span className="sm:hidden">Taylor</span>
            </TabsTrigger>
          </TabsList>

          {['gauss', 'lagrange', 'taylor'].map((tab) => (
            <TabsContent key={tab} value={tab}>
              <AnimatePresence mode="wait">
                {activeTab === tab && (
                  <motion.div key={tab} variants={tabVariants} initial="hidden" animate="enter" exit="exit">
                    {/* Hero section with icon, title, description, feature badges */}
                    {/* Then render the calculator component */}
                    {tab === 'gauss' && <GaussCalculator />}
                    {tab === 'lagrange' && <LagrangeCalculator />}
                    {tab === 'taylor' && <TaylorCalculator />}
                  </motion.div>
                )}
              </AnimatePresence>
            </TabsContent>
          ))}
        </Tabs>
      </main>
    </div>
  );
}
```

Each tab hero section has:
- Large animated icon (64px, rounded-2xl, themed bg, icon-pulse animation)
- 3xl/4xl bold title with glow-text
- Description paragraph
- 3 feature badges with Zap icons in themed pill buttons

---

### STEP 10: Verify Build

Run `bun run build` to verify no TypeScript or build errors. Fix any issues before proceeding.

---

### KEY REQUIREMENTS TO NOT VIOLATE:

1. **Sci Calculator MUST use `createPortal`** to render to `document.body` — NOT inside any other component
2. **Sci Calculator MUST self-inject styles** via `<style dangerouslySetInnerHTML>` — NOT rely on globals.css
3. **Sci Calculator close uses `pointerdown` on document** — checks `boxRef.contains(target)` and `target.closest('[data-calc-logo]')`
4. **Logo button MUST have `data-calc-logo` attribute**
5. **All three calculators MUST have PartyPopEffect** with correct theme color
6. **All theme colors** use dual light/dark: `text-[#00d4e6] dark:text-neon-cyan` pattern
7. **globals.css must NOT have any `fc-*` or broken duplicate classes**
8. **No Prisma/database is needed** for this project — it's purely computational
9. **Test the floating calculator** — click logo to open, click outside to close, verify all functions work

---

## PROMPT END
