"use client";

import { FormEvent, useState } from "react";

type BookingFormProps = {
  packageId: number;
  packageTitle: string;
};

type SubmissionState = "idle" | "submitting" | "success" | "error";

export default function BookingForm({ packageId, packageTitle }: BookingFormProps) {
  const [state, setState] = useState<SubmissionState>("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setState("submitting");
    setMessage("");

    const formData = new FormData(event.currentTarget);
    const payload = {
      name: String(formData.get("name") ?? "").trim(),
      phone: String(formData.get("phone") ?? "").trim(),
      email: String(formData.get("email") ?? "").trim(),
      message: String(formData.get("message") ?? "").trim(),
      packageId,
    };

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        throw new Error(data.error ?? "Unable to submit enquiry");
      }

      event.currentTarget.reset();
      setState("success");
      setMessage(`Enquiry submitted for ${packageTitle}.`);
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Unable to submit enquiry");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input
        name="name"
        type="text"
        required
        placeholder="Your name"
        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-surf"
      />
      <input
        name="phone"
        type="tel"
        required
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
      <textarea
        name="message"
        rows={4}
        placeholder="Tell us your preferred dates or any requests"
        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-surf"
      />

      <button
        type="submit"
        disabled={state === "submitting"}
        className="w-full rounded-full bg-ember px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-500 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {state === "submitting" ? "Submitting..." : "Send enquiry"}
      </button>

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

