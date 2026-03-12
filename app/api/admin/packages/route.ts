import { NextResponse } from "next/server";
import { parseTravelPackageInput } from "@/lib/package-payload";
import { createPackage, getAllPackages } from "@/lib/repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getErrorResponse(error: unknown) {
  if (error instanceof Error) {
    const status = error.message.includes("UNIQUE") ? 409 : 400;
    return NextResponse.json({ error: error.message }, { status });
  }

  return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
}

export async function GET() {
  const packages = await getAllPackages();
  return NextResponse.json({ data: packages });
}

export async function POST(request: Request) {
  try {
    const payload = parseTravelPackageInput(await request.json());
    const createdPackage = await createPackage(payload);

    return NextResponse.json({ data: createdPackage }, { status: 201 });
  } catch (error) {
    return getErrorResponse(error);
  }
}
