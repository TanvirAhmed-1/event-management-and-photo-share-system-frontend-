"use client";

import React from "react";
import {
  ShieldCheck,
  CreditCard,
  ArrowLeft,
  CheckCircle2,
  Printer,
  ExternalLink,
  Lock,
  Check,
  Sparkles,
  Wallet,
} from "lucide-react";
import { EventWizardState } from "./types";
import { calculateCosts } from "./EventCostSummary";
import { useGetPlatformSettingsQuery } from "@/redux/features/settings/settingsApi";
import Link from "next/link";

interface StepCheckoutConfirmProps {
  state: EventWizardState;
  setState: React.Dispatch<React.SetStateAction<EventWizardState>>;
  isLoggedIn: boolean;
  isSubmitting: boolean;
  confirmedInvoice: any | null;
  onBack: () => void;
  onConfirm: (e: React.FormEvent) => void;
  onPayAdvanceNow?: (eventId: string) => void;
}

export default function StepCheckoutConfirm({
  state,
  setState,
  isLoggedIn,
  isSubmitting,
  confirmedInvoice,
  onBack,
  onConfirm,
  onPayAdvanceNow,
}: StepCheckoutConfirmProps) {
  const { grandTotal, preEventAmount, finalSettlementAmount } = calculateCosts(state);
  const advance30 = Math.round(grandTotal * 0.3);
  const { data: settingsRes } = useGetPlatformSettingsQuery();
  const cancellationPolicy =
    settingsRes?.data?.cancellationPolicy ||
    "Full refund if cancelled 14+ days before event. 50% refund of advance if cancelled 7–13 days prior. Non-refundable within 7 days of event date.";

  // If booking is confirmed, show Invoice & Unique Booking ID
  if (confirmedInvoice) {
    return (
      <div className="bg-white rounded-2xl border border-emerald-200 p-6 sm:p-10 shadow-xl space-y-6">
        <div className="text-center space-y-3 pb-6 border-b border-slate-100">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <div className="inline-block px-3.5 py-1 rounded-full bg-purple-50 text-[#7C3AED] text-xs font-extrabold border border-purple-200">
            Booking ID: {confirmedInvoice.bookingId}
          </div>
          <h2 className="text-2xl font-extrabold text-[#172554]">
            Event Booking Confirmed!
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
            Your custom event has been saved to our system. Present your Booking ID for support or manage your AI photo gallery from your dashboard.
          </p>
        </div>

        {/* Invoice Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm bg-slate-50 rounded-2xl p-5">
          <div>
            <span className="text-slate-400 font-semibold block text-xs">Event Title</span>
            <span className="font-bold text-[#172554]">{confirmedInvoice.eventTitle}</span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold block text-xs">Date &amp; Time</span>
            <span className="font-bold text-[#172554]">
              {new Date(confirmedInvoice.eventDate).toLocaleDateString()} • {confirmedInvoice.eventTime}
            </span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold block text-xs">Venue</span>
            <span className="font-bold text-[#172554]">{confirmedInvoice.venue}</span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold block text-xs">Guest Count</span>
            <span className="font-bold text-[#172554] tabular-nums">{confirmedInvoice.guestCount} Guests</span>
          </div>
        </div>

        <div className="space-y-2.5 text-xs sm:text-sm border-t border-slate-100 pt-4 tabular-nums">
          <div className="flex justify-between text-slate-600">
            <span>Services &amp; Photography</span>
            <span className="font-bold">৳{Number(confirmedInvoice.servicesTotal).toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Food &amp; Catering</span>
            <span className="font-bold">৳{Number(confirmedInvoice.foodTotal).toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>VAT (5%)</span>
            <span className="font-bold">৳{Number(confirmedInvoice.vat).toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-base font-extrabold text-[#172554] pt-2.5 border-t border-slate-100">
            <span>Total Confirmed</span>
            <span>৳{Number(confirmedInvoice.grandTotal).toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-xs sm:text-sm font-bold text-amber-700">
            <span>Advance Required (30% Token)</span>
            <span>৳{Number(confirmedInvoice.advanceRequired || Math.round(confirmedInvoice.grandTotal * 0.3)).toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-xs sm:text-sm font-bold text-slate-600">
            <span>Balance Due</span>
            <span>৳{Number(confirmedInvoice.dueAmount).toLocaleString()}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
          {onPayAdvanceNow && confirmedInvoice.eventId && Number(confirmedInvoice.advancePaid || 0) <= 0 && (
            <button
              type="button"
              onClick={() => onPayAdvanceNow(confirmedInvoice.eventId)}
              className="inline-flex items-center gap-1.5 min-h-[46px] px-5 rounded-xl bg-[#E2136E] hover:bg-[#c80e60] text-white text-xs sm:text-sm font-extrabold shadow-md cursor-pointer"
            >
              <Wallet className="w-4 h-4" />
              <span>Pay 30% Advance via bKash</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 min-h-[46px] px-5 rounded-xl border border-slate-200 text-xs sm:text-sm font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print Booking Sheet</span>
          </button>
          <Link
            href={confirmedInvoice.eventId ? `/dashboard/events/${confirmedInvoice.eventId}` : "/dashboard/events"}
            className="inline-flex items-center gap-1.5 min-h-[46px] px-6 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs sm:text-sm font-extrabold shadow-md shadow-[#7C3AED]/20 cursor-pointer"
          >
            <span>Open Event Dashboard</span>
            <ExternalLink className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={onConfirm}
      className="bg-white rounded-2xl border border-slate-200/85 p-5 sm:p-7 shadow-xs space-y-6"
    >
      <div>
        <h2 className="text-lg font-extrabold text-[#172554] flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-[#7C3AED]" />
          <span>Checkout &amp; Booking Confirmation</span>
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Provide your contact details and choose a payment method to lock your date.
        </p>
      </div>

      {!isLoggedIn && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm text-amber-900 font-semibold">
            <Lock className="w-4 h-4 text-amber-600 shrink-0" />
            <span>Please sign in to save this booking to your account. Your selections are preserved!</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/login?redirect=/events/new"
              className="inline-flex items-center justify-center min-h-[40px] px-4 rounded-xl bg-[#172554] text-white text-xs font-bold whitespace-nowrap text-center"
            >
              Sign In Now
            </Link>
            <Link
              href="/register?redirect=/events/new"
              className="inline-flex items-center justify-center min-h-[40px] px-4 rounded-xl border border-amber-300 bg-white text-[#172554] text-xs font-bold whitespace-nowrap text-center"
            >
              Register
            </Link>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-[#172554] mb-1.5">Full Name *</label>
          <input
            type="text"
            required
            value={state.customerName}
            onChange={(e) => setState((p) => ({ ...p, customerName: e.target.value }))}
            placeholder="Tanvir Ahmed"
            className="w-full h-11 text-sm px-3.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#7C3AED] transition"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-[#172554] mb-1.5">Phone Number *</label>
          <input
            type="tel"
            required
            value={state.customerPhone}
            onChange={(e) => setState((p) => ({ ...p, customerPhone: e.target.value }))}
            placeholder="017XXXXXXXX"
            className="w-full h-11 text-sm px-3.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#7C3AED] transition"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-[#172554] mb-1.5">Email Address</label>
        <input
          type="email"
          value={state.customerEmail}
          onChange={(e) => setState((p) => ({ ...p, customerEmail: e.target.value }))}
          placeholder="you@example.com"
          className="w-full h-11 text-sm px-3.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#7C3AED] transition"
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-[#172554] mb-1.5">Additional Notes / Special Requests</label>
        <textarea
          rows={3}
          value={state.additionalRequirements}
          onChange={(e) => setState((p) => ({ ...p, additionalRequirements: e.target.value }))}
          placeholder="Stage color theme, dietary notes, or arrival instructions..."
          className="w-full text-sm p-3.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#7C3AED] transition"
        />
      </div>

      {/* 3-Stage Milestone Plan */}
      <div className="p-4 rounded-2xl bg-gradient-to-br from-purple-50/80 to-pink-50/40 border border-purple-200/80 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-extrabold text-[#172554] inline-flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#7C3AED]" />
            <span>Eventora 3-Stage Milestone Payment Plan</span>
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold">
            Auto-Unlocks AI Photo Cloud
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs tabular-nums">
          <div className="p-3 rounded-xl bg-white border border-pink-200/90">
            <span className="text-[10px] font-extrabold text-[#E2136E] uppercase">1. Booking Advance (30%)</span>
            <p className="text-sm font-black text-[#172554] mt-0.5">৳{advance30.toLocaleString()}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Locks date stock &amp; AI Photo Cloud</p>
          </div>
          <div className="p-3 rounded-xl bg-white border border-slate-200/80">
            <span className="text-[10px] font-extrabold text-slate-500 uppercase">2. Pre-Event (50%)</span>
            <p className="text-sm font-black text-[#172554] mt-0.5">৳{preEventAmount.toLocaleString()}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Pay 5 days prior for catering &amp; decor</p>
          </div>
          <div className="p-3 rounded-xl bg-white border border-slate-200/80">
            <span className="text-[10px] font-extrabold text-slate-500 uppercase">3. Final Settlement (20%)</span>
            <p className="text-sm font-black text-[#172554] mt-0.5">৳{finalSettlementAmount.toLocaleString()}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Remaining balance on event day</p>
          </div>
        </div>
      </div>

      {/* Transparent Cancellation & Refund Policy */}
      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/85 flex items-start gap-2.5 text-xs text-slate-600">
        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-extrabold text-[#172554]">Cancellation &amp; Refund Policy: </span>
          <span>{cancellationPolicy}</span>
        </div>
      </div>

      {/* Payment Option */}
      <div className="space-y-3 pt-2">
        <label className="block text-xs font-bold text-[#172554]">Payment Gateway / Option</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            {
              id: "BKASH",
              label: "bKash Sandbox (30% Advance)",
              desc: `Pay ৳${advance30.toLocaleString()} now to confirm event, unlock AI Photo Cloud & get invoice`,
            },
            {
              id: "CASH",
              label: "Book & Pay Later (Cash / Office)",
              desc: "Save booking draft now and pay installment via bKash or Admin anytime",
            },
          ].map((pm) => {
            const active = state.paymentMethod === pm.id;
            return (
              <button
                key={pm.id}
                type="button"
                onClick={() =>
                  setState((p) => ({
                    ...p,
                    paymentMethod: pm.id as any,
                    payAdvance: pm.id !== "CASH",
                  }))
                }
                className={`p-4 rounded-2xl border text-left transition flex items-start justify-between gap-2 cursor-pointer ${
                  active
                    ? pm.id === "BKASH"
                      ? "border-[#E2136E] bg-pink-50/50 ring-2 ring-[#E2136E]/15"
                      : "border-[#7C3AED] bg-purple-50/60 ring-2 ring-[#7C3AED]/15"
                    : "border-slate-200 hover:border-purple-200"
                }`}
              >
                <div>
                  <div className="text-sm font-bold text-[#172554]">{pm.label}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{pm.desc}</div>
                </div>
                {active && (
                  <span
                    className={`w-5 h-5 rounded-full text-white flex items-center justify-center shrink-0 mt-0.5 ${
                      pm.id === "BKASH" ? "bg-[#E2136E]" : "bg-[#7C3AED]"
                    }`}
                  >
                    <Check className="w-3 h-3" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 min-h-[46px] px-5 rounded-xl border border-slate-200 text-xs sm:text-sm font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <button
          type="submit"
          disabled={isSubmitting || !isLoggedIn}
          className={`inline-flex items-center gap-2 min-h-[46px] px-7 rounded-xl text-white text-xs sm:text-sm font-extrabold shadow-md transition disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap ${
            state.paymentMethod === "BKASH"
              ? "bg-[#E2136E] hover:bg-[#c80e60] shadow-pink-500/20"
              : "bg-[#7C3AED] hover:bg-[#6D28D9] shadow-[#7C3AED]/20"
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-[#F5B942]" />
          <span className="tabular-nums">
            {isSubmitting
              ? "Opening bKash Checkout..."
              : state.paymentMethod === "BKASH"
              ? `Pay ৳${advance30.toLocaleString()} (30% bKash) & Confirm`
              : `Save Booking Draft (৳${grandTotal.toLocaleString()})`}
          </span>
        </button>
      </div>
    </form>
  );
}
