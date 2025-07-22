import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  // In real app, send email here
  return NextResponse.json({ ok: true });
}
