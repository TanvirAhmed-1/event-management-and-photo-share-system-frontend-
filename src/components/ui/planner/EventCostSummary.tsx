"use client";

import React from "react";
import { EventWizardState } from "./types";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Camera,
  MapPin,
  Receipt,
  Users,
  Utensils,
  Wrench,
} from "lucide-react";

interface EventCostSummaryProps {
  state: EventWizardState;
  step?: 1 | 2 | 3;
  confirmedInvoice?: any | null;
  onBack?: () => void;
  onNext?: () => void;
}

export function calculateCosts(state: EventWizardState) {
  const guestCount = Math.max(1, state.guestCount || 1);

  const foodCost = state.selectedFoods.reduce(
    (sum, f) => sum + f.pricePerPerson * guestCount,
    0
  );

  let photographyCost = 0;
  let addonsCost = 0;
  let photoCount = 0;
  let addonsCount = 0;

  state.selectedServices.forEach((s) => {
    let line = s.basePrice * s.quantity;
    if (s.pricingModel === "PER_PERSON") line = s.basePrice * guestCount * s.quantity;
    else if (s.pricingModel === "PER_HOUR") line = s.basePrice * (s.hours || state.photographyHours || 4) * s.quantity;

    if (s.isPhotography || s.name.toLowerCase().includes("photo") || s.name.toLowerCase().includes("video")) {
      photographyCost += line;
      photoCount += 1;
    } else {
      addonsCost += line;
      addonsCount += 1;
    }
  });

  const subtotal = foodCost + photographyCost + addonsCost;
  const vat = Math.round(subtotal * 0.05);
  const grandTotal = subtotal + vat;
  const advanceAmount = state.payAdvance ? Math.round(grandTotal * 0.3) : 0;
  const preEventAmount = Math.round(grandTotal * 0.5);
  const finalSettlementAmount = Math.max(0, grandTotal - Math.round(grandTotal * 0.3) - preEventAmount);

  return {
    foodCost,
    photographyCost,
    addonsCost,
    photoCount,
    addonsCount,
    subtotal,
    vat,
    grandTotal,
    advanceAmount,
    preEventAmount,
    finalSettlementAmount,
  };
}

export default function EventCostSummary({
  state,
  step = 1,
  confirmedInvoice = null,
  onBack,
  onNext,
}: EventCostSummaryProps) {
  const {
    foodCost,
    photographyCost,
    addonsCost,
    photoCount,
    addonsCount,
    subtotal,
    vat,
    grandTotal,
    advanceAmount,
    preEventAmount,
    finalSettlementAmount,
  } = calculateCosts(state);

  return (
    <aside className="bg-white rounded-2xl border border-slate-200/85 shadow-lg overflow-hidden sticky top-24">
      {/* Navy Receipt Header */}
      <div className="bg-[#172554] text-white p-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
            <Receipt className="w-4 h-4 text-[#F5B942]" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-extrabold leading-tight">Live Cost Summary</h3>
            <p className="text-[11px] text-slate-300 mt-0.5">Real-time estimate</p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-[#F5B942] text-[#172554] text-[10px] font-extrabold shrink-0 max-w-[120px] truncate">
          {state.eventTypeName || "Custom Event"}
        </span>
      </div>

      {/* Body */}
      <div className="p-5 space-y-5">
        {/* Quick Metadata */}
        <div className="space-y-2 text-xs text-slate-600 bg-slate-50 border border-slate-200/70 rounded-xl p-3.5">
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />
            <span className="truncate font-semibold text-[#172554]">
              {state.area ? `${state.area}, ${state.city}` : state.city || "Select Location"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />
            <span className="font-medium truncate">
              {state.eventDate || "Date not selected"} {state.eventTime ? `• ${state.eventTime}` : ""}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />
            <span className="font-bold text-[#172554] tabular-nums">{state.guestCount} Guests</span>
          </div>
        </div>

        {/* Price Breakdown */}
        <div className="space-y-3 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-slate-600 font-medium">
              <Utensils className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Food &amp; Catering ({state.selectedFoods.length})</span>
            </span>
            <span className="font-bold text-[#172554] tabular-nums">৳{foodCost.toLocaleString()}</span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-slate-600 font-medium">
              <Camera className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />
              <span>Photography &amp; Media ({photoCount})</span>
            </span>
            <span className="font-bold text-[#172554] tabular-nums">৳{photographyCost.toLocaleString()}</span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-slate-600 font-medium">
              <Wrench className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>Add-on Services ({addonsCount})</span>
            </span>
            <span className="font-bold text-[#172554] tabular-nums">৳{addonsCost.toLocaleString()}</span>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-slate-500">
            <span>Subtotal</span>
            <span className="font-semibold tabular-nums">৳{subtotal.toLocaleString()}</span>
          </div>

          <div className="flex items-center justify-between text-slate-500">
            <span>VAT (5%)</span>
            <span className="font-semibold tabular-nums">৳{vat.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Grand Total Footer */}
      <div className="p-5 bg-[#FAF8FF] border-t border-purple-100 space-y-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
            Total Estimated
          </span>
          <span className="text-2xl sm:text-3xl font-black text-[#7C3AED] tabular-nums">
            ৳{grandTotal.toLocaleString()}
          </span>
        </div>

        {grandTotal > 0 ? (
          <div className="space-y-1.5 text-[11px] bg-white border border-purple-200/80 p-3 rounded-xl tabular-nums">
            <div className="flex items-center justify-between font-extrabold text-[#E2136E]">
              <span>1. Booking Advance (30%)</span>
              <span>৳{Math.round(grandTotal * 0.3).toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between text-slate-600 font-semibold">
              <span>2. Pre-Event (50%, 5d prior)</span>
              <span>৳{preEventAmount.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between text-slate-600 font-semibold">
              <span>3. Final Settlement (20%)</span>
              <span>৳{finalSettlementAmount.toLocaleString()}</span>
            </div>
            <p className="text-[10px] text-emerald-700 font-bold pt-1 border-t border-slate-100">
              ★ 30% Advance locks service stock &amp; unlocks AI Photo Cloud
            </p>
          </div>
        ) : (
          <p className="text-[11px] text-slate-500 leading-snug">
            Add dishes or services in Step 2 to see your live itemized total.
          </p>
        )}

        {/* Sticky Sidebar Step Action Buttons */}
        {!confirmedInvoice && (onBack || onNext) && (
          <div className="pt-2.5 flex items-center gap-2">
            {step > 1 && onBack && (
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 transition cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
            )}

            {step < 3 && onNext && (
              <button
                type="button"
                onClick={onNext}
                className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] hover:from-[#6D28D9] hover:to-[#5B21B6] text-white text-xs font-extrabold shadow-md shadow-[#7C3AED]/20 transition cursor-pointer whitespace-nowrap"
              >
                <span>
                  {step === 1
                    ? "Continue to Builder"
                    : "Review & Checkout"}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
