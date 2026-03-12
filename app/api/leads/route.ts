import { NextResponse } from "next/server";
import { createBooking, getPackageById } from "@/lib/repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function todayIsoDate() {
  return new Date().toISOString().slice(0, 10);
}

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
    const notes = body.message?.trim() ?? "";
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

    const defaultPlan = existingPackage.plans[0];
    const bookingId = await createBooking({
      name,
      phone,
      email,
      travelers: 1,
      startDate: todayIsoDate(),
      planId: defaultPlan.id,
      planName: defaultPlan.name,
      totalPrice: defaultPlan.pricePerPerson,
      notes,
      packageId,
    });

    return NextResponse.json(
      {
        message: "Lead captured as a booking request",
        data: { id: bookingId },
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }
}
