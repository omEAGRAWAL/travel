import { NextResponse } from "next/server";
import { parseTravelPackageInput } from "@/lib/package-payload";
import { deletePackage, updatePackage } from "@/lib/repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

function parseId(value: string) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function getErrorResponse(error: unknown) {
  if (error instanceof Error) {
    const status = error.message.includes("UNIQUE") ? 409 : 400;
    return NextResponse.json({ error: error.message }, { status });
  }

  return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
}

export async function PUT(request: Request, context: RouteContext) {
  const { id: idParam } = await context.params;
  const id = parseId(idParam);

  if (!id) {
    return NextResponse.json({ error: "Invalid package id" }, { status: 400 });
  }

  try {
    const payload = parseTravelPackageInput(await request.json());
    const updatedPackage = await updatePackage(id, payload);

    if (!updatedPackage) {
      return NextResponse.json({ error: "Package not found" }, { status: 404 });
    }

    return NextResponse.json({ data: updatedPackage });
  } catch (error) {
    return getErrorResponse(error);
  }
}

export async function DELETE(_: Request, context: RouteContext) {
  const { id: idParam } = await context.params;
  const id = parseId(idParam);

  if (!id) {
    return NextResponse.json({ error: "Invalid package id" }, { status: 400 });
  }

  const deleted = await deletePackage(id);

  if (!deleted) {
    return NextResponse.json({ error: "Package not found" }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
