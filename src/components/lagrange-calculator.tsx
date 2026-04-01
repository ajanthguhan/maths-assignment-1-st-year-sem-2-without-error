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
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import {
  Calculator, Play, FlaskConical, Trash2, CheckCircle, AlertTriangle, ChevronDown,
  BookOpen, Info, Zap, AlertCircle, Copy, FunctionSquare,
} from 'lucide-react';
import {
  ComposedChart, Line, Scatter, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, ReferenceArea, Legend,
} from 'recharts';
import { useTheme } from 'next-themes';
import AnimatedNumber from '@/components/animated-number';
import PartyPopEffect from '@/components/party-pop-effect';
import { fireConfetti } from '@/lib/confetti';

interface LagrangeResult {
  basisResults: { title: string; i: number; xi: number; yi: number; liValue: number; contribution: number; description: string }[];
  basisTable: { i: number; xi: number; yi: number; liValue: number; contribution: number; cumulativeSum: number }[];
  polynomialExpression: string;
  total: number;
  xEval: number;
  plotX: number[];
  plotY: number[];
  dataXs: number[];
  dataYs: number[];
  n: number;
  degree: number;
  interpolationRange: [number, number];
}

function fmt(n: number, d: number = 6): string {
  return parseFloat(n.toFixed(d)).toString();
}

function safeVal(val: number | undefined | null): string {
  if (val === undefined || val === null) return '';
  if (val === 0) return '0';
  return String(val);
}

// Client-side polynomial coefficient computation
function computePolynomialCoefficients(points: [number, number][]): number[] {
  const n = points.length;
  const coeffs = new Array(n).fill(0);
  for (let i = 0; i < n; i++) {
    const yi = points[i][1];
    const xi = points[i][0];
    const basis: number[] = [yi];
    for (let j = 0; j < n; j++) {
      if (j === i) continue;
      const xj = points[j][0];
      const denom = xi - xj;
      const newBasis = new Array(basis.length + 1).fill(0);
      for (let k = 0; k < basis.length; k++) {
        newBasis[k] += -basis[k] * xj / denom;
        newBasis[k + 1] += basis[k] / denom;
      }
      basis.splice(0, basis.length, ...newBasis);
    }
    for (let k = 0; k < n; k++) { coeffs[k] += basis[k] || 0; }
  }
  return coeffs.map(c => parseFloat(c.toFixed(12)));
}

// Evaluate polynomial from coefficients
function evalPoly(coeffs: number[], x: number): number {
  let result = 0;
  let xPow = 1;
  for (let i = 0; i < coeffs.length; i++) {
    result += coeffs[i] * xPow;
    xPow *= x;
  }
  return result;
}

// Compute derivative coefficients
function derivativeCoeffs(coeffs: number[]): number[] {
  if (coeffs.length <= 1) return [0];
  const deriv: number[] = [];
  for (let i = 1; i < coeffs.length; i++) {
    deriv.push(coeffs[i] * i);
  }
  return deriv;
}

export default function LagrangeCalculator() {
  const { resolvedTheme } = useTheme();
  const [numPoints, setNumPoints] = useState(3);
  const [points, setPoints] = useState<[number, number][]>([[0, 0], [0, 0], [0, 0]]);
  const [xEval, setXEval] = useState<number | undefined>(undefined);
  const [results, setResults] = useState<LagrangeResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [celebrating, setCelebrating] = useState(false);
  const [partyTrigger, setPartyTrigger] = useState(false);
  const [partyKey, setPartyKey] = useState(0);

  const handleNumPointsChange = (n: string) => {
    const count = parseInt(n);
    setNumPoints(count);
    setPoints(Array.from({ length: count }, () => [0, 0] as [number, number]));
    setResults(null); setError('');
  };

  const updatePoint = (i: number, field: 0 | 1, value: string) => {
    const newPoints = points.map((p) => [...p] as [number, number]);
    newPoints[i][field] = parseFloat(value) || 0;
    setPoints(newPoints);
  };

  const loadExample1 = () => { setNumPoints(2); setPoints([[1, 2], [3, 8]]); setXEval(2); setResults(null); setError(''); };
  const loadExample2 = () => { setNumPoints(3); setPoints([[0, 1], [1, 2.718], [2, 7.389]]); setXEval(1.5); setResults(null); setError(''); };
  const loadExample3 = () => { setNumPoints(3); setPoints([[1, 1], [2, 4], [3, 9]]); setXEval(2.5); setResults(null); setError(''); };
  const loadExample4 = () => { setNumPoints(4); setPoints([[1, 1], [2, 8], [3, 27], [4, 64]]); setXEval(2.5); setResults(null); setError(''); };
  const loadExample5 = () => { const p = Math.PI / 6; setNumPoints(5); setPoints([[0, 0], [parseFloat((p).toFixed(6)), 0.5], [parseFloat((2 * p).toFixed(6)), 0.866], [parseFloat((3 * p).toFixed(6)), 1], [parseFloat((4 * p).toFixed(6)), 0.866]]); setXEval(parseFloat((Math.PI / 4).toFixed(6))); setResults(null); setError(''); };
  const loadExample6 = () => { setNumPoints(6); setPoints([[-1, 0.038], [-0.6, 0.1], [-0.2, 0.5], [0.2, 0.5], [0.6, 0.1], [1, 0.038]]); setXEval(0); setResults(null); setError(''); };

  const clearAll = () => { setPoints(Array.from({ length: numPoints }, () => [0, 0] as [number, number])); setXEval(undefined); setResults(null); setError(''); };

  const calculate = async () => {
    if (xEval === undefined || xEval === null) { setError('Please enter an evaluation x value.'); return; }
    setLoading(true); setError('');
    try {
      const res = await fetch('/api/lagrange', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ points, x_eval: xEval }) });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Calculation failed'); setResults(null); }
      else {
        setResults(data);
        try { fireConfetti('magenta'); } catch {}
        setCelebrating(true);
        setPartyKey((k) => k + 1);
        setPartyTrigger(true);
        setTimeout(() => setCelebrating(false), 1200);
        setTimeout(() => setPartyTrigger(false), 1800);
      }
    } catch { setError('Network error. Please try again.'); setResults(null); }
    finally { setLoading(false); }
  };

  const copyResult = useCallback(() => {
    if (!results) return;
    navigator.clipboard.writeText(`P(${fmt(results.xEval, 6)}) = ${fmt(results.total, 10)}`).then(() => toast.success('Result copied!'));
  }, [results]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); calculate(); }
  }, []);

  // Compute polynomial coefficients client-side
  const polyCoeffs = useMemo(() => results ? computePolynomialCoefficients(results.dataXs.map((x, i) => [x, results.dataYs[i]] as [number, number])) : null, [results]);

  // Derivative at x_eval
  const derivCoeffs = useMemo(() => polyCoeffs ? derivativeCoeffs(polyCoeffs) : null, [polyCoeffs]);
  const deriv2Coeffs = useMemo(() => derivCoeffs ? derivativeCoeffs(derivCoeffs) : null, [derivCoeffs]);

  const derivAtEval = useMemo(() => derivCoeffs && results ? evalPoly(derivCoeffs, results.xEval) : null, [derivCoeffs, results]);
  const deriv2AtEval = useMemo(() => deriv2Coeffs && results ? evalPoly(deriv2Coeffs, results.xEval) : null, [deriv2Coeffs, results]);

  // Format polynomial string from coefficients
  const polyString = useMemo(() => {
    if (!polyCoeffs) return '';
    const terms: string[] = [];
    for (let i = polyCoeffs.length - 1; i >= 0; i--) {
      const c = polyCoeffs[i];
      if (Math.abs(c) < 1e-14) continue;
      const sign = c >= 0 ? (terms.length > 0 ? ' + ' : '') : (terms.length > 0 ? ' − ' : '−');
      const absC = Math.abs(c);
      let term = '';
      if (i === 0) term = fmt(absC, 6);
      else if (i === 1) term = (absC === 1 ? '' : fmt(absC, 6)) + 'x';
      else term = (absC === 1 ? '' : fmt(absC, 6)) + `x²` + (i > 2 ? `⁻`.replace('', '').repeat(0) : '');
      // Use proper superscript
      const superscripts = '⁰¹²³⁴⁵⁶⁷⁸⁹';
      let supStr = '';
      const iStr = String(i);
      for (const ch of iStr) supStr += superscripts[parseInt(ch)];
      if (i === 0) term = fmt(absC, 6);
      else if (i === 1) term = (absC === 1 ? '' : fmt(absC, 6)) + 'x';
      else term = (absC === 1 ? '' : fmt(absC, 6)) + 'x' + supStr;
      terms.push(sign + term);
    }
    return 'P(x) = ' + (terms.join('') || '0');
  }, [polyCoeffs]);

  const chartCurve = results ? results.plotX.map((x, i) => ({ x, y: results.plotY[i] })) : [];
  const chartPoints = results ? results.dataXs.map((x, i) => ({ x, y: results.dataYs[i] })) : [];
  const evalPoint = results ? [{ x: results.xEval, y: results.total }] : [];
  const isInterpolating = results ? results.xEval >= results.interpolationRange[0] && results.xEval <= results.interpolationRange[1] : false;

  const errorEstimate = results ? (() => {
    let minDist = Infinity, nearestY = 0;
    for (let i = 0; i < results.dataXs.length; i++) {
      const dist = Math.abs(results.xEval - results.dataXs[i]);
      if (dist < minDist) { minDist = dist; nearestY = results.dataYs[i]; }
    }
    return { nearestX: results.dataXs.reduce((best, x) => Math.abs(x - results.xEval) < Math.abs(best - results.xEval) ? x : best), nearestY, nearestDist: minDist, yDiff: Math.abs(results.total - nearestY) };
  })() : null;

  const isDark = resolvedTheme === 'dark';
  const gridColor = isDark ? 'rgba(255,0,229,0.15)' : 'rgba(192,38,211,0.12)';
  const axisColor = isDark ? '#666688' : '#94a3b8';
  const chartBg = isDark ? '#06060f' : '#f8fafc';

  return (
    <div className="space-y-6" onKeyDown={handleKeyDown}>
      {/* Theory Card */}
      <div className="glass-card p-6 glow-magenta">
        <div className="relative z-10">
        <div className="flex items-center gap-3 mb-4">
          <BookOpen className="w-5 h-5 text-[#c026d3] dark:text-neon-magenta" />
          <h3 className="text-lg font-semibold text-[#c026d3] dark:text-neon-magenta">Theory & Formulas</h3>
        </div>
        <div className="space-y-3">
          <div className="formula-box text-[#c026d3] dark:text-neon-magenta" style={{ '--current-accent': '#c026d3' } as React.CSSProperties}>
            <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wider">Lagrange Formula</p>
            <p>P(x) = Σ yᵢ · Lᵢ(x)</p>
            <p>Lᵢ(x) = Π (x − xⱼ) / (xᵢ − xⱼ) &nbsp;for j ≠ i</p>
          </div>
        </div>
        </div>
      </div>

      {/* Calculator Card */}
      <div className="glass-card p-6 glow-magenta">
        <div className="relative z-10">
        <div className="flex items-center gap-3 mb-5">
          <Calculator className="w-5 h-5 text-[#c026d3] dark:text-neon-magenta" />
          <h3 className="text-lg font-semibold text-[#c026d3] dark:text-neon-magenta">Calculator</h3>
        </div>

        <div className="mb-5">
          <Label className="text-sm text-muted-foreground mb-2 block">Number of Points</Label>
          <ToggleGroup type="single" value={numPoints.toString()} onValueChange={(v) => v && handleNumPointsChange(v)} className="bg-[var(--inner-bg-3)] border border-[var(--glass-border)] rounded-lg transition-colors duration-300">
            {['2', '3', '4', '5', '6'].map((s) => (
              <ToggleGroupItem key={s} value={s} className="data-[state=on]:bg-[#c026d3]/20 data-[state=on]:text-[#c026d3] dark:data-[state=on]:bg-neon-magenta/20 dark:data-[state=on]:text-neon-magenta text-muted-foreground px-4 py-2 text-sm font-mono">{s} points</ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        <div className="mb-5">
          <Label className="text-sm text-muted-foreground mb-3 block">Data Points</Label>
          <div className="space-y-2">
            {points.map((p, i) => (
              <div key={i} className="flex items-center gap-3">
                <Badge variant="outline" className="border-[#c026d3]/20 dark:border-neon-magenta/20 text-[#c026d3] dark:text-neon-magenta text-xs shrink-0 w-12 justify-center">P{i + 1}</Badge>
                <span className="text-muted-foreground text-sm">(</span>
                <Label className="text-xs text-muted-foreground shrink-0">x:</Label>
                <input type="number" step="any" className="matrix-cell magenta w-full max-w-[8rem]" value={safeVal(p[0])} onChange={(e) => updatePoint(i, 0, e.target.value)} placeholder="0" />
                <span className="text-muted-foreground text-sm">,</span>
                <Label className="text-xs text-muted-foreground shrink-0">y:</Label>
                <input type="number" step="any" className="matrix-cell magenta w-full max-w-[8rem]" value={safeVal(p[1])} onChange={(e) => updatePoint(i, 1, e.target.value)} placeholder="0" />
                <span className="text-muted-foreground text-sm">)</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-5">
          <Label className="text-sm text-muted-foreground mb-2 block">Evaluate at x</Label>
          <Input type="number" step="any" value={xEval !== undefined ? safeVal(xEval) : ''} onChange={(e) => setXEval(e.target.value === '' ? undefined : parseFloat(e.target.value))} placeholder="Enter x value" className="bg-[var(--input-bg)] border-[var(--glass-border)] focus:border-[#c026d3] dark:focus:border-neon-magenta text-foreground font-mono max-w-[200px] transition-colors duration-300" />
        </div>

        <div className="mb-5">
          <div className="flex items-center gap-2 mb-3"><FlaskConical className="w-4 h-4 text-[#c026d3] dark:text-neon-magenta" /><Label className="text-sm text-muted-foreground">Example Datasets</Label></div>
          <div className="flex flex-wrap gap-2">
            {[
              { label: '2pt: Linear', fn: loadExample1 }, { label: '3pt: y=eˣ', fn: loadExample2 },
              { label: '3pt: y=x²', fn: loadExample3 }, { label: '4pt: y=x³', fn: loadExample4 },
              { label: '5pt: sin(x)', fn: loadExample5 }, { label: '6pt: Runge-like', fn: loadExample6 },
            ].map((ex, idx) => (
              <div key={idx}>
                <Button onClick={ex.fn} variant="outline" size="sm" className="bg-[var(--inner-bg-3)] border-[#c026d3]/20 hover:bg-[#c026d3]/10 hover:border-[#c026d3]/40 dark:border-neon-magenta/20 dark:hover:bg-neon-magenta/10 dark:hover:border-neon-magenta/40 text-foreground text-xs gap-1.5 transition-colors duration-300 cursor-pointer">
                  <Zap className="w-3 h-3 text-[#c026d3] dark:text-neon-magenta" />{ex.label}
                </Button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button onClick={clearAll} variant="outline" className="bg-[var(--inner-bg-3)] border-[var(--glass-border)] hover:bg-[var(--inner-bg-2)] text-foreground gap-2 transition-colors duration-300"><Trash2 className="w-4 h-4" />Clear</Button>
          <Button onClick={calculate} disabled={loading} className={`bg-[#c026d3]/20 dark:bg-neon-magenta/20 text-[#c026d3] dark:text-neon-magenta border border-[#c026d3]/30 dark:border-neon-magenta/30 hover:bg-[#c026d3]/30 dark:hover:bg-neon-magenta/30 gap-2 btn-glow-magenta transition-colors duration-300 relative overflow-visible ${loading ? 'pulse-ring' : ''} ${celebrating ? 'btn-party-wobble btn-party-pop btn-party-ring btn-party-border btn-party-rainbow' : ''}`}>{loading ? <span className="animate-pulse">Computing...</span> : <><Play className="w-4 h-4" />Calculate</>}</Button>
        </div>
        {error && <div className="mt-4 flex items-center gap-2 text-red-400 text-sm p-3 rounded-lg bg-red-500/10 border border-red-500/20"><AlertTriangle className="w-4 h-4 shrink-0" />{error}</div>}
        </div>
      </div>

      {results && (
        <div className="space-y-6">
          {/* Result */}
            <div className="glass-card p-6 glow-magenta animate-result-reveal">
              <div className="relative z-10">
              <div className="flex items-center gap-3 mb-4">
                <CheckCircle className="w-5 h-5 text-[#c026d3] dark:text-neon-magenta" />
                <h3 className="text-lg font-semibold text-[#c026d3] dark:text-neon-magenta">Result</h3>
                <Button onClick={copyResult} variant="ghost" size="sm" className="ml-auto gap-1.5 text-muted-foreground hover:text-[#c026d3] dark:hover:text-neon-magenta cursor-pointer"><Copy className="w-3.5 h-3.5" />Copy</Button>
              </div>
              <div className="bg-[var(--inner-bg-3)] border border-[#c026d3]/30 dark:border-neon-magenta/30 rounded-lg p-5 text-center transition-colors duration-300">
                <p className="text-sm text-muted-foreground mb-1 font-mono">P({fmt(results.xEval, 4)}) =</p>
                <AnimatedNumber value={results.total} decimals={10} className="text-3xl font-bold text-[#c026d3] dark:text-neon-magenta glow-text-magenta font-mono animate-glow-pulse" />
                <div className="mt-2"><Badge variant="outline" className={`text-xs ${isInterpolating ? 'border-[#059669]/30 dark:border-neon-green/30 text-[#059669] dark:text-neon-green' : 'border-[#d4a800]/30 dark:border-neon-gold/30 text-[#d4a800] dark:text-neon-gold'}`}>{isInterpolating ? '✓ Interpolation' : '⚠ Extrapolation'}</Badge></div>
              </div>
              </div>
            </div>

          {/* Polynomial Coefficients Card */}
          {polyCoeffs && (
            <div className="glass-card p-6">
              <div className="flex items-center gap-3 mb-4">
                <FunctionSquare className="w-5 h-5 text-[#c026d3] dark:text-neon-magenta" />
                <h3 className="text-lg font-semibold text-[#c026d3] dark:text-neon-magenta">Polynomial Coefficients</h3>
              </div>
              <div className="formula-box text-[#c026d3] dark:text-neon-magenta mb-4" style={{ '--current-accent': '#c026d3' } as React.CSSProperties}>
                <p className="font-mono text-sm break-all">{polyString}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-[var(--inner-bg-3)] border border-[var(--glass-border)] rounded-lg p-3 transition-colors duration-300">
                  <p className="text-xs text-muted-foreground mb-1">P&apos;({fmt(results.xEval, 4)}) — First Derivative</p>
                  <p className="text-sm font-bold text-[#c026d3] dark:text-neon-magenta font-mono">
                    {derivAtEval !== null ? fmt(derivAtEval, 8) : 'N/A'}
                  </p>
                </div>
                <div className="bg-[var(--inner-bg-3)] border border-[var(--glass-border)] rounded-lg p-3 transition-colors duration-300">
                  <p className="text-xs text-muted-foreground mb-1">P&apos;&apos;({fmt(results.xEval, 4)}) — Second Derivative</p>
                  <p className="text-sm font-bold text-[#c026d3] dark:text-neon-magenta font-mono">
                    {deriv2AtEval !== null ? fmt(deriv2AtEval, 8) : 'N/A'}
                  </p>
                </div>
                <div className="bg-[var(--inner-bg-3)] border border-[var(--glass-border)] rounded-lg p-3 transition-colors duration-300">
                  <p className="text-xs text-muted-foreground mb-1">Degree</p>
                  <p className="text-sm font-bold text-foreground font-mono">{results.degree}</p>
                </div>
              </div>
            </div>
          )}

          {/* Info */}
          <div className="glass-card p-6">
            <div className="flex items-center gap-3 mb-4"><Info className="w-5 h-5 text-[#c026d3] dark:text-neon-magenta" /><h3 className="text-lg font-semibold text-[#c026d3] dark:text-neon-magenta">Interpolation Info</h3></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="bg-[var(--inner-bg-3)] border border-[var(--glass-border)] rounded-lg p-3 transition-colors duration-300"><p className="text-xs text-muted-foreground mb-1">Polynomial Degree</p><p className="text-lg font-bold text-[#c026d3] dark:text-neon-magenta font-mono">{results.degree}</p></div>
              <div className="bg-[var(--inner-bg-3)] border border-[var(--glass-border)] rounded-lg p-3 transition-colors duration-300"><p className="text-xs text-muted-foreground mb-1">Number of Points</p><p className="text-lg font-bold text-[#0891b2] dark:text-neon-cyan font-mono">{results.n}</p></div>
              <div className="bg-[var(--inner-bg-3)] border border-[var(--glass-border)] rounded-lg p-3 transition-colors duration-300"><p className="text-xs text-muted-foreground mb-1">Interpolation Range</p><p className="text-sm font-bold text-foreground font-mono">[{fmt(results.interpolationRange[0], 2)}, {fmt(results.interpolationRange[1], 2)}]</p></div>
              <div className="bg-[var(--inner-bg-3)] border border-[var(--glass-border)] rounded-lg p-3 transition-colors duration-300"><p className="text-xs text-muted-foreground mb-1">Evaluation Point</p><p className="text-sm font-bold text-[#d4a800] dark:text-neon-gold font-mono">x = {fmt(results.xEval, 4)}</p></div>
            </div>
            {results.degree > 4 && (
              <div className="mt-3 p-3 rounded-lg border border-[#d4a800]/20 dark:border-neon-gold/20 bg-[#d4a800]/5 dark:bg-neon-gold/5 text-sm transition-colors duration-300">
                <div className="flex items-center gap-2 mb-1"><AlertCircle className="w-4 h-4 text-[#d4a800] dark:text-neon-gold" /><span className="font-medium text-[#d4a800] dark:text-neon-gold">Runge&apos;s Phenomenon Warning</span></div>
                <p className="text-muted-foreground">Polynomial degree is {results.degree} (≥ 5). Interpolation may exhibit large oscillations near edges.</p>
              </div>
            )}
          </div>

          {/* Chart */}
          <div className="glass-card p-6">
            <div className="flex items-center gap-3 mb-2"><ChevronDown className="w-5 h-5 text-[#c026d3] dark:text-neon-magenta" /><h3 className="text-lg font-semibold text-[#c026d3] dark:text-neon-magenta">Interpolation Curve</h3></div>
            <div className={`${chartBg} rounded-lg p-2 border border-[var(--glass-border)]`} style={{ height: 450 }}>
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartCurve} margin={{ top: 20, right: 40, bottom: 30, left: 15 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis dataKey="x" stroke={axisColor} tick={{ fill: axisColor, fontSize: 11 }} tickFormatter={(v) => parseFloat(v.toFixed(2)).toString()} />
                  <YAxis dataKey="y" stroke={axisColor} tick={{ fill: axisColor, fontSize: 11 }} tickFormatter={(v) => parseFloat(v.toFixed(2)).toString()} />
                  <Tooltip />
                  <Legend wrapperStyle={{ paddingTop: '10px' }} formatter={(value: string) => <span className="text-xs text-muted-foreground">{value}</span>} />
                  {results.interpolationRange && <ReferenceArea x1={results.interpolationRange[0]} x2={results.interpolationRange[1]} fill={isDark ? 'rgba(0, 240, 255, 0.04)' : 'rgba(8, 145, 178, 0.06)'} fillOpacity={1} />}
                  <ReferenceLine y={0} stroke={isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.12)'} strokeDasharray="5 5" />
                  <Line type="monotone" dataKey="y" name="Interpolation Curve" stroke={isDark ? '#ff00e5' : '#c026d3'} strokeWidth={3} dot={false} animationDuration={1500} animationEasing="ease-in-out" />
                  <Scatter name="Data Points" data={chartPoints} fill={isDark ? '#00f0ff' : '#0891b2'} r={6} />
                  <Scatter name={`P(${fmt(results.xEval, 3)})`} data={evalPoint} fill={isDark ? '#ffd700' : '#d97706'} r={8} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Basis Table */}
          <div className="glass-card p-6">
            <div className="flex items-center gap-3 mb-4"><Info className="w-5 h-5 text-[#c026d3] dark:text-neon-magenta" /><h3 className="text-lg font-semibold text-[#c026d3] dark:text-neon-magenta">Basis Polynomial Summary</h3></div>
            <div className="overflow-x-auto rounded-lg border border-[var(--glass-border)] transition-colors duration-300">
              <Table>
                <TableHeader><TableRow className="border-b-[var(--glass-border)] hover:bg-transparent">
                  <TableHead className="text-[#c026d3] dark:text-neon-magenta font-mono text-xs">i</TableHead>
                  <TableHead className="text-[#c026d3] dark:text-neon-magenta font-mono text-xs">xᵢ</TableHead>
                  <TableHead className="text-[#c026d3] dark:text-neon-magenta font-mono text-xs">yᵢ</TableHead>
                  <TableHead className="text-[#c026d3] dark:text-neon-magenta font-mono text-xs">Lᵢ(x_eval)</TableHead>
                  <TableHead className="text-[#c026d3] dark:text-neon-magenta font-mono text-xs">Contribution</TableHead>
                  <TableHead className="text-[#c026d3] dark:text-neon-magenta font-mono text-xs">Cumulative</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {results.basisTable.map((row) => (
                    <TableRow key={`basis-tbl-${row.i}`} className="border-b-[var(--glass-border)] hover:bg-[var(--inner-bg-3)] transition-colors duration-300">
                      <TableCell className="font-mono text-xs text-muted-foreground">{row.i}</TableCell>
                      <TableCell className="font-mono text-xs text-foreground">{fmt(row.xi, 4)}</TableCell>
                      <TableCell className="font-mono text-xs text-foreground">{fmt(row.yi, 4)}</TableCell>
                      <TableCell className="font-mono text-xs text-[#c026d3] dark:text-neon-magenta">{fmt(row.liValue, 8)}</TableCell>
                      <TableCell className="font-mono text-xs text-[#0891b2] dark:text-neon-cyan">{fmt(row.contribution, 8)}</TableCell>
                      <TableCell className="font-mono text-xs text-[#059669] dark:text-neon-green font-medium">{fmt(row.cumulativeSum, 8)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>

          {/* Basis Polynomials Detail */}
          <div className="glass-card p-6">
            <div className="flex items-center gap-3 mb-4"><ChevronDown className="w-5 h-5 text-[#c026d3] dark:text-neon-magenta" /><h3 className="text-lg font-semibold text-[#c026d3] dark:text-neon-magenta">Basis Polynomials (Detailed)</h3><Badge variant="outline" className="border-[#c026d3]/30 dark:border-neon-magenta/30 text-[#c026d3] dark:text-neon-magenta text-xs">{results.basisResults.length} terms</Badge></div>
            <Accordion type="multiple" className="w-full">
              {results.basisResults.map((basis, idx) => (
                <div key={`basis-${idx}`}>
                  <AccordionItem value={`basis-${idx}`} className="step-item">
                    <AccordionTrigger className="text-sm font-medium text-foreground hover:no-underline px-4 py-3">
                      <div className="flex items-center gap-2 text-left">
                        <Badge variant="outline" className="border-[#c026d3]/20 dark:border-neon-magenta/20 text-[#c026d3] dark:text-neon-magenta text-xs shrink-0">{idx + 1}</Badge>
                        <span className="text-[#c026d3] dark:text-neon-magenta">{basis.title}</span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="px-4 pb-4">
                      <pre className="text-sm text-muted-foreground whitespace-pre-wrap font-mono leading-relaxed">{basis.description}</pre>
                      <div className="mt-3 grid grid-cols-2 gap-3">
                        <div className="bg-[var(--inner-bg-3)] border border-[var(--glass-border)] rounded-lg p-3 text-center transition-colors duration-300"><p className="text-xs text-muted-foreground mb-1">L_{basis.i}({fmt(results.xEval, 4)})</p><p className="text-lg font-bold text-[#c026d3] dark:text-neon-magenta font-mono">{fmt(basis.liValue, 8)}</p></div>
                        <div className="bg-[var(--inner-bg-3)] border border-[var(--glass-border)] rounded-lg p-3 text-center transition-colors duration-300"><p className="text-xs text-muted-foreground mb-1">Contribution</p><p className="text-lg font-bold text-[#0891b2] dark:text-neon-cyan font-mono">{fmt(basis.contribution, 8)}</p></div>
                      </div>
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
