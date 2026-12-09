"use client";

import React from "react";
import {
  CheckCircle2,
  Clock,
  Sparkles,
  Wallet,
  CalendarClock,
  Camera,
  Star,
  XCircle,
  ArrowRight,
} from "lucide-react";

interface EventLifecycleStepperProps {
  event: any;
  onPayNextMilestone?: () => void;
  onOpenReview?: () => void;
}

export function formatEventStatusLabel(status?: string): string {
  switch (status) {
    case "DRAFT":
      return "Draft";
    case "PLANNING":
      return "Planning";
    case "BOOKING_IN_PROGRESS":
      return "Awaiting 30% Advance";
    case "PARTIALLY_CONFIRMED":
      return "Partially Confirmed";
    case "CONFIRMED":
      return "Confirmed & Stock Locked";
    case "IN_PROGRESS":
      return "Event Live Today";
    case "COMPLETED":
      return "Completed";
    case "CANCELLED":
      return "Cancelled";
    default:
      return status || "Booking Saved";
  }
}

export function getEventCountdownText(eventDate?: string | null, status?: string): string | null {
  if (status === "CANCELLED") return "Cancelled";
  if (status === "COMPLETED") return "Completed";
  if (!eventDate) return null;

  const target = new Date(eventDate);
  if (isNaN(target.getTime())) return null;

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfEvent = new Date(
    target.getFullYear(),
    target.getMonth(),
    target.getDate()
  ).getTime();

  const diffDays = Math.round((startOfEvent - startOfToday) / (24 * 60 * 60 * 1000));
  if (diffDays === 0) return "Event Today!";
  if (diffDays === 1) return "Tomorrow";
  if (diffDays > 1) return `In ${diffDays} Days`;
  return `${Math.abs(diffDays)} day(s) ago`;
}

export default function EventLifecycleStepper({
  event,
  onOpenReview,
}: EventLifecycleStepperProps) {
  if (!event) return null;

  const grandTotal = Number(event.budget?.grandTotal || 0);
  const paid = Number(event.budget?.paid || 0);
  const advanceRequired = Math.round(grandTotal * 0.3);
  const preEventTarget = Math.round(grandTotal * 0.8);

  const isCancelled = event.status === "CANCELLED";
  const isCompleted = event.status === "COMPLETED";
  const isAdvancePaid =
    grandTotal > 0 ? paid >= advanceRequired - 0.5 : event.status === "CONFIRMED";
  const isPreEventPaid = grandTotal > 0 ? paid >= preEventTarget - 0.5 : false;
  const isFullyPaid = grandTotal > 0 ? paid >= grandTotal - 0.5 : false;
  const hasPhotos = (event.photos?.length ?? event._count?.photos ?? 0) > 0;

  const countdown = getEventCountdownText(event.eventDate, event.status);

  const stages = [
    {
      label: "Booking Created",
      done: true,
      icon: CalendarClock,
    },
    {
      label: "30% Advance Paid",
      done: !isCancelled && isAdvancePaid,
      icon: Wallet,
    },
    {
      label: "Pre-Event Ready (80%)",
      done: !isCancelled && (isPreEventPaid || isCompleted),
      icon: Sparkles,
    },
    {
      label: "Settled & Event Day",
      done: !isCancelled && (isFullyPaid || isCompleted),
      icon: CheckCircle2,
    },
    {
      label: "AI Photos Shared",
      done: !isCancelled && hasPhotos && Boolean(event.entitlement?.isActive || isAdvancePaid),
      icon: Camera,
    },
  ];

  const getNextGuidance = () => {
    if (isCancelled) {
      return {
        tone: "rose",
        text: "This booking has been cancelled and its reserved service stock slots are released.",
      };
    }
    if (!isAdvancePaid && grandTotal > 0) {
      return {
        tone: "pink",
        text: `Pay your 30% Booking Advance (৳${advanceRequired.toLocaleString()}) below via bKash to lock your date and activate AI Photo Cloud.`,
      };
    }
    if (!isPreEventPaid && grandTotal > 0) {
      return {
        tone: "amber",
        text: "Your date is confirmed & stock is locked! Pay the 50% Pre-Event installment 5 days before the event for vendor & catering prep.",
      };
    }
    if (!isFullyPaid && grandTotal > 0) {
      return {
        tone: "purple",
        text: "80% Pre-Event milestone settled! Complete the final 20% settlement on event day and upload photos to share your Guest QR Standee.",
      };
    }
    if (!hasPhotos) {
      return {
        tone: "emerald",
        text: "100% Settled! Upload event photos above and share your Guest QR Standee so guests find selfies in seconds.",
      };
    }
    return {
      tone: "emerald",
      text: "Everything is active and photos are live! Share your Guest QR Standee or leave a quick review.",
    };
  };

  const guidance = getNextGuidance();

  return (
    <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/85 shadow-xs space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
            Event Management Lifecycle
          </span>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            <h2 className="text-base sm:text-lg font-extrabold text-[#172554]">
              {formatEventStatusLabel(event.status)}
            </h2>
            {countdown && (
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${
                  isCancelled
                    ? "bg-rose-50 text-rose-700 border border-rose-200"
                    : "bg-purple-50 text-[#7C3AED] border border-purple-200"
                }`}
              >
                <Clock className="w-3 h-3" />
                <span>{countdown}</span>
              </span>
            )}
          </div>
        </div>

        {onOpenReview && !isCancelled && isAdvancePaid && (
          <button
            type="button"
            onClick={onOpenReview}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-extrabold transition cursor-pointer shrink-0"
          >
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
            <span>Leave a Review</span>
          </button>
        )}
      </div>

      {isCancelled ? (
        <div className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-semibold">
          <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{guidance.text}</span>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {stages.map((st, idx) => {
              const Icon = st.icon;
              return (
                <div
                  key={st.label}
                  className={`p-3 rounded-2xl border flex items-center gap-2.5 text-xs transition ${
                    st.done
                      ? "bg-emerald-50/70 border-emerald-200 text-emerald-900"
                      : "bg-slate-50 border-slate-200/70 text-slate-500"
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${
                      st.done
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-200/80 text-slate-500"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[9px] font-bold uppercase opacity-70 block">
                      Step {idx + 1}
                    </span>
                    <span className="font-bold leading-tight block truncate">
                      {st.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div
            className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl border text-xs font-semibold ${
              guidance.tone === "pink"
                ? "bg-pink-50/70 border-pink-200 text-[#9D174D]"
                : guidance.tone === "amber"
                ? "bg-amber-50/70 border-amber-200 text-amber-900"
                : guidance.tone === "purple"
                ? "bg-purple-50/70 border-purple-200 text-[#5B21B6]"
                : "bg-emerald-50/70 border-emerald-200 text-emerald-800"
            }`}
          >
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            <span>{guidance.text}</span>
          </div>
        </>
      )}
    </div>
  );
}
