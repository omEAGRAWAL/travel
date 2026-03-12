import { NextRequest, NextResponse } from "next/server";
import { getAllPackages } from "@/lib/repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const destination = searchParams.get("destination") ?? undefined;
  const duration = searchParams.get("duration") ?? undefined;
  const maxPriceValue = searchParams.get("maxPrice");

  const packages = await getAllPackages({
    destination,
    duration,
    maxPrice: maxPriceValue ? Number(maxPriceValue) : undefined,
  });

  return NextResponse.json({ data: packages });
}

