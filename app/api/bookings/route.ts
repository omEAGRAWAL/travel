import { NextResponse } from "next/server";
import { getTodayIsoDate } from "@/lib/date";
import { createBooking, getAllBookings, getPackageById } from "@/lib/repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isValidStartDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

export async function GET() {
  const bookings = await getAllBookings();
  return NextResponse.json({ data: bookings });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      phone?: string;
      email?: string;
      travelers?: number;
      startDate?: string;
      planId?: string;
      notes?: string;
      packageId?: number;
    };

    const name = body.name?.trim();
    const phone = body.phone?.trim();
    const email = body.email?.trim();
    const travelers = Number(body.travelers);
    const startDate = body.startDate?.trim() ?? "";
    const planId = body.planId?.trim() ?? "";
    const notes = body.notes?.trim() ?? "";
    const packageId = Number(body.packageId);

    if (!name || !phone || !email || Number.isNaN(packageId) || !planId) {
      return NextResponse.json(
        { error: "name, phone, email, packageId, and planId are required" },
        { status: 400 },
      );
    }

    if (!Number.isInteger(travelers) || travelers <= 0) {
      return NextResponse.json({ error: "travelers must be at least 1" }, { status: 400 });
    }

    if (!isValidStartDate(startDate)) {
      return NextResponse.json({ error: "startDate must be in YYYY-MM-DD format" }, { status: 400 });
    }

    if (startDate < getTodayIsoDate()) {
      return NextResponse.json({ error: "startDate cannot be in the past" }, { status: 400 });
    }

    const existingPackage = await getPackageById(packageId);

    if (!existingPackage) {
      return NextResponse.json({ error: "Package not found" }, { status: 404 });
    }

    const selectedPlan = existingPackage.plans.find((plan) => plan.id === planId);

    if (!selectedPlan) {
      return NextResponse.json({ error: "Selected plan not found" }, { status: 404 });
    }

    const totalPrice = selectedPlan.pricePerPerson * travelers;
    const bookingId = await createBooking({
      name,
      phone,
      email,
      travelers,
      startDate,
      planId: selectedPlan.id,
      planName: selectedPlan.name,
      totalPrice,
      notes,
      packageId,
    });

    return NextResponse.json(
      {
        message: "Booking created successfully",
        data: { id: bookingId, totalPrice },
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }
}
