// src/app/fail/page.tsx
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const tran_id = url.searchParams.get("tran_id");
  const status = url.searchParams.get("status");
  const error = url.searchParams.get("error") || "Payment failed";

  console.error(`Payment failed for tran_id ${tran_id}: ${status}, ${error}`);

  return new NextResponse(
    `<html><body><h1>Payment Failed</h1><p>${error}. Redirecting to pricing...</p><script>window.location.href = "/pricing"; setTimeout(() => window.location.href = "/pricing", 3000);</script></body></html>`,
    { status: 200, headers: { "Content-Type": "text/html" } }
  );
}