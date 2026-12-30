import { NextResponse } from "next/server";
import { getPublicPeriodSnapshot } from "@/lib/period/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const snapshot = await getPublicPeriodSnapshot();
  return NextResponse.json(snapshot, {
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
}
