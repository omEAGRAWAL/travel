import { NextResponse } from "next/server";
import { createLead, getPackageById } from "@/lib/repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      phone?: string;
      email?: string;
      message?: string;
      packageId?: number;
    };

    const name = body.name?.trim();
    const phone = body.phone?.trim();
    const email = body.email?.trim();
    const message = body.message?.trim() ?? "";
    const packageId = Number(body.packageId);

    if (!name || !phone || !email || Number.isNaN(packageId)) {
      return NextResponse.json(
        { error: "name, phone, email, and packageId are required" },
        { status: 400 },
      );
    }

    const existingPackage = await getPackageById(packageId);

    if (!existingPackage) {
      return NextResponse.json({ error: "Package not found" }, { status: 404 });
    }

    const leadId = await createLead({
      name,
      phone,
      email,
      message,
      packageId,
    });

    return NextResponse.json(
      {
        message: "Lead created successfully",
        data: { id: leadId },
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }
}
