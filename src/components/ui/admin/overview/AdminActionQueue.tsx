"use client";

import React from "react";
import Link from "next/link";
import {
  CreditCard,
  Clock,
  Boxes,
  CalendarClock,
  ArrowRight,
  Zap,
} from "lucide-react";

interface AdminActionQueueProps {
  unpaidEventsCount: number;
  totalDueAmount: number;
  pendingApprovalCount: number;
  lowStockCount: number;
  upcoming7DaysCount: number;
}

export default function AdminActionQueue({
  unpaidEventsCount,
  totalDueAmount,
  pendingApprovalCount,
  lowStockCount,
  upcoming7DaysCount,
}: AdminActionQueueProps) {
  const queueCards = [
    {
      title: "Awaiting 30% Advance",
      metric: `${unpaidEventsCount} booking(s)`,
      sub: `৳${Number(totalDueAmount || 0).toLocaleString()} total due receivable`,
      href: "/admin/payments",
      cta: "Collect Payment",
      icon: CreditCard,
      tone:
        unpaidEventsCount > 0
          ? "border-pink-200 bg-pink-50/60 text-[#E2136E]"
          : "border-emerald-200 bg-emerald-50/50 text-emerald-700",
    },
    {
      title: "Pending Approval / Draft",
      metric: `${pendingApprovalCount} event(s)`,
      sub: "Review custom builds & confirm dates",
      href: "/admin/events",
      cta: "Review Events",
      icon: Clock,
      tone:
        pendingApprovalCount > 0
          ? "border-amber-200 bg-amber-50/60 text-amber-700"
          : "border-emerald-200 bg-emerald-50/50 text-emerald-700",
    },
    {
      title: "Low / Zero Daily Stock",
      metric: `${lowStockCount} service(s)`,
      sub: "Services with 0 or 1 slot/day limit",
      href: "/admin/services?tab=stock",
      cta: "Manage Stock",
      icon: Boxes,
      tone:
        lowStockCount > 0
          ? "border-rose-200 bg-rose-50/60 text-rose-700"
          : "border-emerald-200 bg-emerald-50/50 text-emerald-700",
    },
    {
      title: "Upcoming (Next 7 Days)",
      metric: `${upcoming7DaysCount} event(s)`,
      sub: "Assign photographers, stage & catering crew",
      href: "/admin/schedule",
      cta: "Open Roster",
      icon: CalendarClock,
      tone: "border-purple-200 bg-purple-50/60 text-[#7C3AED]",
    },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-[#F5B942]" />
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#172554]">
            Live Operations Action Queue
          </h2>
        </div>
        <span className="text-[11px] font-semibold text-slate-400">
          Priority workflows requiring attention
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 tabular-nums">
        {queueCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.title}
              href={card.href}
              className="group p-4 rounded-2xl bg-white border border-slate-200/85 hover:border-[#7C3AED]/50 shadow-2xs hover:shadow-md transition flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${card.tone}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#7C3AED] group-hover:translate-x-0.5 transition">
                  <span>{card.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>

              <div>
                <p className="text-[11px] font-bold text-slate-500">{card.title}</p>
                <p className="text-xl font-black text-[#172554] mt-0.5">{card.metric}</p>
                <p className="text-[11px] text-slate-500 mt-0.5 truncate">{card.sub}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
