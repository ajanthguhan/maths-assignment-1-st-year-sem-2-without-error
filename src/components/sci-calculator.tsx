'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';

type Mode = 'deg' | 'rad';

/* ── Self-contained styles — injected via <style> tag to guarantee loading ── */
const CALC_STYLES = `
.sc-body{position:fixed;top:72px;left:16px;width:176px;z-index:99999;background:rgba(6,6,15,0.94);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border:1px solid rgba(0,240,255,0.15);border-radius:12px;overflow:hidden;box-shadow:0 0 15px rgba(0,240,255,0.12),0 0 30px rgba(255,0,229,0.05),0 6px 24px rgba(0,0,0,0.6);animation:scAppear .25s ease-out forwards,scFloat 4s ease-in-out .25s infinite;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:12px;pointer-events:auto;}
@keyframes scFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
@keyframes scAppear{0%{opacity:0;transform:translateY(-12px) scale(.92)}100%{opacity:1;transform:translateY(0) scale(1)}}
.sc-screen{position:relative;background:rgba(0,0,0,0.65);margin:6px 7px 0;padding:5px 8px 6px;border:1px solid rgba(0,240,255,0.06);border-bottom:2px solid rgba(0,240,255,0.04);overflow:hidden;border-radius:4px;}
.sc-scanline{position:absolute;inset:0;background:repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,240,255,0.008) 2px,rgba(0,240,255,0.008) 4px);pointer-events:none;z-index:2;}
.sc-screen-glow{position:absolute;bottom:0;left:0;right:0;height:50%;background:linear-gradient(to top,rgba(0,240,255,0.025),transparent);pointer-events:none;}
.sc-history{font-size:9px;color:#444466;text-align:right;min-height:12px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;position:relative;z-index:1;}
.sc-display{font-size:14px;font-weight:700;color:#00f0ff;text-shadow:0 0 6px rgba(0,240,255,0.5),0 0 12px rgba(0,240,255,0.12);text-align:right;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;min-height:18px;position:relative;z-index:1;}
.sc-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:3px;padding:5px 7px 7px;}
.sc-btn{display:flex;align-items:center;justify-content:center;height:28px;border-radius:8px;border:1px solid rgba(255,255,255,0.06);background:rgba(255,255,255,0.04);color:#9999bb;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:11px;font-weight:600;cursor:pointer;transition:all .15s ease;user-select:none;-webkit-tap-highlight-color:transparent;padding:0;outline:none;}
.sc-btn:hover{background:rgba(255,255,255,0.08);border-color:rgba(255,255,255,0.1);}
.sc-btn:active{transform:scale(0.92);}
.sc-num{color:#d0d0ee;font-size:13px;font-weight:700;background:rgba(255,255,255,0.06);}
.sc-num:hover{background:rgba(255,255,255,0.1);}
.sc-fn{color:#c084fc;font-size:10px;background:rgba(192,132,252,0.08);border-color:rgba(192,132,252,0.1);}
.sc-fn:hover{background:rgba(192,132,252,0.15);border-color:rgba(192,132,252,0.2);}
.sc-op{color:#00f0ff;font-size:14px;font-weight:700;background:rgba(0,240,255,0.08);border-color:rgba(0,240,255,0.1);text-shadow:0 0 5px rgba(0,240,255,0.3);}
.sc-op:hover{background:rgba(0,240,255,0.15);border-color:rgba(0,240,255,0.2);box-shadow:0 0 10px rgba(0,240,255,0.15);}
.sc-clear{color:#ff00e5;font-size:11px;font-weight:700;background:rgba(255,0,229,0.08);border-color:rgba(255,0,229,0.1);}
.sc-clear:hover{background:rgba(255,0,229,0.15);border-color:rgba(255,0,229,0.2);}
.sc-eq{color:#06060f;font-weight:800;font-size:14px;background:linear-gradient(135deg,#00f0ff 0%,#00cc99 100%);border:none;border-radius:8px;box-shadow:0 0 8px rgba(0,240,255,0.2);text-shadow:none;}
.sc-eq:hover{box-shadow:0 0 14px rgba(0,240,255,0.35);}
.sc-const{color:#ffd700;font-weight:700;font-size:12px;background:rgba(255,215,0,0.06);border-color:rgba(255,215,0,0.1);text-shadow:0 0 4px rgba(255,215,0,0.3);}
.sc-const:hover{background:rgba(255,215,0,0.12);border-color:rgba(255,215,0,0.2);}
.sc-mode{color:#ffd700;font-size:10px;font-weight:700;background:rgba(255,215,0,0.04);border:1px dashed rgba(255,215,0,0.2);}
.sc-mode:hover{background:rgba(255,215,0,0.1);}
.sc-paren{color:#8888aa;font-size:13px;font-weight:700;}
.sc-shift{color:#555577;font-size:11px;}
.sc-shift:hover{color:#ff00e5;}
.sc-shift-on{color:#ff00e5;background:rgba(255,0,229,0.1);border-color:rgba(255,0,229,0.2);text-shadow:0 0 5px rgba(255,0,229,0.4);}
`;

interface CalcState {
  display: string;
  history: string;
  mode: Mode;
  shift: boolean;
  justEvaluated: boolean;
}

const INITIAL: CalcState = {
  display: '0',
  history: '',
  mode: 'deg',
  shift: false,
  justEvaluated: false,
};

/* ── Safe expression evaluator ── */
function safeEval(expr: string, mode: Mode): string {
  try {
    let e = expr
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/−/g, '-')
      .replace(/π/g, `(${Math.PI})`)
      .replace(/e(?![xpπd])/g, `(${Math.E})`);

    e = e.replace(/asin\(/g, 'Math.asin(');
    e = e.replace(/acos\(/g, 'Math.acos(');
    e = e.replace(/atan\(/g, 'Math.atan(');
    e = e.replace(/sinh\(/g, 'Math.sinh(');
    e = e.replace(/cosh\(/g, 'Math.cosh(');
    e = e.replace(/tanh\(/g, 'Math.tanh(');

    if (mode === 'deg') {
      e = e.replace(/(?<![aA])sin\(/g, '__sinD(');
      e = e.replace(/(?<![aA])cos\(/g, '__cosD(');
      e = e.replace(/(?<![aA])tan\(/g, '__tanD(');
    } else {
      e = e.replace(/(?<![aA])sin\(/g, 'Math.sin(');
      e = e.replace(/(?<![aA])cos\(/g, 'Math.cos(');
      e = e.replace(/(?<![aA])tan\(/g, 'Math.tan(');
    }

    e = e.replace(/ln\(/g, 'Math.log(');
    e = e.replace(/log\(/g, 'Math.log10(');
    e = e.replace(/√\(/g, 'Math.sqrt(');
    e = e.replace(/cbrt\(/g, 'Math.cbrt(');
    e = e.replace(/exp\(/g, 'Math.exp(');
    e = e.replace(/(\d+)!/g, '__fact($1)');
    e = e.replace(/\^/g, '**');

    const scope: Record<string, unknown> = {
      Math,
      __sinD: (x: number) => Math.sin((x * Math.PI) / 180),
      __cosD: (x: number) => Math.cos((x * Math.PI) / 180),
      __tanD: (x: number) => Math.tan((x * Math.PI) / 180),
      __fact: (n: number) => {
        if (n < 0) return NaN;
        if (n > 170) return Infinity;
        let r = 1;
        for (let i = 2; i <= n; i++) r *= i;
        return r;
      },
    };

    const keys = Object.keys(scope);
    const vals = Object.values(scope);
    const f = new Function(...keys, `"use strict"; return (${e});`);
    const result = f(...vals);
    if (typeof result !== 'number' || !Number.isFinite(result)) return 'Error';
    const str = parseFloat(result.toPrecision(12)).toString();
    return str.length > 20 ? result.toExponential(8) : str;
  } catch {
    return 'Error';
  }
}

function fact(n: number): number {
  if (n < 0 || n > 170 || !Number.isInteger(n)) return NaN;
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

/* ══════════════════════════════════════════════
   CALCULATOR COMPONENT
   ══════════════════════════════════════════════ */
export default function SciCalculator({ onClose }: { onClose: () => void }) {
  const [calc, setCalc] = useState<CalcState>(INITIAL);
  const [mounted, setMounted] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => { setMounted(true); }, []);

  /*
   * OUTSIDE CLICK — close when clicking/tapping anywhere except:
   *   1. Inside the calculator (boxRef contains the target)
   *   2. The logo (data-calc-logo attribute)
   *
   * Uses "pointerdown" for reliable cross-device support (mouse + touch).
   * The logo toggle (onClick) still fires after this and handles the
   * open/close state, so logo clicks are intentionally skipped here.
   */
  useEffect(() => {
    const handler = (e: PointerEvent) => {
      const target = e.target as HTMLElement;
      if (boxRef.current?.contains(target)) return;
      if (target.closest('[data-calc-logo]')) return;
      onCloseRef.current();
    };
    document.addEventListener('pointerdown', handler);
    return () => document.removeEventListener('pointerdown', handler);
  }, []);

  /* ── CALCULATOR LOGIC (single display string, no split) ── */

  const digit = useCallback((v: string) => {
    setCalc(p => {
      if (p.justEvaluated && /[0-9]/.test(v))
        return { ...p, display: v, history: p.display + ' =', justEvaluated: false, shift: false };
      if (p.justEvaluated && v === '.')
        return { ...p, display: '0.', history: p.display + ' =', justEvaluated: false, shift: false };
      if (p.display === '0' && /[0-9]/.test(v))
        return { ...p, display: v, shift: false };
      if (p.display === 'Error')
        return { ...p, display: v, history: '', justEvaluated: false, shift: false };
      return { ...p, display: p.display + v, shift: false };
    });
  }, []);

  const func = useCallback((name: string) => {
    setCalc(p => {
      const val = p.justEvaluated ? name + '(' + p.display
               : (p.display === '0' || p.display === 'Error') ? name + '('
               : p.display + name + '(';
      return { ...p, display: val, justEvaluated: false, shift: false };
    });
  }, []);

  const evaluate = useCallback(() => {
    setCalc(p => {
      if (!p.display || p.display === '0') return p;
      const result = safeEval(p.display, p.mode);
      return { ...p, display: result, history: p.display + ' =', justEvaluated: true, shift: false };
    });
  }, []);

  const oper = useCallback((o: string) => {
    setCalc(p => {
      if (p.justEvaluated)
        return { ...p, display: p.display + o, justEvaluated: false, shift: false };
      const last = p.display.slice(-1);
      if (/[+\-×÷^(]/.test(last))
        return { ...p, display: p.display.slice(0, -1) + o, shift: false };
      return { ...p, display: p.display + o, shift: false };
    });
  }, []);

  const backspace = useCallback(() => {
    setCalc(p => {
      if (p.justEvaluated || p.display === 'Error')
        return { ...p, display: '0', justEvaluated: false };
      return { ...p, display: p.display.slice(0, -1) || '0' };
    });
  }, []);

  const clearAll = useCallback(() => setCalc(INITIAL), []);
  const toggleMode = useCallback(() => setCalc(p => ({ ...p, mode: p.mode === 'deg' ? 'rad' : 'deg' })), []);
  const toggleShift = useCallback(() => setCalc(p => ({ ...p, shift: !p.shift })), []);

  const paren = useCallback((ch: string) => {
    setCalc(p => ({
      ...p,
      display: p.justEvaluated || p.display === '0' || p.display === 'Error' ? ch : p.display + ch,
      justEvaluated: false,
    }));
  }, []);

  const constant = useCallback((val: string) => {
    setCalc(p => ({
      ...p,
      display: p.justEvaluated || p.display === '0' || p.display === 'Error' ? val : p.display + val,
      justEvaluated: false, shift: false,
    }));
  }, []);

  /* Auto-evaluate: store the numeric result in display for chaining */
  const reciprocal = useCallback(() => {
    setCalc(p => {
      const v = parseFloat(p.display);
      if (isNaN(v) || v === 0) return { ...p, display: 'Error', justEvaluated: false };
      const r = parseFloat((1 / v).toPrecision(12)).toString();
      return { ...p, display: r, history: '1/(' + p.display + ') = ' + r, justEvaluated: true };
    });
  }, []);

  const square = useCallback(() => {
    setCalc(p => {
      const v = parseFloat(p.display);
      if (isNaN(v)) return p;
      const r = parseFloat((v * v).toPrecision(12)).toString();
      return { ...p, display: r, history: p.display + '² = ' + r, justEvaluated: true };
    });
  }, []);

  const calcFact = useCallback(() => {
    setCalc(p => {
      const r = fact(parseFloat(p.display));
      const s = isNaN(r) ? 'Error' : parseFloat(r.toPrecision(12)).toString();
      return { ...p, display: s, history: p.display + '! = ' + s, justEvaluated: true };
    });
  }, []);

  const toggleSign = useCallback(() => {
    setCalc(p => {
      if (p.display === '0' || p.display === 'Error') return p;
      return { ...p, display: p.display.startsWith('−') ? p.display.slice(1) : '−' + p.display };
    });
  }, []);

  const percent = useCallback(() => {
    setCalc(p => {
      const v = parseFloat(p.display);
      if (isNaN(v)) return p;
      const r = parseFloat((v / 100).toPrecision(12)).toString();
      return { ...p, display: r, history: p.display + '% = ' + r, justEvaluated: true };
    });
  }, []);

  /* ── Keyboard support ── */
  useEffect(() => {
    const handler = (ev: KeyboardEvent) => {
      if (!boxRef.current) return;
      const k = ev.key;
      if (/^[0-9]$/.test(k)) { digit(k); return; }
      if (k === '.') { digit('.'); return; }
      if (k === '+') { oper('+'); return; }
      if (k === '-') { oper('−'); return; }
      if (k === '*') { oper('×'); return; }
      if (k === '/') { ev.preventDefault(); oper('÷'); return; }
      if (k === '%') { percent(); return; }
      if (k === '^') { oper('^'); return; }
      if (k === '(' || k === ')') { paren(k); return; }
      if (k === 'Enter' || k === '=') { ev.preventDefault(); evaluate(); return; }
      if (k === 'Backspace') { backspace(); return; }
      if (k === 'Escape' || k === 'Delete') { clearAll(); return; }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [digit, oper, percent, paren, evaluate, backspace, clearAll]);

  /* ── Render ── */
  const sh = calc.shift;
  const displayText = calc.display.length > 22 ? '…' + calc.display.slice(-18) : calc.display;

  if (!mounted) return null;

  const btn = (label: string, extraClass: string, handler: () => void, colSpan?: number) => (
    <button
      onClick={handler}
      className={`sc-btn ${extraClass}`}
      style={colSpan ? { gridColumn: 'span ' + colSpan } : undefined}
    >
      {label}
    </button>
  );

  return createPortal(
    <>
      {/* Inject styles directly — guaranteed to load regardless of CSS bundling */}
      <style dangerouslySetInnerHTML={{ __html: CALC_STYLES }} />
      <div ref={boxRef} className="sc-body">
        {/* CRT Screen */}
        <div className="sc-screen">
          <div className="sc-scanline" />
          <div className="sc-screen-glow" />
          <div className="sc-history">{calc.history}</div>
          <div className="sc-display">{displayText}</div>
        </div>

        {/* 4-column button grid */}
        <div className="sc-grid">
          {btn(sh ? '2nd' : '⇧', sh ? 'sc-shift-on' : 'sc-shift', toggleShift)}
          {btn(calc.mode, 'sc-mode', toggleMode)}
          {btn(sh ? 'sin⁻¹' : 'sin', 'sc-fn', () => func(sh ? 'asin' : 'sin'))}
          {btn(sh ? 'cos⁻¹' : 'cos', 'sc-fn', () => func(sh ? 'acos' : 'cos'))}

          {btn(sh ? 'tan⁻¹' : 'tan', 'sc-fn', () => func(sh ? 'atan' : 'tan'))}
          {btn(sh ? '10ˣ' : 'log', 'sc-fn', () => func(sh ? '10^(' : 'log'))}
          {btn(sh ? 'eˣ' : 'ln', 'sc-fn', () => func(sh ? 'exp' : 'ln'))}
          {btn('√', 'sc-fn', () => func('√'))}

          {btn('x²', 'sc-fn', square)}
          {btn(sh ? 'x³' : 'xʸ', 'sc-fn', () => { if (sh) func('cbrt'); else oper('^'); })}
          {btn('n!', 'sc-fn', calcFact)}
          {btn('1/x', 'sc-fn', reciprocal)}

          {btn('π', 'sc-const', () => constant('π'))}
          {btn('e', 'sc-const', () => constant('e'))}
          {btn('(', 'sc-paren', () => paren('('))}
          {btn(')', 'sc-paren', () => paren(')'))}

          {btn('7', 'sc-num', () => digit('7'))}
          {btn('8', 'sc-num', () => digit('8'))}
          {btn('9', 'sc-num', () => digit('9'))}
          {btn('÷', 'sc-op', () => oper('÷'))}

          {btn('4', 'sc-num', () => digit('4'))}
          {btn('5', 'sc-num', () => digit('5'))}
          {btn('6', 'sc-num', () => digit('6'))}
          {btn('×', 'sc-op', () => oper('×'))}

          {btn('1', 'sc-num', () => digit('1'))}
          {btn('2', 'sc-num', () => digit('2'))}
          {btn('3', 'sc-num', () => digit('3'))}
          {btn('−', 'sc-op', () => oper('−'))}

          {btn('.', 'sc-num', () => digit('.'))}
          {btn('0', 'sc-num', () => digit('0'))}
          {btn('%', 'sc-fn', percent)}
          {btn('+', 'sc-op', () => oper('+'))}

          {btn('±', 'sc-num', toggleSign)}
          {btn('C', 'sc-clear', clearAll)}
          {btn('⌫', 'sc-clear', backspace)}
          {btn('＝', 'sc-eq', evaluate)}
        </div>
      </div>
    </>,
    document.body
  );
}
