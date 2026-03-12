"use client";

import { FormEvent, useDeferredValue, useState } from "react";
import { getTodayIsoDate } from "@/lib/date";
import { formatPrice } from "@/lib/format";
import type { PackagePlan } from "@/lib/types";

type BookingFormProps = {
  packageId: number;
  packageTitle: string;
  plans: PackagePlan[];
};

type SubmissionState = "idle" | "submitting" | "success" | "error";

export default function BookingForm({ packageId, packageTitle, plans }: BookingFormProps) {
  const defaultPlan = plans.find((plan) => plan.recommended) ?? plans[0];
  const [state, setState] = useState<SubmissionState>("idle");
  const [message, setMessage] = useState("");
  const [selectedPlanId, setSelectedPlanId] = useState(defaultPlan?.id ?? "");
  const [travelers, setTravelers] = useState("2");
  const deferredTravelers = useDeferredValue(travelers);

  const travelerCount = Math.max(1, Number(deferredTravelers) || 1);
  const selectedPlan = plans.find((plan) => plan.id === selectedPlanId) ?? defaultPlan;
  const totalPrice = selectedPlan ? selectedPlan.pricePerPerson * travelerCount : 0;
  const minStartDate = getTodayIsoDate();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setState("submitting");
    setMessage("");

    const formData = new FormData(event.currentTarget);
    const payload = {
      name: String(formData.get("name") ?? "").trim(),
      phone: String(formData.get("phone") ?? "").trim(),
      email: String(formData.get("email") ?? "").trim(),
      travelers: travelerCount,
      startDate: String(formData.get("startDate") ?? "").trim(),
      planId: selectedPlan?.id ?? "",
      notes: String(formData.get("notes") ?? "").trim(),
      packageId,
    };

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        throw new Error(data.error ?? "Unable to submit booking");
      }

      event.currentTarget.reset();
      setTravelers("2");
      setSelectedPlanId(defaultPlan?.id ?? "");
      setState("success");
      setMessage(
        `Booking request submitted for ${packageTitle} on the ${selectedPlan?.name ?? "selected"} plan.`,
      );
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Unable to submit booking");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-3">
        {plans.map((plan) => {
          const isActive = plan.id === selectedPlan?.id;
          const planTotal = plan.pricePerPerson * travelerCount;

          return (
            <label
              key={plan.id}
              className={`block cursor-pointer rounded-[24px] border p-4 transition ${
                isActive
                  ? "border-surf bg-teal-50/80 shadow-card"
                  : "border-slate-200 bg-white hover:border-surf/40"
              }`}
            >
              <input
                type="radio"
                name="planSelector"
                value={plan.id}
                checked={isActive}
                onChange={() => setSelectedPlanId(plan.id)}
                className="sr-only"
              />
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-base font-semibold text-slate-900">{plan.name}</span>
                    {plan.recommended ? (
                      <span className="rounded-full bg-ember px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-white">
                        Popular
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{plan.description}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Per person</p>
                  <p className="mt-1 text-lg font-semibold text-slate-900">
                    {formatPrice(plan.pricePerPerson)}
                  </p>
                </div>
              </div>
              <ul className="mt-4 flex flex-wrap gap-2">
                {plan.perks.map((perk) => (
                  <li
                    key={perk}
                    className="rounded-full bg-white/80 px-3 py-1.5 text-xs font-medium text-slate-600"
                  >
                    {perk}
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4 text-sm">
                <span className="text-slate-500">{travelerCount} travellers</span>
                <span className="font-semibold text-slate-900">{formatPrice(planTotal)}</span>
              </div>
            </label>
          );
        })}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <input
          name="name"
          type="text"
          required
          placeholder="Lead traveller name"
          className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-surf"
        />
        <input
          name="phone"
          type="tel"
          required
          inputMode="tel"
          placeholder="Phone number"
          className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-surf"
        />
        <input
          name="email"
          type="email"
          required
          placeholder="Email address"
          className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-surf"
        />
        <input
          name="travelers"
          type="number"
          min={1}
          required
          value={travelers}
          onChange={(event) => {
            setTravelers(event.target.value);
            setState("idle");
          }}
          className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-surf"
        />
        <input
          name="startDate"
          type="date"
          min={minStartDate}
          defaultValue={minStartDate}
          required
          className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-surf sm:col-span-2"
        />
      </div>

      <textarea
        name="notes"
        rows={4}
        placeholder="Special requests, room preferences, pickup details"
        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-surf"
      />

      <div className="rounded-[24px] bg-slate-900 px-5 py-4 text-white">
        <p className="text-xs uppercase tracking-[0.2em] text-slate-300">Estimated total</p>
        <div className="mt-2 flex items-end justify-between gap-4">
          <div>
            <p className="text-2xl font-semibold">{formatPrice(totalPrice)}</p>
            <p className="mt-1 text-sm text-slate-300">
              {selectedPlan?.name ?? "Selected"} plan for {travelerCount} traveller
              {travelerCount > 1 ? "s" : ""}
            </p>
          </div>
          <button
            type="submit"
            disabled={state === "submitting" || !selectedPlan}
            className="rounded-full bg-ember px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-500 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {state === "submitting" ? "Submitting..." : "Request booking"}
          </button>
        </div>
      </div>

      {message ? (
        <p
          className={`text-sm ${
            state === "success" ? "text-palm" : state === "error" ? "text-red-600" : "text-slate-600"
          }`}
        >
          {message}
        </p>
      ) : null}
    </form>
  );
}
