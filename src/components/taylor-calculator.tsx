'use client';

import { useState, useCallback, useMemo } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Accordion, AccordionItem, AccordionTrigger, AccordionContent,
} from '@/components/ui/accordion';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { Separator } from '@/components/ui/separator';
import {
  Calculator, Play, FlaskConical, Trash2, CheckCircle, AlertTriangle, ChevronDown,
  BookOpen, Info, Zap, TrendingUp, BarChart3, Copy, GitCompareArrows, Activity,
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import AnimatedNumber from '@/components/animated-number';
import PartyPopEffect from '@/components/party-pop-effect';
import { fireConfetti } from '@/lib/confetti';

interface TaylorTerms { yPrime: number; yDoublePrime: number; yTriplePrime: number; yFourthPrime: number; term1: number; term2: number; term3: number; term4: number; deltaY: number; }
interface TaylorStep { title: string; description: string; terms?: TaylorTerms; }
interface TaylorTableRow { step: number; x: number; y: number; yPrime: number; yDoublePrime: number; yTriplePrime: number; yFourthPrime: number; }
interface TaylorResult { steps: TaylorStep[]; table: TaylorTableRow[]; finalX: number; finalY: number; x0: number; y0: number; h: number; target: number; iterations: number; lastTermMagnitude: number; }

function fmt(n: number, d: number = 6): string { return parseFloat(n.toFixed(d)).toString(); }


function getAnalyticalSolution(fExpr: string, x0: number, y0: number, xTarget: number): { exact: number; label: string } | null {
  const f = fExpr.trim().toLowerCase().replace(/\s+/g, '');
  if (f === 'y') return { exact: y0 * Math.exp(xTarget - x0), label: 'y = y₀·e^(x−x₀)' };
  if (f === '-y') return { exact: y0 * Math.exp(-(xTarget - x0)), label: 'y = y₀·e^(−(x−x₀))' };
  if (f === 'x+y') { const c = y0 + x0 + 1; return { exact: -xTarget - 1 + c * Math.exp(xTarget - x0), label: 'y = −x−1 + C·e^(x−x₀)' }; }
  if (f === 'x*y') return { exact: y0 * Math.exp((xTarget * xTarget - x0 * x0) / 2), label: 'y = y₀·e^(x²/2 − x₀²/2)' };
  if (f === 'x-y') { const c = (y0 - x0 + 1) * Math.exp(x0); return { exact: xTarget - 1 + c * Math.exp(-xTarget), label: 'y = x−1 + C·e^(−x)' }; }
  return null;
}

// Client-side safe eval for Euler method
function safeEvalClient(expr: string, x: number, y: number): number {
  try {
    let e = expr.replace(/\^/g, '**');
    e = e.replace(/\bsqrt\b/g, 'Math.sqrt').replace(/\bexp\b/g, 'Math.exp').replace(/\bsin\b/g, 'Math.sin').replace(/\bcos\b/g, 'Math.cos').replace(/\btan\b/g, 'Math.tan').replace(/\blog\b/g, 'Math.log').replace(/\babs\b/g, 'Math.abs').replace(/\bpi\b/gi, 'Math.PI');
    e = e.replace(/(?<![.\w])e(?![.\w])/g, 'Math.E');
    const ns: Record<string, unknown> = { x, y, Math, sin: Math.sin, cos: Math.cos, tan: Math.tan, exp: Math.exp, log: Math.log, sqrt: Math.sqrt, abs: Math.abs, pi: Math.PI, e: Math.E };
    const fn = new Function(...Object.keys(ns), `return (${e});`);
    const result = fn(...Object.values(ns));
    if (typeof result !== 'number' || !Number.isFinite(result)) return 0;
    return result;
  } catch { return 0; }
}

export default function TaylorCalculator() {
  const [fExpr, setFExpr] = useState('');
  const [x0, setX0] = useState('');
  const [y0, setY0] = useState('');
  const [h, setH] = useState('');
  const [xTarget, setXTarget] = useState('');
  const [results, setResults] = useState<TaylorResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [celebrating, setCelebrating] = useState(false);
  const [partyTrigger, setPartyTrigger] = useState(false);
  const [partyKey, setPartyKey] = useState(0);

  const loadExample1 = () => { setFExpr('y'); setX0('0'); setY0('1'); setH('0.1'); setXTarget('1'); setResults(null); setError(''); };
  const loadExample2 = () => { setFExpr('x+y'); setX0('0'); setY0('1'); setH('0.1'); setXTarget('0.5'); setResults(null); setError(''); };
  const loadExample3 = () => { setFExpr('x*y'); setX0('0'); setY0('2'); setH('0.1'); setXTarget('1'); setResults(null); setError(''); };
  const loadExample4 = () => { setFExpr('sin(x)+y'); setX0('0'); setY0('1'); setH('0.1'); setXTarget('1'); setResults(null); setError(''); };
  const loadExample5 = () => { setFExpr('x^2+y'); setX0('0'); setY0('0'); setH('0.1'); setXTarget('1'); setResults(null); setError(''); };
  const loadExample6 = () => { setFExpr('-y'); setX0('0'); setY0('1'); setH('0.1'); setXTarget('2'); setResults(null); setError(''); };
  const loadExample7 = () => { setFExpr('x-y'); setX0('0'); setY0('1'); setH('0.1'); setXTarget('1'); setResults(null); setError(''); };
  const loadExample8 = () => { setFExpr('exp(x)+y'); setX0('0'); setY0('0'); setH('0.1'); setXTarget('1'); setResults(null); setError(''); };

  const clearAll = () => { setFExpr(''); setX0(''); setY0(''); setH(''); setXTarget(''); setResults(null); setError(''); };

  const calculate = async () => {
    if (!fExpr.trim()) { setError('Please enter f(x,y).'); return; }
    if (!x0 || !y0 || !h || !xTarget) { setError('Please fill in all parameter fields.'); return; }
    setLoading(true); setError('');
    try {
      const res = await fetch('/api/taylor', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ f: fExpr, x0: parseFloat(x0), y0: parseFloat(y0), h: parseFloat(h), x_target: parseFloat(xTarget) }) });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Calculation failed'); setResults(null); }
      else {
        setResults(data);
        try { fireConfetti('green'); } catch {}
        setCelebrating(true);
        setPartyKey((k) => k + 1);
        setPartyTrigger(true);
        setTimeout(() => setCelebrating(false), 1200);
        setTimeout(() => setPartyTrigger(false), 1800);
      }
    } catch { setError('Network error.'); setResults(null); }
    finally { setLoading(false); }
  };

  const copyResult = useCallback(() => {
    if (!results) return;
    navigator.clipboard.writeText(`y(${fmt(results.finalX, 4)}) = ${fmt(results.finalY, 10)}`).then(() => toast.success('Result copied!'));
  }, [results]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); calculate(); }
  }, []);

  const analytical = results ? getAnalyticalSolution(fExpr, results.x0, results.y0, results.target) : null;
  const numericalError = analytical ? Math.abs(results!.finalY - analytical.exact) : null;

  // Euler method — computed client-side
  const eulerData = useMemo(() => {
    if (!results) return null;
    const { x0: ex0, y0: ey0, h: eh, target: et } = results;
    let ex = ex0, ey = ey0;
    const absH = Math.abs(eh);
    const dir = et > ex0 ? 1 : -1;
    const stepH = absH * dir;
    const eulerSteps: { step: number; x: number; taylorY: number; eulerY: number; diff: number }[] = [];
    eulerSteps.push({ step: 0, x: ex, taylorY: results.table[0]?.y ?? ey0, eulerY: ey, diff: Math.abs((results.table[0]?.y ?? ey0) - ey) });

    let iter = 0;
    const maxIter = 10000;
    while ((dir === 1 && ex < et - absH * 0.001) || (dir === -1 && ex > et + absH * 0.001)) {
      iter++;
      if (iter > maxIter) break;
      const fy = safeEvalClient(fExpr, ex, ey);
      ey = ey + stepH * fy;
      ex = ex + stepH;
      if (!Number.isFinite(ey)) break;
      // Find corresponding Taylor y
      const taylorRow = results.table.find(r => Math.abs(r.x - ex) < absH * 0.01);
      const taylorY = taylorRow ? taylorRow.y : NaN;
      eulerSteps.push({ step: iter, x: parseFloat(ex.toFixed(10)), taylorY: parseFloat(taylorY.toFixed(10)), eulerY: parseFloat(ey.toFixed(10)), diff: parseFloat(Math.abs(taylorY - ey).toFixed(10)) });
    }

    return eulerSteps;
  }, [results, fExpr]);

  // Error accumulation chart data
  const errorChartData = useMemo(() => {
    if (!results) return [];
    return results.table.map((row, i) => {
      const errEst = Math.abs(row.yFourthPrime) * Math.pow(results.h, 4) / 24;
      return { iteration: row.step, error: parseFloat(errEst.toExponential(2)), errorAbs: errEst };
    }).filter(d => Number.isFinite(d.errorAbs));
  }, [results]);

  const taylorMoreAccurate = eulerData && eulerData.length > 1
    ? eulerData[eulerData.length - 1].diff >= 0
      ? (analytical ? Math.abs(results!.finalY - analytical.exact) <= Math.abs(eulerData[eulerData.length - 1].eulerY - analytical.exact) : true)
      : true
    : null;

  return (
    <div className="space-y-6" onKeyDown={handleKeyDown}>
      <PartyPopEffect key={`party-${partyKey}`} trigger={partyTrigger} theme="green" />
      {/* Theory Card */}
      <div className="glass-card p-6 glow-green">
        <div className="relative z-10">
        <div className="flex items-center gap-3 mb-4">
          <BookOpen className="w-5 h-5 text-[#059669] dark:text-neon-green" />
          <h3 className="text-lg font-semibold text-[#059669] dark:text-neon-green">Theory & Formulas</h3>
        </div>
        <div className="space-y-3">
          <div className="formula-box text-[#059669] dark:text-neon-green" style={{ '--current-accent': '#059669' } as React.CSSProperties}>
            <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wider">Taylor Expansion</p>
            <p>y(x+h) = y + h·y&apos; + (h²/2!)·y&apos;&apos; + (h³/3!)·y&apos;&apos;&apos; + (h⁴/4!)·y&apos;&apos;&apos;&apos;</p>
          </div>
        </div>
        </div>
      </div>

      {/* Calculator Card */}
      <div className="glass-card p-6 glow-green">
        <div className="relative z-10">
        <div className="flex items-center gap-3 mb-5">
          <Calculator className="w-5 h-5 text-[#059669] dark:text-neon-green" />
          <h3 className="text-lg font-semibold text-[#059669] dark:text-neon-green">Calculator</h3>
        </div>
        <div className="mb-5">
          <Label className="text-sm text-muted-foreground mb-2 block">f(x, y)</Label>
          <Input type="text" value={fExpr} onChange={(e) => setFExpr(e.target.value)} placeholder="e.g. x+y, x*y, sin(x)+y" className="bg-[var(--input-bg)] border-[var(--glass-border)] focus:border-[#059669] dark:focus:border-neon-green text-foreground font-mono transition-colors duration-300" />
        </div>
        <div className="mb-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div><Label className="text-sm text-muted-foreground mb-2 block">x₀</Label><Input type="number" step="any" value={x0} onChange={(e) => setX0(e.target.value)} placeholder="0" className="bg-[var(--input-bg)] border-[var(--glass-border)] focus:border-[#059669] dark:focus:border-neon-green text-foreground font-mono transition-colors duration-300" /></div>
          <div><Label className="text-sm text-muted-foreground mb-2 block">y₀</Label><Input type="number" step="any" value={y0} onChange={(e) => setY0(e.target.value)} placeholder="1" className="bg-[var(--input-bg)] border-[var(--glass-border)] focus:border-[#059669] dark:focus:border-neon-green text-foreground font-mono transition-colors duration-300" /></div>
          <div><Label className="text-sm text-muted-foreground mb-2 block">h</Label><Input type="number" step="any" value={h} onChange={(e) => setH(e.target.value)} placeholder="0.1" className="bg-[var(--input-bg)] border-[var(--glass-border)] focus:border-[#059669] dark:focus:border-neon-green text-foreground font-mono transition-colors duration-300" /></div>
          <div><Label className="text-sm text-muted-foreground mb-2 block">Target x</Label><Input type="number" step="any" value={xTarget} onChange={(e) => setXTarget(e.target.value)} placeholder="0.5" className="bg-[var(--input-bg)] border-[var(--glass-border)] focus:border-[#059669] dark:focus:border-neon-green text-foreground font-mono transition-colors duration-300" /></div>
        </div>

        <div className="mb-5">
          <div className="flex items-center gap-2 mb-3"><FlaskConical className="w-4 h-4 text-[#059669] dark:text-neon-green" /><Label className="text-sm text-muted-foreground">Example ODEs</Label></div>
          <div className="flex flex-wrap gap-2">
            {[
              { label: "f=y (eˣ)", fn: loadExample1 }, { label: "f=x+y", fn: loadExample2 },
              { label: "f=x*y", fn: loadExample3 }, { label: "f=sin(x)+y", fn: loadExample4 },
              { label: "f=x²+y", fn: loadExample5 }, { label: "f=−y", fn: loadExample6 },
              { label: "f=x−y", fn: loadExample7 }, { label: "f=exp(x)+y", fn: loadExample8 },
            ].map((ex, idx) => (
              <div key={idx}>
                <Button onClick={ex.fn} variant="outline" size="sm" className="bg-[var(--inner-bg-3)] border-[#059669]/20 hover:bg-[#059669]/10 hover:border-[#059669]/40 dark:border-neon-green/20 dark:hover:bg-neon-green/10 dark:hover:border-neon-green/40 text-foreground text-xs gap-1.5 transition-colors duration-300 cursor-pointer">
                  <Zap className="w-3 h-3 text-[#059669] dark:text-neon-green" />{ex.label}
                </Button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button onClick={clearAll} variant="outline" className="bg-[var(--inner-bg-3)] border-[var(--glass-border)] hover:bg-[var(--inner-bg-2)] text-foreground gap-2 transition-colors duration-300"><Trash2 className="w-4 h-4" />Clear</Button>
          <Button onClick={calculate} disabled={loading} className={`bg-[#059669]/20 dark:bg-neon-green/20 text-[#059669] dark:text-neon-green border border-[#059669]/30 dark:border-neon-green/30 hover:bg-[#059669]/30 dark:hover:bg-neon-green/30 gap-2 btn-glow-green transition-colors duration-300 relative overflow-visible ${loading ? 'pulse-ring' : ''} ${celebrating ? 'btn-party-wobble btn-party-pop btn-party-ring btn-party-border btn-party-rainbow' : ''}`}>{loading ? <span className="animate-pulse">Computing...</span> : <><Play className="w-4 h-4" />Calculate</>}</Button>
        </div>
        {error && <div className="mt-4 flex items-center gap-2 text-red-400 text-sm p-3 rounded-lg bg-red-500/10 border border-red-500/20"><AlertTriangle className="w-4 h-4 shrink-0" />{error}</div>}
        </div>
      </div>

      {/* Supported Functions */}
      <div className="glass-card p-6">
        <div className="flex items-center gap-3 mb-4"><BookOpen className="w-5 h-5 text-[#059669] dark:text-neon-green" /><h3 className="text-lg font-semibold text-[#059669] dark:text-neon-green">Supported Functions</h3></div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
          {[
            { name: 'sin(x)', desc: 'Sine' }, { name: 'cos(x)', desc: 'Cosine' }, { name: 'tan(x)', desc: 'Tangent' },
            { name: 'exp(x)', desc: 'eˣ' }, { name: 'log(x)', desc: 'ln(x)' }, { name: 'sqrt(x)', desc: '√x' },
            { name: 'x^2', desc: 'Power' }, { name: 'x*y', desc: 'Multiplication' },
          ].map((fn) => (
            <div key={fn.name} className="bg-[var(--inner-bg-3)] border border-[var(--glass-border)] rounded-lg p-2.5 transition-colors duration-300">
              <p className="text-sm font-bold font-mono text-[#059669] dark:text-neon-green">{fn.name}</p>
              <p className="text-xs text-muted-foreground">{fn.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Results */}
      {results && (
        <div className="space-y-6">
          {/* Final Answer */}
            <div className="glass-card p-6 glow-green animate-result-reveal">
              <div className="relative z-10">
              <div className="flex items-center gap-3 mb-4">
                <CheckCircle className="w-5 h-5 text-[#059669] dark:text-neon-green" />
                <h3 className="text-lg font-semibold text-[#059669] dark:text-neon-green">Result</h3>
                <Button onClick={copyResult} variant="ghost" size="sm" className="ml-auto gap-1.5 text-muted-foreground hover:text-[#059669] dark:hover:text-neon-green cursor-pointer"><Copy className="w-3.5 h-3.5" />Copy</Button>
              </div>
              <div className="bg-[var(--inner-bg-3)] border border-[#059669]/30 dark:border-neon-green/30 rounded-lg p-5 text-center transition-colors duration-300">
                <p className="text-sm text-muted-foreground mb-1 font-mono">y({fmt(results.finalX, 4)}) =</p>
                <AnimatedNumber value={results.finalY} decimals={10} className="text-3xl font-bold text-[#059669] dark:text-neon-green glow-text-green font-mono animate-glow-pulse" />
                <div className="mt-3 flex justify-center gap-4 text-xs text-muted-foreground">
                  <span>Iterations: {results.iterations}</span><span>h = {fmt(results.h, 6)}</span>
                </div>
              </div>
              </div>
            </div>

          {/* Progress */}
          <div className="glass-card p-4">
            <div className="flex items-center gap-3 mb-2"><BarChart3 className="w-4 h-4 text-[#059669] dark:text-neon-green" /><span className="text-sm font-medium text-[#059669] dark:text-neon-green">Computation Progress</span></div>
            <div className="w-full bg-[var(--inner-bg-3)] rounded-full h-3 border border-[var(--glass-border)] overflow-hidden transition-colors duration-300">
              <div className="h-full rounded-full bg-gradient-to-r from-[#059669] to-[#00cc6a] dark:from-neon-green dark:to-[#00ff88]" />
            </div>
          </div>

          {/* Euler Method Comparison */}
          {eulerData && eulerData.length > 1 && (
            <div className="glass-card p-6">
              <div className="flex items-center gap-3 mb-4">
                <GitCompareArrows className="w-5 h-5 text-[#d4a800] dark:text-neon-gold" />
                <h3 className="text-lg font-semibold text-[#d4a800] dark:text-neon-gold">Euler Method Comparison</h3>
                {taylorMoreAccurate !== null && (
                  <Badge variant="outline" className={`text-xs ${taylorMoreAccurate ? 'border-[#059669]/30 dark:border-neon-green/30 text-[#059669] dark:text-neon-green' : 'border-[#d4a800]/30 dark:border-neon-gold/30 text-[#d4a800] dark:text-neon-gold'}`}>
                    {taylorMoreAccurate ? '✓ Taylor more accurate' : '⚠ Euler more accurate'}
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground mb-4">Euler: y(n+1) = y(n) + h · f(x(n), y(n)) — First-order method compared with 4th-order Taylor.</p>
              <div className="overflow-x-auto max-h-64 overflow-y-auto rounded-lg border border-[var(--glass-border)] transition-colors duration-300">
                <Table>
                  <TableHeader><TableRow className="border-b-[var(--glass-border)] hover:bg-transparent">
                    <TableHead className="text-[#d4a800] dark:text-neon-gold font-mono text-xs">Step</TableHead>
                    <TableHead className="text-[#d4a800] dark:text-neon-gold font-mono text-xs">x</TableHead>
                    <TableHead className="text-[#059669] dark:text-neon-green font-mono text-xs">Taylor y</TableHead>
                    <TableHead className="text-[#c026d3] dark:text-neon-magenta font-mono text-xs">Euler y</TableHead>
                    <TableHead className="text-foreground font-mono text-xs">|Diff|</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {eulerData.slice(0, 50).map((row) => (
                      <TableRow key={`euler-${row.step}`} className="border-b-[var(--glass-border)] hover:bg-[var(--inner-bg-3)] transition-colors duration-300">
                        <TableCell className="font-mono text-xs text-muted-foreground">{row.step}</TableCell>
                        <TableCell className="font-mono text-xs text-foreground">{fmt(row.x, 6)}</TableCell>
                        <TableCell className="font-mono text-xs text-[#059669] dark:text-neon-green">{Number.isFinite(row.taylorY) ? fmt(row.taylorY, 8) : '—'}</TableCell>
                        <TableCell className="font-mono text-xs text-[#c026d3] dark:text-neon-magenta">{fmt(row.eulerY, 8)}</TableCell>
                        <TableCell className="font-mono text-xs text-foreground">{Number.isFinite(row.diff) ? fmt(row.diff, 8) : '—'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {/* Error Accumulation Chart */}
          {errorChartData.length > 1 && (
            <div className="glass-card p-6">
              <div className="flex items-center gap-3 mb-4">
                <Activity className="w-5 h-5 text-[#c026d3] dark:text-neon-magenta" />
                <h3 className="text-lg font-semibold text-[#c026d3] dark:text-neon-magenta">Error Accumulation</h3>
              </div>
              <p className="text-xs text-muted-foreground mb-3">Estimated truncation error per iteration: |h⁴/24 · y&apos;&apos;&apos;&apos;|</p>
              <div className="bg-[var(--inner-bg-3)] rounded-lg p-2 border border-[var(--glass-border)]" style={{ height: 280 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={errorChartData} margin={{ top: 20, right: 30, bottom: 20, left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                    <XAxis dataKey="iteration" stroke="#666688" tick={{ fill: '#666688', fontSize: 11 }} label={{ value: 'Iteration', position: 'insideBottom', offset: -10, fill: '#666688', fontSize: 12 }} />
                    <YAxis stroke="#666688" tick={{ fill: '#666688', fontSize: 11 }} label={{ value: 'Error', angle: -90, position: 'insideLeft', offset: 10, fill: '#666688', fontSize: 12 }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ paddingTop: '10px' }} formatter={(v: string) => <span className="text-xs text-muted-foreground">{v}</span>} />
                    <Line type="monotone" dataKey="errorAbs" name="|h⁴/24 · y''''|" stroke="#ff00e5" strokeWidth={2} dot={{ r: 3, fill: '#ff00e5' }} animationDuration={1500} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Analytical Comparison */}
          {analytical && (
            <div className="glass-card p-6">
              <div className="flex items-center gap-3 mb-4"><TrendingUp className="w-5 h-5 text-[#d4a800] dark:text-neon-gold" /><h3 className="text-lg font-semibold text-[#d4a800] dark:text-neon-gold">Analytical Comparison</h3></div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div className="bg-[var(--inner-bg-3)] border border-[var(--glass-border)] rounded-lg p-3 transition-colors duration-300"><p className="text-xs text-muted-foreground mb-1">Exact Solution</p><p className="text-lg font-bold text-[#d4a800] dark:text-neon-gold font-mono">{fmt(analytical.exact, 10)}</p></div>
                <div className="bg-[var(--inner-bg-3)] border border-[var(--glass-border)] rounded-lg p-3 transition-colors duration-300"><p className="text-xs text-muted-foreground mb-1">Numerical (Taylor 4th)</p><p className="text-lg font-bold text-[#059669] dark:text-neon-green font-mono">{fmt(results.finalY, 10)}</p></div>
                <div className="bg-[var(--inner-bg-3)] border border-[var(--glass-border)] rounded-lg p-3 transition-colors duration-300"><p className="text-xs text-muted-foreground mb-1">Absolute Error</p><p className={`text-lg font-bold font-mono ${numericalError !== null && numericalError < 1e-6 ? 'text-[#059669] dark:text-neon-green' : numericalError !== null && numericalError < 1e-3 ? 'text-[#d4a800] dark:text-neon-gold' : 'text-[#e6294d] dark:text-neon-red'}`}>{numericalError !== null ? (numericalError < 1e-10 ? numericalError.toExponential(2) : fmt(numericalError, 10)) : 'N/A'}</p></div>
              </div>
            </div>
          )}

          {/* Convergence Info */}
          <div className="glass-card p-6">
            <div className="flex items-center gap-3 mb-4"><Info className="w-5 h-5 text-[#059669] dark:text-neon-green" /><h3 className="text-lg font-semibold text-[#059669] dark:text-neon-green">Convergence & Error Info</h3></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="bg-[var(--inner-bg-3)] border border-[var(--glass-border)] rounded-lg p-3 transition-colors duration-300"><p className="text-xs text-muted-foreground mb-1">ODE</p><p className="text-sm font-bold font-mono text-[#059669] dark:text-neon-green">y&apos; = {fExpr}</p></div>
              <div className="bg-[var(--inner-bg-3)] border border-[var(--glass-border)] rounded-lg p-3 transition-colors duration-300"><p className="text-xs text-muted-foreground mb-1">Iterations</p><p className="text-lg font-bold text-[#059669] dark:text-neon-green font-mono">{results.iterations}</p></div>
              <div className="bg-[var(--inner-bg-3)] border border-[var(--glass-border)] rounded-lg p-3 transition-colors duration-300"><p className="text-xs text-muted-foreground mb-1">Step Size</p><p className="text-lg font-bold text-foreground font-mono">h = {fmt(results.h, 6)}</p></div>
              <div className="bg-[var(--inner-bg-3)] border border-[var(--glass-border)] rounded-lg p-3 transition-colors duration-300"><p className="text-xs text-muted-foreground mb-1">Error Estimate</p><p className="text-lg font-bold text-[#d4a800] dark:text-neon-gold font-mono">{results.lastTermMagnitude < 1e-10 ? results.lastTermMagnitude.toExponential(2) : fmt(results.lastTermMagnitude, 10)}</p></div>
            </div>
          </div>

          {/* Iteration Table */}
          <div className="glass-card p-6">
            <div className="flex items-center gap-3 mb-4"><ChevronDown className="w-5 h-5 text-[#059669] dark:text-neon-green" /><h3 className="text-lg font-semibold text-[#059669] dark:text-neon-green">Iteration Table</h3><Badge variant="outline" className="border-[#059669]/30 dark:border-neon-green/30 text-[#059669] dark:text-neon-green text-xs">{results.table.length} rows</Badge></div>
            <div className="overflow-x-auto max-h-96 overflow-y-auto rounded-lg border border-[var(--glass-border)] transition-colors duration-300">
              <Table>
                <TableHeader><TableRow className="border-b-[var(--glass-border)] hover:bg-transparent">
                  <TableHead className="text-[#059669] dark:text-neon-green font-mono text-xs">Step</TableHead>
                  <TableHead className="text-[#059669] dark:text-neon-green font-mono text-xs">x</TableHead>
                  <TableHead className="text-[#059669] dark:text-neon-green font-mono text-xs">y</TableHead>
                  <TableHead className="text-[#059669] dark:text-neon-green font-mono text-xs">y&apos;</TableHead>
                  <TableHead className="text-[#059669] dark:text-neon-green font-mono text-xs">y&apos;&apos;</TableHead>
                  <TableHead className="text-[#059669] dark:text-neon-green font-mono text-xs">y&apos;&apos;&apos;</TableHead>
                  <TableHead className="text-[#059669] dark:text-neon-green font-mono text-xs">y&apos;&apos;&apos;&apos;</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {results.table.map((row) => (
                    <TableRow key={`taylor-tbl-${row.step}`} className="border-b-[var(--glass-border)] hover:bg-[var(--inner-bg-3)] transition-colors duration-300">
                      <TableCell className="font-mono text-xs text-muted-foreground">{row.step}</TableCell>
                      <TableCell className="font-mono text-xs text-foreground">{fmt(row.x, 6)}</TableCell>
                      <TableCell className="font-mono text-xs text-[#059669] dark:text-neon-green font-medium">{fmt(row.y, 8)}</TableCell>
                      <TableCell className="font-mono text-xs text-foreground">{fmt(row.yPrime, 6)}</TableCell>
                      <TableCell className="font-mono text-xs text-foreground">{fmt(row.yDoublePrime, 6)}</TableCell>
                      <TableCell className="font-mono text-xs text-foreground">{fmt(row.yTriplePrime, 6)}</TableCell>
                      <TableCell className="font-mono text-xs text-foreground">{fmt(row.yFourthPrime, 6)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>

          {/* Step-by-Step */}
          <div className="glass-card p-6">
            <div className="flex items-center gap-3 mb-4"><ChevronDown className="w-5 h-5 text-[#059669] dark:text-neon-green" /><h3 className="text-lg font-semibold text-[#059669] dark:text-neon-green">Step-by-Step Details</h3><Badge variant="outline" className="border-[#059669]/30 dark:border-neon-green/30 text-[#059669] dark:text-neon-green text-xs">{results.steps.length} steps</Badge></div>
            <Accordion type="multiple" className="w-full">
              {results.steps.map((step, idx) => (
                <div key={`step-${idx}`}>
                  <AccordionItem value={`step-${idx}`} className="step-item">
                    <AccordionTrigger className="text-sm font-medium text-foreground hover:no-underline px-4 py-3">
                      <div className="flex items-center gap-2 text-left">
                        <Badge variant="outline" className="border-[#059669]/20 dark:border-neon-green/20 text-[#059669] dark:text-neon-green text-xs shrink-0">{idx + 1}</Badge>
                        <span className="text-[#059669] dark:text-neon-green">{step.title}</span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="px-4 pb-4">
                      <pre className="text-sm text-muted-foreground whitespace-pre-wrap font-mono leading-relaxed mb-4">{step.description}</pre>
                      {step.terms && (
                        <div className="space-y-2"><Separator className="bg-[var(--glass-border)]" />
                          <p className="text-xs text-muted-foreground uppercase tracking-wider mt-3 mb-2">Taylor Terms Breakdown</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                            <div className="bg-[var(--inner-bg-3)] border border-[var(--glass-border)] rounded-lg p-3 transition-colors duration-300"><p className="text-xs text-muted-foreground mb-1">Derivatives</p><p className="text-xs font-mono text-foreground">y&apos; = {fmt(step.terms.yPrime, 6)}</p><p className="text-xs font-mono text-foreground">y&apos;&apos; = {fmt(step.terms.yDoublePrime, 6)}</p><p className="text-xs font-mono text-foreground">y&apos;&apos;&apos; = {fmt(step.terms.yTriplePrime, 6)}</p><p className="text-xs font-mono text-foreground">y&apos;&apos;&apos;&apos; = {fmt(step.terms.yFourthPrime, 6)}</p></div>
                            <div className="bg-[var(--inner-bg-3)] border border-[#059669]/10 dark:border-neon-green/10 rounded-lg p-3 transition-colors duration-300"><p className="text-xs text-muted-foreground mb-1">h · y&apos;</p><p className="text-sm font-bold text-[#059669] dark:text-neon-green font-mono">{fmt(step.terms.term1, 8)}</p></div>
                            <div className="bg-[var(--inner-bg-3)] border border-[#059669]/10 dark:border-neon-green/10 rounded-lg p-3 transition-colors duration-300"><p className="text-xs text-muted-foreground mb-1">h²/2 · y&apos;&apos;</p><p className="text-sm font-bold text-[#059669] dark:text-neon-green font-mono">{fmt(step.terms.term2, 8)}</p></div>
                            <div className="bg-[var(--inner-bg-3)] border border-[#059669]/10 dark:border-neon-green/10 rounded-lg p-3 transition-colors duration-300"><p className="text-xs text-muted-foreground mb-1">h³/6 · y&apos;&apos;&apos;</p><p className="text-sm font-bold text-[#059669] dark:text-neon-green font-mono">{fmt(step.terms.term3, 8)}</p></div>
                            <div className="bg-[var(--inner-bg-3)] border border-[#059669]/10 dark:border-neon-green/10 rounded-lg p-3 transition-colors duration-300"><p className="text-xs text-muted-foreground mb-1">h⁴/24 · y&apos;&apos;&apos;&apos;</p><p className="text-sm font-bold text-[#059669] dark:text-neon-green font-mono">{fmt(step.terms.term4, 8)}</p></div>
                            <div className="bg-[var(--inner-bg-3)] border border-[#059669]/20 dark:border-neon-green/20 rounded-lg p-3 glow-green transition-colors duration-300"><p className="text-xs text-muted-foreground mb-1">Δy (total)</p><p className="text-sm font-bold text-[#059669] dark:text-neon-green font-mono">{fmt(step.terms.deltaY, 8)}</p></div>
                          </div>
                        </div>
                      )}
                    </AccordionContent>
                  </AccordionItem>
                </div>
              ))}
            </Accordion>
          </div>
        </div>
      )}
    </div>
  );
}
