import { NextRequest, NextResponse } from "next/server";
import { taylorMethod } from "@/lib/numerical";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { f, x0, y0, h, x_target } = body;

    if (!f || !f.trim()) return NextResponse.json({ error: "Function f(x,y) is required." }, { status: 400 });
    if (Number(h) === 0) return NextResponse.json({ error: "Step size h cannot be zero." }, { status: 400 });
    if (Number(x0) === Number(x_target)) return NextResponse.json({ error: "x₀ and target must differ." }, { status: 400 });

    // Validate expression
    try {
      const testResult = taylorMethod(f.trim(), Number(x0), Number(y0), Number(h), Number(x_target));
      if (!Number.isFinite(testResult.finalY))
        return NextResponse.json({ error: "Result is not finite. Check your function." }, { status: 400 });
      return NextResponse.json(testResult);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Evaluation error";
      return NextResponse.json({ error: `Invalid function: ${msg}` }, { status: 400 });
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
