import { NextRequest, NextResponse } from "next/server";
import { lagrangeInterpolation } from "@/lib/numerical";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { points, x_eval } = body;

    if (!points || points.length < 2)
      return NextResponse.json({ error: "At least 2 data points required." }, { status: 400 });

    const clean: [number, number][] = points.map((p: number[]) => [Number(p[0]), Number(p[1])]);

    const result = lagrangeInterpolation(clean, Number(x_eval));
    return NextResponse.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
