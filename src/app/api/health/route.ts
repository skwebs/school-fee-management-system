import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    status: "ok",
    service: "school-fee-management-system",
    timestamp: new Date().toISOString(),
  });
}
