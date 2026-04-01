'use client';

import { useState, useCallback } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from '@/components/ui/accordion';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Separator } from '@/components/ui/separator';
import {
  Calculator,
  Play,
  FlaskConical,
  Trash2,
  CheckCircle,
  AlertTriangle,
  ChevronDown,
  BookOpen,
  Info,
  Zap,
  Target,
  Table2,
  Copy,
  Shield,
} from 'lucide-react';
import AnimatedNumber from '@/components/animated-number';
import PartyPopEffect from '@/components/party-pop-effect';
import { fireConfetti } from '@/lib/confetti';

interface GaussStep {
  title: string;
  matrix: number[][];
  description: string;
}

interface BackSubStep {
  title: string;
  value: number;
  description: string;
}

interface GaussResult {
  steps: GaussStep[];
  backSubstitution: BackSubStep[];
  solution: number[];
  variables: string[];
  determinant?: number;
  trace?: number;
  isSymmetric?: boolean;
  matrixNorm?: number;
  conditionNumber?: number;
  residualNorm?: number;
}

function fmt(n: number, d: number = 4): string {
  return parseFloat(n.toFixed(d)).toString();
}

function createEmptyMatrix(n: number): { matrix: number[][]; b: number[] } {
  return {
    matrix: Array.from({ length: n }, () => Array(n).fill(0)),
    b: Array(n).fill(0),
  };
}

function safeVal(val: number | undefined | null): string {
  if (val === undefined || val === null) return '';
  if (val === 0) return '0';
  return String(val);
}

export default function GaussCalculator() {
  const [matrixSize, setMatrixSize] = useState(3);
  const [matrix, setMatrix] = useState<number[][]>([[0, 0, 0], [0, 0, 0], [0, 0, 0]]);
  const [b, setB] = useState<number[]>([0, 0, 0]);
  const [results, setResults] = useState<GaussResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [celebrating, setCelebrating] = useState(false);
  const [partyTrigger, setPartyTrigger] = useState(false);
  const [partyKey, setPartyKey] = useState(0);

  const handleSizeChange = (size: string) => {
    const n = parseInt(size);
    setMatrixSize(n);
    const empty = createEmptyMatrix(n);
    setMatrix(empty.matrix);
    setB(empty.b);
    setResults(null);
    setError('');
  };

  const updateCell = (i: number, j: number, value: string) => {
    const newMatrix = matrix.map((row) => [...row]);
    newMatrix[i][j] = parseFloat(value) || 0;
    setMatrix(newMatrix);
  };

  const updateB = (i: number, value: string) => {
    const newB = [...b];
    newB[i] = parseFloat(value) || 0;
    setB(newB);
  };

  const loadExample1 = () => { setMatrixSize(2); setMatrix([[1, 2], [3, 1]]); setB([5, 10]); setResults(null); setError(''); };
  const loadExample2 = () => { setMatrixSize(3); setMatrix([[2, 1, -1], [-3, -1, 2], [-2, 1, 2]]); setB([8, -11, -3]); setResults(null); setError(''); };
  const loadExample3 = () => { setMatrixSize(3); setMatrix([[1, 0, 0], [2, 1, 0], [0, 1, 3]]); setB([6, 11, 15]); setResults(null); setError(''); };
  const loadExample4 = () => { setMatrixSize(4); setMatrix([[2, 1, 1, 1], [4, -6, 0, 0], [-2, 7, 2, 0], [4, -3, -1, -1]]); setB([5, -2, 9, 3]); setResults(null); setError(''); };
  const loadExample5 = () => { setMatrixSize(4); setMatrix([[2, 1, 3, 4], [0, 3, 1, 2], [0, 0, 1, 1], [0, 0, 0, 2]]); setB([10, 11, 3, 4]); setResults(null); setError(''); };
  const loadExample6 = () => { setMatrixSize(5); setMatrix([[10,1,1,1,1],[1,10,1,1,1],[1,1,10,1,1],[1,1,1,10,1],[1,1,1,1,10]]); setB([15,15,15,15,15]); setResults(null); setError(''); };
  const loadExample7 = () => { setMatrixSize(6); setMatrix([[4,-1,0,0,0,0],[-1,4,-1,0,0,0],[0,-1,4,-1,0,0],[0,0,-1,4,-1,0],[0,0,0,-1,4,-1],[0,0,0,0,-1,4]]); setB([15,10,10,10,10,15]); setResults(null); setError(''); };

  const clearAll = () => {
    const empty = createEmptyMatrix(matrixSize);
    setMatrix(empty.matrix);
    setB(empty.b);
    setResults(null);
    setError('');
  };

  const calculate = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/gauss', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ matrix, b }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Calculation failed'); setResults(null); }
      else {
        setResults(data);
        try { fireConfetti('cyan'); } catch {}
        setCelebrating(true);
        setPartyKey((k) => k + 1);
        setPartyTrigger(true);
        setTimeout(() => setCelebrating(false), 1200);
        setTimeout(() => setPartyTrigger(false), 1800);
      }
    } catch { setError('Network error. Please try again.'); setResults(null); }
    finally { setLoading(false); }
  };

  const copySolution = useCallback(() => {
    if (!results) return;
    const text = results.solution.map((v, i) => `${results.variables[i]} = ${fmt(v, 10)}`).join('\n');
    navigator.clipboard.writeText(text).then(() => toast.success('Solution copied to clipboard!'));
  }, [results]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      calculate();
    }
  }, []);

  const systemEquations = matrix.map((row, i) => {
    const terms = row.map((coeff, j) => {
      if (coeff === 0) return '';
      const sign = coeff > 0 && j > 0 ? '+ ' : '';
      const absCoeff = Math.abs(coeff) === 1 && j < row.length - 1 ? '' : Math.abs(coeff);
      const prefix = coeff < 0 ? '−' : sign;
      return `${prefix}${absCoeff}x${j + 1}`;
    }).filter(Boolean).join(' ') || '0';
    return `${terms} = ${safeVal(b[i]) || '0'}`;
  });

  const verification = results ? results.solution.map((_, i) => {
    const lhs = matrix[i].reduce((sum, coeff, j) => sum + coeff * results.solution[j], 0);
    const rhs = b[i];
    const err = Math.abs(lhs - rhs);
    return { equation: i + 1, lhs, rhs, error: err };
  }) : [];

  const conditionAssessment = results?.conditionNumber !== undefined
    ? results.conditionNumber === Infinity
      ? { label: 'Singular', color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20' }
      : results.conditionNumber > 1e10
        ? { label: 'Extremely Ill-Conditioned', color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20' }
        : results.conditionNumber > 1e4
          ? { label: 'Ill-Conditioned', color: 'text-[#d4a800] dark:text-neon-gold', bg: 'bg-[#d4a800]/10 dark:bg-neon-gold/10 border-[#d4a800]/20 dark:border-neon-gold/20' }
          : results.conditionNumber > 100
            ? { label: 'Moderately Conditioned', color: 'text-[#d4a800] dark:text-neon-gold', bg: 'bg-[#d4a800]/10 dark:bg-neon-gold/10 border-[#d4a800]/20 dark:border-neon-gold/20' }
            : { label: 'Well-Conditioned', color: 'text-[#059669] dark:text-neon-green', bg: 'bg-[#059669]/10 dark:bg-neon-green/10 border-[#059669]/20 dark:border-neon-green/20' }
    : null;

  return (
    <div className="space-y-6" onKeyDown={handleKeyDown}>
      <PartyPopEffect key={`party-${partyKey}`} trigger={partyTrigger} theme="cyan" />
      {/* Theory Card */}
      <div className="glass-card p-6 glow-cyan">
        <div className="relative z-10">
        <div className="flex items-center gap-3 mb-4">
          <BookOpen className="w-5 h-5 text-[#00d4e6] dark:text-neon-cyan" />
          <h3 className="text-lg font-semibold text-[#00d4e6] dark:text-neon-cyan">Theory & Formulas</h3>
        </div>
        <div className="space-y-3">
          <div className="formula-box text-[#00d4e6] dark:text-neon-cyan" style={{ '--current-accent': '#00d4e6' } as React.CSSProperties}>
            <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wider">Forward Elimination</p>
            <p>a[i][j] = a[i][j] − (a[i][k] / a[k][k]) × a[k][j]</p>
          </div>
          <div className="formula-box text-[#00d4e6] dark:text-neon-cyan" style={{ '--current-accent': '#00d4e6' } as React.CSSProperties}>
            <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wider">Back Substitution</p>
            <p>x_n = b_n / a_nn</p>
            <p>x_i = (b_i − Σ a[i][j]·x[j]) / a[i][i]</p>
          </div>
          <div className="text-sm text-muted-foreground space-y-1">
            <p><span className="text-[#00d4e6] dark:text-neon-cyan font-medium">1.</span> Form augmented matrix [A|b]</p>
            <p><span className="text-[#00d4e6] dark:text-neon-cyan font-medium">2.</span> Partial pivoting: swap rows so largest element is pivot</p>
            <p><span className="text-[#00d4e6] dark:text-neon-cyan font-medium">3.</span> Eliminate below pivot for each column</p>
            <p><span className="text-[#00d4e6] dark:text-neon-cyan font-medium">4.</span> Back substitute from last row upward</p>
          </div>
        </div>
        </div>
      </div>

      {/* Calculator Card */}
      <div className="glass-card p-6 glow-cyan">
        <div className="relative z-10">
        <div className="flex items-center gap-3 mb-5">
          <Calculator className="w-5 h-5 text-[#00d4e6] dark:text-neon-cyan" />
          <h3 className="text-lg font-semibold text-[#00d4e6] dark:text-neon-cyan">Calculator</h3>
        </div>

        <div className="mb-5">
          <Label className="text-sm text-muted-foreground mb-2 block">Matrix Size</Label>
          <ToggleGroup type="single" value={matrixSize.toString()} onValueChange={(v) => v && handleSizeChange(v)} className="bg-[var(--inner-bg-3)] border border-[var(--glass-border)] rounded-lg transition-colors duration-300">
            {['2', '3', '4', '5', '6'].map((s) => (
              <ToggleGroupItem key={s} value={s} className="data-[state=on]:bg-[#00d4e6]/20 data-[state=on]:text-[#00d4e6] dark:data-[state=on]:bg-neon-cyan/20 dark:data-[state=on]:text-neon-cyan text-muted-foreground px-4 py-2 text-sm font-mono">
                {s}×{s}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        <div className="mb-5">
          <div className="flex items-center gap-2 mb-3">
            <Info className="w-4 h-4 text-[#00d4e6] dark:text-neon-cyan" />
            <Label className="text-sm text-muted-foreground">System of Equations</Label>
          </div>
          <div className="bg-[var(--inner-bg-3)] border border-[var(--glass-border)] rounded-lg p-4 space-y-1 transition-colors duration-300">
            {systemEquations.map((eq, i) => (
              <p key={i} className="font-mono text-sm text-foreground">
                <span className="text-[#00d4e6] dark:text-neon-cyan mr-2">Eq{i + 1}:</span>{eq}
              </p>
            ))}
          </div>
        </div>

        <div className="mb-5">
          <Label className="text-sm text-muted-foreground mb-3 block">Enter Augmented Matrix [ A | b ]</Label>
          <div className="flex items-stretch gap-0">
            <div className="flex items-center px-1">
              <div className="w-2 h-full border-l-2 border-t-2 border-b-2 border-[#00d4e6]/50 dark:border-neon-cyan/50 rounded-l-sm" style={{ minHeight: '3rem' }} />
            </div>
            <div className="overflow-x-auto">
              <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${matrixSize}, 4.5rem) 1px repeat(1, 4.5rem)` }}>
                {Array.from({ length: matrixSize }, (_, i) =>
                  Array.from({ length: matrixSize + 1 }, (_, j) => {
                    const isBColumn = j === matrixSize;
                    const cellVal = isBColumn ? b[i] : matrix[i]?.[j];
                    return (
                      <div key={`${i}-${j}`} className={isBColumn ? 'border-l border-[#00d4e6]/30 dark:border-neon-cyan/30 pl-1' : ''}>
                        <input type="number" step="any" className="matrix-cell w-full" value={safeVal(cellVal)}
                          onChange={(e) => isBColumn ? updateB(i, e.target.value) : updateCell(i, j, e.target.value)} placeholder="0" />
                      </div>
                    );
                  })
                )}
              </div>
            </div>
            <div className="flex items-center px-1">
              <div className="w-2 h-full border-r-2 border-t-2 border-b-2 border-[#00d4e6]/50 dark:border-neon-cyan/50 rounded-r-sm" style={{ minHeight: '3rem' }} />
            </div>
          </div>
        </div>

        <div className="mb-5">
          <div className="flex items-center gap-2 mb-3">
            <FlaskConical className="w-4 h-4 text-[#00d4e6] dark:text-neon-cyan" />
            <Label className="text-sm text-muted-foreground">Example Systems</Label>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { label: '2×2: x₁+2x₂=5, 3x₁+x₂=10', fn: loadExample1 },
              { label: '3×3: 2x+y−z=8, −3x−y+2z=−11', fn: loadExample2 },
              { label: '3×3: Diagonal (lower triangular)', fn: loadExample3 },
              { label: '4×4: Mixed system', fn: loadExample4 },
              { label: '4×4: Upper triangular', fn: loadExample5 },
              { label: '5×5: Diagonal dominant', fn: loadExample6 },
              { label: '6×6: Tridiagonal system', fn: loadExample7 },
            ].map((ex, idx) => (
                <Button key={idx} onClick={ex.fn} variant="outline" size="sm" className="bg-[var(--inner-bg-3)] border-[#00d4e6]/20 hover:bg-[#00d4e6]/10 hover:border-[#00d4e6]/40 dark:border-neon-cyan/20 dark:hover:bg-neon-cyan/10 dark:hover:border-neon-cyan/40 text-foreground text-xs gap-1.5 transition-colors duration-300 cursor-pointer">
                  <Zap className="w-3 h-3 text-[#00d4e6] dark:text-neon-cyan" />{ex.label}
                </Button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
            <Button onClick={clearAll} variant="outline" className="bg-[var(--inner-bg-3)] border-[var(--glass-border)] hover:bg-[var(--inner-bg-2)] text-foreground gap-2 transition-colors duration-300">
              <Trash2 className="w-4 h-4" />Clear
            </Button>
            <Button onClick={calculate} disabled={loading}
              className={`bg-[#00d4e6]/20 dark:bg-neon-cyan/20 text-[#00d4e6] dark:text-neon-cyan border border-[#00d4e6]/30 dark:border-neon-cyan/30 hover:bg-[#00d4e6]/30 dark:hover:bg-neon-cyan/30 gap-2 btn-glow-cyan transition-colors duration-300 relative overflow-visible ${loading ? 'pulse-ring' : ''} ${celebrating ? 'btn-party-wobble btn-party-pop btn-party-ring btn-party-border btn-party-rainbow' : ''}`}>
              {loading ? <span className="animate-pulse">Computing...</span> : <><Play className="w-4 h-4" />Calculate</>}
            </Button>
        </div>
        {error && (
          <div className="mt-4 flex items-center gap-2 text-red-400 text-sm p-3 rounded-lg bg-red-500/10 border border-red-500/20">
            <AlertTriangle className="w-4 h-4 shrink-0" />{error}
          </div>
        )}
        </div>
      </div>

      {/* Results */}
      {results && (
        <div className="space-y-6">
          {/* Solution */}
            <div className="glass-card p-6 glow-cyan animate-result-reveal">
              <div className="relative z-10">
              <div className="flex items-center gap-3 mb-4">
                <CheckCircle className="w-5 h-5 text-[#00d4e6] dark:text-neon-cyan" />
                <h3 className="text-lg font-semibold text-[#00d4e6] dark:text-neon-cyan">Solution</h3>
                <Badge variant="outline" className="border-[#00d4e6]/30 dark:border-neon-cyan/30 text-[#00d4e6] dark:text-neon-cyan text-xs">
                  {matrixSize}×{matrixSize} system
                </Badge>
                <Button onClick={copySolution} variant="ghost" size="sm" className="ml-auto gap-1.5 text-muted-foreground hover:text-[#00d4e6] dark:hover:text-neon-cyan cursor-pointer">
                  <Copy className="w-3.5 h-3.5" />Copy
                </Button>
              </div>
              <div className="flex flex-wrap gap-4">
                {results.solution.map((val, i) => (
                  <div key={i}
                    className="flex-1 min-w-[120px] bg-[var(--inner-bg-3)] border border-[#00d4e6]/30 dark:border-neon-cyan/30 rounded-lg p-4 text-center transition-colors duration-300">
                    <p className="text-xs text-muted-foreground mb-1 font-mono">{results.variables[i]}</p>
                    <AnimatedNumber value={val} decimals={6}
                      className="text-2xl font-bold text-[#00d4e6] dark:text-neon-cyan glow-text-cyan font-mono" />
                  </div>
                ))}
              </div>
              </div>
            </div>

          {/* Advanced Analysis — Condition Number, Norm, Residual */}
          <div className="glass-card p-6">
            <div className="flex items-center gap-3 mb-4">
              <Shield className="w-5 h-5 text-[#00d4e6] dark:text-neon-cyan" />
              <h3 className="text-lg font-semibold text-[#00d4e6] dark:text-neon-cyan">Advanced Analysis</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className={`bg-[var(--inner-bg-3)] border rounded-lg p-3 transition-colors duration-300 ${conditionAssessment?.bg || 'border-[var(--glass-border)]'}`}>
                <p className="text-xs text-muted-foreground mb-1">Condition Number κ(A)</p>
                <p className="text-sm font-bold font-mono text-[#00d4e6] dark:text-neon-cyan">
                  {results.conditionNumber !== undefined
                    ? (results.conditionNumber === Infinity ? '∞' : results.conditionNumber < 1e-6 ? results.conditionNumber.toExponential(2) : fmt(results.conditionNumber, 6))
                    : 'N/A'}
                </p>
                {conditionAssessment && (
                  <p className={`text-xs mt-1 ${conditionAssessment.color}`}>{conditionAssessment.label}</p>
                )}
              </div>
              <div className="bg-[var(--inner-bg-3)] border border-[var(--glass-border)] rounded-lg p-3 transition-colors duration-300">
                <p className="text-xs text-muted-foreground mb-1">Matrix Norm ||A||_F</p>
                <p className="text-sm font-bold text-[#00d4e6] dark:text-neon-cyan font-mono">
                  {results.matrixNorm !== undefined ? fmt(results.matrixNorm, 6) : 'N/A'}
                </p>
                <p className="text-xs text-muted-foreground mt-1">Frobenius norm</p>
              </div>
              <div className="bg-[var(--inner-bg-3)] border border-[var(--glass-border)] rounded-lg p-3 transition-colors duration-300">
                <p className="text-xs text-muted-foreground mb-1">Residual Norm ||Ax−b||₂</p>
                <p className="text-sm font-bold text-[#00d4e6] dark:text-neon-cyan font-mono">
                  {results.residualNorm !== undefined ? (results.residualNorm < 1e-10 ? results.residualNorm.toExponential(2) : fmt(results.residualNorm, 6)) : 'N/A'}
                </p>
                <p className="text-xs text-muted-foreground mt-1">2-norm of residual</p>
              </div>
            </div>
          </div>

          {/* Matrix Properties */}
          <div className="glass-card p-6">
            <div className="flex items-center gap-3 mb-4">
              <Table2 className="w-5 h-5 text-[#00d4e6] dark:text-neon-cyan" />
              <h3 className="text-lg font-semibold text-[#00d4e6] dark:text-neon-cyan">Matrix Properties</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-[var(--inner-bg-3)] border border-[var(--glass-border)] rounded-lg p-3 transition-colors duration-300">
                <p className="text-xs text-muted-foreground mb-1">Determinant</p>
                <p className="text-sm font-bold text-[#00d4e6] dark:text-neon-cyan font-mono">{results.determinant !== undefined ? fmt(results.determinant, 6) : 'N/A'}</p>
                <p className="text-xs text-muted-foreground mt-1">{results.determinant !== undefined && Math.abs(results.determinant) < 1e-10 ? 'Singular matrix' : 'Non-singular'}</p>
              </div>
              <div className="bg-[var(--inner-bg-3)] border border-[var(--glass-border)] rounded-lg p-3 transition-colors duration-300">
                <p className="text-xs text-muted-foreground mb-1">Trace</p>
                <p className="text-sm font-bold text-[#00d4e6] dark:text-neon-cyan font-mono">{results.trace !== undefined ? fmt(results.trace, 6) : 'N/A'}</p>
                <p className="text-xs text-muted-foreground mt-1">Sum of diagonal elements</p>
              </div>
              <div className="bg-[var(--inner-bg-3)] border border-[var(--glass-border)] rounded-lg p-3 transition-colors duration-300">
                <p className="text-xs text-muted-foreground mb-1">Symmetric</p>
                <p className="text-sm font-bold text-[#00d4e6] dark:text-neon-cyan font-mono">{results.isSymmetric !== undefined ? (results.isSymmetric ? 'Yes ✓' : 'No ✗') : 'N/A'}</p>
                <p className="text-xs text-muted-foreground mt-1">A = Aᵀ</p>
              </div>
            </div>
          </div>

          {/* Augmented Matrix */}
          <div className="glass-card p-6">
            <div className="flex items-center gap-3 mb-4">
              <Table2 className="w-5 h-5 text-[#00d4e6] dark:text-neon-cyan" />
              <h3 className="text-lg font-semibold text-[#00d4e6] dark:text-neon-cyan">Augmented Matrix [A|b]</h3>
            </div>
            <div className="overflow-x-auto">
              <div className="flex items-stretch gap-0 justify-center">
                <div className="flex items-center px-1"><div className="w-2 h-full border-l-2 border-t-2 border-b-2 border-[#00d4e6]/50 dark:border-neon-cyan/50 rounded-l-sm" style={{ minHeight: '3rem' }} /></div>
                <div className="overflow-x-auto">
                  <div className="grid gap-0.5 font-mono text-xs" style={{ gridTemplateColumns: `repeat(${matrixSize + 1}, 5rem)` }}>
                    {Array.from({ length: matrixSize }, (_, i) =>
                      Array.from({ length: matrixSize + 1 }, (_, j) => {
                        const isBColumn = j === matrixSize;
                        const val = isBColumn ? b[i] : matrix[i][j];
                        return (
                          <div key={`${i}-${j}`} className={`px-2 py-1.5 text-center rounded ${isBColumn ? 'border-l-2 border-[#00d4e6]/40 dark:border-neon-cyan/40 text-[#00d4e6] dark:text-neon-cyan font-bold' : i === j ? 'bg-[#00d4e6]/10 dark:bg-neon-cyan/10 text-[#00d4e6] dark:text-neon-cyan' : 'text-foreground'}`}>
                            {fmt(val, 4)}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
                <div className="flex items-center px-1"><div className="w-2 h-full border-r-2 border-t-2 border-b-2 border-[#00d4e6]/50 dark:border-neon-cyan/50 rounded-r-sm" style={{ minHeight: '3rem' }} /></div>
              </div>
            </div>
          </div>

          {/* Verification */}
          <div className="glass-card p-6">
            <div className="flex items-center gap-3 mb-4">
              <Target className="w-5 h-5 text-[#059669] dark:text-neon-green" />
              <h3 className="text-lg font-semibold text-[#059669] dark:text-neon-green">Verification</h3>
              <Badge variant="outline" className="border-[#059669]/30 dark:border-neon-green/30 text-[#059669] dark:text-neon-green text-xs">Ax = b check</Badge>
            </div>
            <p className="text-sm text-muted-foreground mb-4">Plugging the solution back into each equation:</p>
            <div className="space-y-2">
              {verification.map((v) => {
                const isCorrect = v.error < 1e-8;
                return (
                  <div key={v.equation} className={`flex items-center gap-3 p-3 rounded-lg border transition-colors duration-300 ${isCorrect ? 'bg-[#059669]/5 dark:bg-neon-green/5 border-[#059669]/20 dark:border-neon-green/20' : 'bg-red-500/5 border-red-500/20'}`}>
                    <CheckCircle className={`w-4 h-4 shrink-0 ${isCorrect ? 'text-[#059669] dark:text-neon-green' : 'text-red-400'}`} />
                    <div className="flex-1 font-mono text-sm">
                      <span className="text-muted-foreground">Eq{v.equation}:</span>{' '}
                      <span className="text-foreground">{fmt(v.lhs, 6)} {isCorrect ? '≈' : '≠'} {fmt(v.rhs, 6)}</span>
                      <span className="text-muted-foreground ml-3 text-xs">(error: {v.error.toExponential(2)})</span>
                    </div>
                    <Badge variant="outline" className={`text-xs ${isCorrect ? 'border-[#059669]/30 dark:border-neon-green/30 text-[#059669] dark:text-neon-green' : 'border-red-500/30 text-red-400'}`}>
                      {isCorrect ? '✓ Correct' : '✗ Error'}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Info Card */}
          <div className="glass-card p-6">
            <div className="flex items-center gap-3 mb-4">
              <Info className="w-5 h-5 text-[#00d4e6] dark:text-neon-cyan" />
              <h3 className="text-lg font-semibold text-[#00d4e6] dark:text-neon-cyan">Solution Info</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-[var(--inner-bg-3)] border border-[var(--glass-border)] rounded-lg p-3 transition-colors duration-300">
                <p className="text-xs text-muted-foreground mb-1">Matrix Size</p>
                <p className="text-sm font-bold text-foreground font-mono">{matrixSize} × {matrixSize}</p>
              </div>
              <div className="bg-[var(--inner-bg-3)] border border-[var(--glass-border)] rounded-lg p-3 transition-colors duration-300">
                <p className="text-xs text-muted-foreground mb-1">Total Steps</p>
                <p className="text-sm font-bold text-foreground font-mono">{results.steps.length + results.backSubstitution.length}</p>
              </div>
              <div className="bg-[var(--inner-bg-3)] border border-[var(--glass-border)] rounded-lg p-3 transition-colors duration-300">
                <p className="text-xs text-muted-foreground mb-1">Method</p>
                <p className="text-sm font-bold text-foreground font-mono">Gauss + Partial Pivoting</p>
              </div>
            </div>
          </div>

          {/* Step-by-Step */}
          <div className="glass-card p-6">
            <div className="flex items-center gap-3 mb-4">
              <ChevronDown className="w-5 h-5 text-[#00d4e6] dark:text-neon-cyan" />
              <h3 className="text-lg font-semibold text-[#00d4e6] dark:text-neon-cyan">Step-by-Step</h3>
              <Badge variant="outline" className="border-[#00d4e6]/30 dark:border-neon-cyan/30 text-[#00d4e6] dark:text-neon-cyan text-xs">{results.steps.length + results.backSubstitution.length} steps</Badge>
            </div>
            <Accordion type="multiple" className="w-full">
              {results.steps.map((step, idx) => (
                <div key={`step-${idx}`}>
                  <AccordionItem value={`step-${idx}`} className="step-item">
                    <AccordionTrigger className="text-sm font-medium text-foreground hover:no-underline px-4 py-3">
                      <div className="flex items-center gap-2 text-left">
                        <Badge variant="outline" className="border-[#00d4e6]/20 dark:border-neon-cyan/20 text-[#00d4e6] dark:text-neon-cyan text-xs shrink-0">{idx + 1}</Badge>
                        <span className="text-[#00d4e6] dark:text-neon-cyan">{step.title}</span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="px-4 pb-4">
                      <p className="text-sm text-muted-foreground mb-3">{step.description}</p>
                      <div className="bg-[var(--inner-bg-3)] border border-[var(--glass-border)] rounded-lg p-3 overflow-x-auto transition-colors duration-300">
                        <div className="grid gap-1 font-mono text-xs" style={{ gridTemplateColumns: `repeat(${step.matrix[0]?.length || 1}, 5rem)` }}>
                          {step.matrix.map((row, ri) =>
                            row.map((val, ci) => (
                              <div key={`${ri}-${ci}`} className={`px-2 py-1 text-center rounded transition-colors duration-300 ${ri === ci && ci < results.solution.length ? 'bg-[#00d4e6]/10 dark:bg-neon-cyan/10 text-[#00d4e6] dark:text-neon-cyan font-bold' : 'text-foreground'}`}>
                                {fmt(val, 4)}
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </div>
              ))}
              <Separator className="bg-[var(--glass-border)] my-2" />
              {results.backSubstitution.map((step, idx) => (
                <div key={`back-${idx}`}>
                  <AccordionItem value={`back-${idx}`} className="step-item">
                    <AccordionTrigger className="text-sm font-medium text-foreground hover:no-underline px-4 py-3">
                      <div className="flex items-center gap-2 text-left">
                        <Badge variant="outline" className="border-[#059669]/20 dark:border-neon-green/20 text-[#059669] dark:text-neon-green text-xs shrink-0">{results.steps.length + idx + 1}</Badge>
                        <span className="text-[#059669] dark:text-neon-green">{step.title}</span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="px-4 pb-4">
                      <p className="text-sm text-muted-foreground mb-3">{step.description}</p>
                      <div className="bg-[var(--inner-bg-3)] border border-[#059669]/20 dark:border-neon-green/20 rounded-lg p-4 text-center glow-green transition-colors duration-300">
                        <p className="text-2xl font-bold text-[#059669] dark:text-neon-green font-mono">{step.title} = {fmt(step.value, 6)}</p>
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
