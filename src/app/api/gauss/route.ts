import { NextRequest, NextResponse } from "next/server";
import { gaussElimination, computeDeterminant, computeTrace, isSymmetric, computeNorm, computeConditionNumber } from "@/lib/numerical";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { matrix, b } = body;

    const n = matrix.length;
    if (b.length !== n)
      return NextResponse.json({ error: `Matrix has ${n} rows but b has ${b.length} elements.` }, { status: 400 });
    for (const row of matrix)
      if (row.length !== n)
        return NextResponse.json({ error: "Matrix must be square." }, { status: 400 });

    const A = matrix.map((r: number[]) => r.map(Number));
    const bVec = b.map(Number);

    const result = gaussElimination(A, bVec);
    const det = computeDeterminant(A);
    const trace = computeTrace(A);
    const symmetric = isSymmetric(A);
    const norm = computeNorm(A);
    const cond = computeConditionNumber(A);

    // Compute residual norm ||Ax - b||_2
    const residual: number[] = [];
    for (let i = 0; i < n; i++) {
      let axi = 0;
      for (let j = 0; j < n; j++) {
        axi += A[i][j] * result.solution[j];
      }
      residual.push(axi - bVec[i]);
    }
    let residualNorm = 0;
    for (let i = 0; i < n; i++) {
      residualNorm += residual[i] * residual[i];
    }
    residualNorm = Math.sqrt(residualNorm);

    return NextResponse.json({
      ...result,
      determinant: det,
      trace,
      isSymmetric: symmetric,
      matrixNorm: norm,
      conditionNumber: cond,
      residualNorm,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
