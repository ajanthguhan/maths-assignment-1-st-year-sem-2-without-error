// ============================================================
// Numerical Methods - Server-Side Computation Library
// Pure TypeScript implementation (no external math libs needed)
// ============================================================

// ---------- TYPES ----------
export interface GaussResult {
  steps: GaussStep[];
  backSubstitution: BackSubStep[];
  solution: number[];
  variables: string[];
}

export interface GaussStep {
  title: string;
  matrix: number[][];
  description: string;
}

export interface BackSubStep {
  title: string;
  value: number;
  description: string;
}

export interface LagrangeResult {
  basisResults: BasisResult[];
  basisTable: BasisTableRow[];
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

export interface BasisResult {
  title: string;
  i: number;
  xi: number;
  yi: number;
  liValue: number;
  contribution: number;
  description: string;
}

export interface BasisTableRow {
  i: number;
  xi: number;
  yi: number;
  liValue: number;
  contribution: number;
  cumulativeSum: number;
}

export interface TaylorResult {
  steps: TaylorStep[];
  table: TaylorTableRow[];
  finalX: number;
  finalY: number;
  x0: number;
  y0: number;
  h: number;
  target: number;
  iterations: number;
  lastTermMagnitude: number;
}

export interface TaylorStep {
  title: string;
  description: string;
  terms?: TaylorTerms;
}

export interface TaylorTerms {
  yPrime: number;
  yDoublePrime: number;
  yTriplePrime: number;
  yFourthPrime: number;
  term1: number;
  term2: number;
  term3: number;
  term4: number;
  deltaY: number;
}

export interface TaylorTableRow {
  step: number;
  x: number;
  y: number;
  yPrime: number;
  yDoublePrime: number;
  yTriplePrime: number;
  yFourthPrime: number;
}

// ---------- UTILITIES ----------
function fmt(n: number, d: number = 4): string {
  return parseFloat(n.toFixed(d)).toString();
}

// ============================================================
// DETERMINANT (LU decomposition / cofactor expansion)
// ============================================================
export function computeDeterminant(matrix: number[][]): number {
  const n = matrix.length;
  if (n === 0) return 0;
  if (n === 1) return matrix[0][0];
  if (n === 2) return matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0];

  // Use Gaussian elimination for larger matrices
  const aug = matrix.map(r => [...r]);
  let det = 1;
  let swaps = 0;

  for (let k = 0; k < n; k++) {
    let maxRow = k;
    let maxVal = Math.abs(aug[k][k]);
    for (let i = k + 1; i < n; i++) {
      if (Math.abs(aug[i][k]) > maxVal) {
        maxVal = Math.abs(aug[i][k]);
        maxRow = i;
      }
    }
    if (maxRow !== k) {
      [aug[k], aug[maxRow]] = [aug[maxRow], aug[k]];
      swaps++;
    }
    if (Math.abs(aug[k][k]) < 1e-12) return 0;
    det *= aug[k][k];
    for (let i = k + 1; i < n; i++) {
      const factor = aug[i][k] / aug[k][k];
      for (let j = k + 1; j < n; j++) {
        aug[i][j] -= factor * aug[k][j];
      }
    }
  }
  return swaps % 2 === 0 ? det : -det;
}

export function computeTrace(matrix: number[][]): number {
  return matrix.reduce((sum, row, i) => sum + row[i], 0);
}

export function isSymmetric(matrix: number[][]): boolean {
  const n = matrix.length;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (Math.abs(matrix[i][j] - matrix[j][i]) > 1e-10) return false;
    }
  }
  return true;
}

// ============================================================
// FROBENIUS NORM
// ============================================================
export function computeNorm(A: number[][]): number {
  let sum = 0;
  for (let i = 0; i < A.length; i++) {
    for (let j = 0; j < A[i].length; j++) {
      sum += A[i][j] * A[i][j];
    }
  }
  return Math.sqrt(sum);
}

// ============================================================
// MATRIX INVERSE (Gauss-Jordan)
// ============================================================
export function computeInverse(A: number[][]): number[][] {
  const n = A.length;
  // Build augmented matrix [A | I]
  const aug: number[][] = A.map((row, i) => {
    const identityRow = new Array(n).fill(0);
    identityRow[i] = 1;
    return [...row, ...identityRow];
  });

  // Forward elimination with partial pivoting
  for (let k = 0; k < n; k++) {
    // Find pivot
    let maxRow = k;
    let maxVal = Math.abs(aug[k][k]);
    for (let i = k + 1; i < n; i++) {
      if (Math.abs(aug[i][k]) > maxVal) {
        maxVal = Math.abs(aug[i][k]);
        maxRow = i;
      }
    }
    if (maxRow !== k) {
      [aug[k], aug[maxRow]] = [aug[maxRow], aug[k]];
    }
    if (Math.abs(aug[k][k]) < 1e-12) {
      throw new Error("Matrix is singular — cannot compute inverse.");
    }

    // Scale pivot row
    const pivot = aug[k][k];
    for (let j = 0; j < 2 * n; j++) {
      aug[k][j] /= pivot;
    }

    // Eliminate column k in all other rows
    for (let i = 0; i < n; i++) {
      if (i !== k) {
        const factor = aug[i][k];
        for (let j = 0; j < 2 * n; j++) {
          aug[i][j] -= factor * aug[k][j];
        }
      }
    }
  }

  // Extract inverse from right half
  return aug.map(row => row.slice(n));
}

// ============================================================
// CONDITION NUMBER
// ============================================================
export function computeConditionNumber(A: number[][]): number {
  const normA = computeNorm(A);
  try {
    const invA = computeInverse(A);
    const normInvA = computeNorm(invA);
    return normA * normInvA;
  } catch {
    return Infinity;
  }
}

// ============================================================
// POLYNOMIAL COEFFICIENTS (from Lagrange points)
// Returns [a0, a1, a2, ..., an] for P(x) = a0 + a1*x + a2*x^2 + ...
// ============================================================
export function computePolynomialCoefficients(points: [number, number][]): number[] {
  const n = points.length;
  // Start with [0, 0, ..., 0] (n coefficients)
  const coeffs = new Array(n).fill(0);

  for (let i = 0; i < n; i++) {
    const yi = points[i][1];
    const xi = points[i][0];

    // Compute basis polynomial L_i(x) = product of (x - xj)/(xi - xj) for j != i
    // Start with [yi] (constant polynomial yi)
    const basis: number[] = [yi];

    for (let j = 0; j < n; j++) {
      if (j === i) continue;
      const xj = points[j][0];
      const denom = xi - xj;

      // Multiply basis polynomial by (x - xj) / denom
      // (b0 + b1*x + ...) * (x - xj) / denom = (b0*x - b0*xj + b1*x^2 - b1*xj*x + ...) / denom
      const newBasis = new Array(basis.length + 1).fill(0);
      for (let k = 0; k < basis.length; k++) {
        newBasis[k] += -basis[k] * xj / denom;  // constant term
        newBasis[k + 1] += basis[k] / denom;       // x^(k+1) term
      }
      basis.splice(0, basis.length, ...newBasis);
    }

    // Add basis coefficients to total
    for (let k = 0; k < n; k++) {
      coeffs[k] += basis[k] || 0;
    }
  }

  return coeffs.map(c => parseFloat(c.toFixed(12)));
}

function safeEval(expr: string, x: number, y: number): number {
  try {
    // Replace ^ with ** first
    let e = expr.replace(/\^/g, "**");

    // IMPORTANT: Replace function names BEFORE the variable `e`
    // This prevents \be\b from matching inside "exp" or other function names
    e = e.replace(/\bsqrt\b/g, "Math.sqrt");
    e = e.replace(/\bexp\b/g, "Math.exp");
    e = e.replace(/\bsin\b/g, "Math.sin");
    e = e.replace(/\bcos\b/g, "Math.cos");
    e = e.replace(/\btan\b/g, "Math.tan");
    e = e.replace(/\blog\b/g, "Math.log");
    e = e.replace(/\babs\b/g, "Math.abs");
    e = e.replace(/\bpi\b/gi, "Math.PI");
    // Replace standalone `e` (not part of Math.exp, etc.) — now safe since functions are already replaced
    e = e.replace(/(?<![.\w])e(?![.\w])/g, "Math.E");

    const ns: Record<string, unknown> = {
      x, y, Math,
      sin: Math.sin, cos: Math.cos, tan: Math.tan,
      exp: Math.exp, log: Math.log, sqrt: Math.sqrt, abs: Math.abs,
      pi: Math.PI, e: Math.E,
    };

    const fn = new Function(...Object.keys(ns), `return (${e});`);
    const result = fn(...Object.values(ns));
    if (typeof result !== 'number' || !Number.isFinite(result)) {
      throw new Error(`Expression "${expr}" evaluated to non-finite value`);
    }
    return result;
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown evaluation error';
    throw new Error(`Error evaluating expression "${expr}": ${msg}`);
  }
}

// ============================================================
// 1. GAUSS ELIMINATION WITH PARTIAL PIVOTING
// ============================================================
export function gaussElimination(A: number[][], b: number[]): GaussResult {
  const n = b.length;
  const aug: number[][] = A.map((row, i) => [...row, b[i]]);
  const steps: GaussStep[] = [];

  steps.push({
    title: "Initial Augmented Matrix [A|b]",
    matrix: aug.map(r => [...r]),
    description: `Formed the ${n}×${n + 1} augmented matrix by combining coefficient matrix A and constant vector b.`,
  });

  // Forward Elimination
  for (let k = 0; k < n; k++) {
    let maxRow = k;
    let maxVal = Math.abs(aug[k][k]);
    for (let i = k + 1; i < n; i++) {
      if (Math.abs(aug[i][k]) > maxVal) {
        maxVal = Math.abs(aug[i][k]);
        maxRow = i;
      }
    }

    if (maxRow !== k) {
      [aug[k], aug[maxRow]] = [aug[maxRow], aug[k]];
      steps.push({
        title: `Row Swap (Pivot at column ${k})`,
        matrix: aug.map(r => [...r]),
        description: `Swapped Row ${k + 1} ↔ Row ${maxRow + 1} for numerical stability. |pivot| = ${fmt(aug[k][k])}.`,
      });
    }

    if (Math.abs(aug[k][k]) < 1e-12) {
      throw new Error("Matrix is singular or nearly singular — cannot solve.");
    }

    for (let i = k + 1; i < n; i++) {
      const factor = aug[i][k] / aug[k][k];
      for (let j = k; j <= n; j++) {
        aug[i][j] -= factor * aug[k][j];
      }
      steps.push({
        title: `Eliminate column ${k} in Row ${i + 1}`,
        matrix: aug.map(r => [...r]),
        description: `R${i + 1} = R${i + 1} − (${fmt(aug[i][k] + factor * aug[k][k])}/${fmt(aug[k][k])}) × R${k + 1}  →  factor = ${fmt(factor)}`,
      });
    }
  }

  steps.push({
    title: "Upper Triangular Matrix",
    matrix: aug.map(r => [...r]),
    description: "Forward elimination complete. All elements below the diagonal are zero.",
  });

  // Back Substitution
  const x = new Array(n).fill(0);
  const backSub: BackSubStep[] = [];

  for (let i = n - 1; i >= 0; i--) {
    let s = 0;
    for (let j = i + 1; j < n; j++) s += aug[i][j] * x[j];
    x[i] = (aug[i][n] - s) / aug[i][i];
    backSub.push({
      title: `Solve for x_${i + 1}`,
      value: x[i],
      description: `x_${i + 1} = (${fmt(aug[i][n])} − ${fmt(s)}) / ${fmt(aug[i][i])} = ${fmt(x[i])}`,
    });
  }

  backSub.reverse();

  return {
    steps,
    backSubstitution: backSub,
    solution: x,
    variables: Array.from({ length: n }, (_, i) => `x_${i + 1}`),
  };
}

// ============================================================
// 2. LAGRANGE INTERPOLATION
// ============================================================
export function lagrangeInterpolation(
  points: [number, number][],
  xEval: number
): LagrangeResult {
  const n = points.length;
  const xs = points.map(p => p[0]);
  const ys = points.map(p => p[1]);

  // BUG FIX: High-precision duplicate detection
  if (new Set(xs.map(v => Math.round(v * 1e10))).size < n) {
    throw new Error("Duplicate x-values found. All x-values must be distinct.");
  }

  const basisResults: BasisResult[] = [];
  const basisTable: BasisTableRow[] = [];
  let total = 0;
  let cumulative = 0;

  for (let i = 0; i < n; i++) {
    let li = 1;
    for (let j = 0; j < n; j++) {
      if (j !== i) li *= (xEval - xs[j]) / (xs[i] - xs[j]);
    }
    const contrib = ys[i] * li;
    total += contrib;
    cumulative += contrib;

    const factors = xs
      .filter((_, j) => j !== i)
      .map(xj => `(${xEval}−${xj})/(${xs[i]}−${xj})`)
      .join(" × ");

    basisResults.push({
      title: `Basis L_${i}(x)`,
      i,
      xi: xs[i],
      yi: ys[i],
      liValue: li,
      contribution: contrib,
      description:
        `L_${i}(${xEval}) = ${factors}\n` +
        `L_${i}(${xEval}) = ${fmt(li, 6)}\n` +
        `y_${i} × L_${i}(${xEval}) = ${ys[i]} × ${fmt(li, 6)} = ${fmt(contrib, 6)}`,
    });

    basisTable.push({
      i,
      xi: xs[i],
      yi: ys[i],
      liValue: li,
      contribution: contrib,
      cumulativeSum: cumulative,
    });
  }

  // Polynomial expression
  const polyParts = points.map(([xi, yi], i) => {
    const prods = xs
      .filter((_, j) => j !== i)
      .map(xj => `(x−${xj})/(${xi}−${xj})`)
      .join(" × ");
    return `${yi} × [${prods}]`;
  });
  const polynomialExpression = "P(x) = " + polyParts.join(" +\n       ");

  // Plot data — clamp y values to ±1000 to prevent chart blowup
  const xMin = Math.min(...xs);
  const xMax = Math.max(...xs);
  const margin = (xMax - xMin) * 0.3 || 1;
  const rangeStart = xMin - margin;
  const rangeEnd = xMax + margin;
  const plotX: number[] = [];
  const plotY: number[] = [];
  const clampVal = 1000;
  for (let t = rangeStart; t <= rangeEnd; t += (2 * margin + 1) / 200) {
    let v = 0;
    for (let i = 0; i < n; i++) {
      let li = 1;
      for (let j = 0; j < n; j++) {
        if (j !== i) li *= (t - xs[j]) / (xs[i] - xs[j]);
      }
      v += ys[i] * li;
    }
    // Clamp to prevent extreme chart values
    if (!Number.isFinite(v)) v = clampVal;
    v = Math.max(-clampVal, Math.min(clampVal, v));
    plotX.push(parseFloat(t.toFixed(4)));
    plotY.push(parseFloat(v.toFixed(6)));
  }

  return {
    basisResults,
    basisTable,
    polynomialExpression,
    total: parseFloat(total.toFixed(10)),
    xEval,
    plotX,
    plotY,
    dataXs: xs,
    dataYs: ys,
    n,
    degree: n - 1,
    interpolationRange: [parseFloat(rangeStart.toFixed(4)), parseFloat(rangeEnd.toFixed(4))],
  };
}

// ============================================================
// 3. TAYLOR METHOD (ODE Solver — 4th order)
// ============================================================
function computeDerivatives(
  fExpr: string,
  x: number,
  y: number
): { fv: number; ypp: number; yppp: number; ypppp: number } {
  const eps = 1e-7;

  const f = (xx: number, yy: number) => safeEval(fExpr, xx, yy);

  const fv = f(x, y);
  const fx = (f(x + eps, y) - f(x - eps, y)) / (2 * eps);
  const fy = (f(x, y + eps) - f(x, y - eps)) / (2 * eps);

  const ypp = fx + fy * fv;

  const fxx = (f(x + eps, y) - 2 * f(x, y) + f(x - eps, y)) / (eps * eps);
  const fxy =
    (f(x + eps, y + eps) - f(x + eps, y - eps) -
      f(x - eps, y + eps) + f(x - eps, y - eps)) /
    (4 * eps * eps);
  const fyy = (f(x, y + eps) - 2 * f(x, y) + f(x, y - eps)) / (eps * eps);

  const yppp = fxx + 2 * fxy * fv + fyy * fv * fv + fy * (fx + fy * fv);

  let ypppp = 0;
  try {
    const yppFunc = (xx: number, yy: number) => {
      const v = f(xx, yy);
      const _fx = (f(xx + eps, yy) - f(xx - eps, yy)) / (2 * eps);
      const _fy = (f(xx, yy + eps) - f(xx, yy - eps)) / (2 * eps);
      const _fxx = (f(xx + eps, yy) - 2 * f(xx, yy) + f(xx - eps, yy)) / (eps * eps);
      const _fxy =
        (f(xx + eps, yy + eps) - f(xx + eps, yy - eps) -
          f(xx - eps, yy + eps) + f(xx - eps, yy - eps)) /
        (4 * eps * eps);
      const _fyy = (f(xx, yy + eps) - 2 * f(xx, yy) + f(xx, yy - eps)) / (eps * eps);
      return _fxx + 2 * _fxy * v + _fyy * v * v + _fy * (_fx + _fy * v);
    };
    const dYpppDx = (yppFunc(x + eps, y) - yppFunc(x - eps, y)) / (2 * eps);
    const dYpppDy = (yppFunc(x, y + eps) - yppFunc(x, y - eps)) / (2 * eps);
    ypppp = dYpppDx + dYpppDy * fv;
    if (!Number.isFinite(ypppp)) ypppp = 0;
  } catch {
    ypppp = 0;
  }

  return { fv, ypp, yppp, ypppp };
}

export function taylorMethod(
  fExpr: string,
  x0: number,
  y0: number,
  h: number,
  xTarget: number
): TaylorResult {
  const steps: TaylorStep[] = [];
  const table: TaylorTableRow[] = [];
  let x = x0;
  let y = y0;
  const absH = Math.abs(h);
  const direction = xTarget > x0 ? 1 : -1;
  h = absH * direction;
  let iteration = 0;
  const maxIter = 10000;
  let lastTermMagnitude = 0;

  const { fv: f0, ypp: ypp0, yppp: yppp0, ypppp: ypppp0 } = computeDerivatives(fExpr, x, y);
  table.push({ step: 0, x, y, yPrime: f0, yDoublePrime: ypp0, yTriplePrime: yppp0, yFourthPrime: ypppp0 });

  steps.push({
    title: "Initial Conditions",
    description: `y' = f(x,y) = ${fExpr}\nx₀ = ${x0}, y₀ = ${y0}, h = ${absH}, target = ${xTarget}\ny' = ${fmt(f0)}, y'' = ${fmt(ypp0)}, y''' = ${fmt(yppp0)}, y'''' = ${fmt(ypppp0)}`,
  });

  while (
    (direction === 1 && x < xTarget - absH * 0.001) ||
    (direction === -1 && x > xTarget + absH * 0.001)
  ) {
    iteration++;
    if (iteration > maxIter) throw new Error("Max iterations reached. Try a larger step size.");

    const { fv, ypp, yppp, ypppp } = computeDerivatives(fExpr, x, y);
    const t1 = h * fv;
    const t2 = (h * h / 2) * ypp;
    const t3 = (h * h * h / 6) * yppp;
    const t4 = (h * h * h * h / 24) * ypppp;
    const deltaY = t1 + t2 + t3 + t4;
    lastTermMagnitude = Math.abs(t4);
    const yNew = y + deltaY;
    const xNew = x + h;

    steps.push({
      title: `Iteration ${iteration}: x → ${fmt(xNew)}`,
      description:
        `y'=${fmt(fv)}, y''=${fmt(ypp)}, y'''=${fmt(yppp)}, y''''=${fmt(ypppp)}\n` +
        `Δy = ${fmt(t1)} + ${fmt(t2)} + ${fmt(t3)} + ${fmt(t4)} = ${fmt(deltaY)}\n` +
        `y(${fmt(xNew)}) = ${fmt(y)} + ${fmt(deltaY)} = ${fmt(yNew)}`,
      terms: {
        yPrime: fv, yDoublePrime: ypp, yTriplePrime: yppp, yFourthPrime: ypppp,
        term1: t1, term2: t2, term3: t3, term4: t4, deltaY,
      },
    });

    x = xNew;
    y = yNew;

    if (!Number.isFinite(y)) throw new Error(`Solution diverged to non-finite value at iteration ${iteration}.`);

    const d = computeDerivatives(fExpr, x, y);
    table.push({ step: iteration, x, y, yPrime: d.fv, yDoublePrime: d.ypp, yTriplePrime: d.yppp, yFourthPrime: d.ypppp });
  }

  // Final step if needed
  if (Math.abs(x - xTarget) > absH * 0.001) {
    const remaining = xTarget - x;
    const { fv, ypp, yppp, ypppp } = computeDerivatives(fExpr, x, y);
    const t1 = remaining * fv;
    const t2 = (remaining * remaining / 2) * ypp;
    const t3 = (remaining * remaining * remaining / 6) * yppp;
    const t4 = (remaining ** 4 / 24) * ypppp;
    const deltaY = t1 + t2 + t3 + t4;
    lastTermMagnitude = Math.abs(t4);
    const yNew = y + deltaY;

    steps.push({
      title: `Final Step: adjusted h = ${fmt(remaining)}`,
      description: `y(${fmt(xTarget)}) = ${fmt(y)} + ${fmt(deltaY)} = ${fmt(yNew)}`,
      terms: {
        yPrime: fv, yDoublePrime: ypp, yTriplePrime: yppp, yFourthPrime: ypppp,
        term1: t1, term2: t2, term3: t3, term4: t4, deltaY,
      },
    });

    x = xTarget;
    y = yNew;
    iteration++;
    const d = computeDerivatives(fExpr, x, y);
    table.push({ step: iteration, x, y, yPrime: d.fv, yDoublePrime: d.ypp, yTriplePrime: d.yppp, yFourthPrime: d.ypppp });
  }

  return { steps, table, finalX: x, finalY: y, x0, y0, h: absH, target: xTarget, iterations: iteration, lastTermMagnitude };
}
