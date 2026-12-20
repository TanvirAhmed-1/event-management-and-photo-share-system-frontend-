"use client";

import React from "react";
import Link from "next/link";
import { Users, CheckCircle2, Crown, Utensils, ExternalLink } from "lucide-react";
import { useGetEventGuestsQuery } from "@/redux/features/guest/guestApi";

interface EventInspectGuestSummaryProps {
  eventId: string;
}

export default function EventInspectGuestSummary({
  eventId,
}: EventInspectGuestSummaryProps) {
  const { data: res, isLoading } = useGetEventGuestsQuery({ eventId });
  const summary = res?.data?.summary;

  if (isLoading) {
    return (
      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs text-slate-400">
        Loading guest &amp; RSVP summary...
      </div>
    );
  }

  if (!summary) return null;

  const meals = Object.entries(summary.mealBreakdown || {});

  return (
    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#172554]">
          <Users className="w-4 h-4 text-[#7C3AED]" />
          <span>Guest List, RSVP &amp; Check-In</span>
        </div>
        <Link
          href={`/dashboard/events/${eventId}?tab=guests`}
          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#7C3AED] hover:underline"
        >
          <span>Manage Guests</span>
          <ExternalLink className="w-3 h-3" />
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        <div className="p-2.5 rounded-xl bg-white border border-slate-200/70">
          <span className="text-[10px] text-slate-400 block">Invited</span>
          <span className="font-extrabold text-[#172554] tabular-nums">
            {summary.totalInvitedHeadcount} ({summary.totalRecords})
          </span>
        </div>
        <div className="p-2.5 rounded-xl bg-white border border-slate-200/70">
          <span className="text-[10px] text-slate-400 block">Confirmed vs Booked</span>
          <span className="font-extrabold text-emerald-700 tabular-nums">
            {summary.confirmedHeadcount} / {summary.bookedGuestCount}
          </span>
        </div>
        <div className="p-2.5 rounded-xl bg-white border border-slate-200/70">
          <span className="text-[10px] text-slate-400 inline-flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-[#7C3AED]" /> Checked In
          </span>
          <span className="font-extrabold text-[#7C3AED] tabular-nums block">
            {summary.checkedInHeadcount}
          </span>
        </div>
        <div className="p-2.5 rounded-xl bg-white border border-slate-200/70">
          <span className="text-[10px] text-slate-400 inline-flex items-center gap-1">
            <Crown className="w-3 h-3 text-[#F5B942]" /> VIP Guests
          </span>
          <span className="font-extrabold text-amber-700 tabular-nums block">
            {summary.vipHeadcount}
          </span>
        </div>
      </div>

      {meals.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-600">
          <Utensils className="w-3.5 h-3.5 text-amber-600" />
          {meals.map(([meal, count]) => (
            <span
              key={meal}
              className="px-2 py-0.5 rounded-full bg-white border border-slate-200 font-semibold"
            >
              {meal}: {count}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
