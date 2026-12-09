"use client";

import React from "react";
import { Wallet, TrendingUp, Clock, CheckCircle2 } from "lucide-react";

interface AdminPaymentsKpiStripProps {
  kpis: {
    totalEvents: number;
    totalContractValue: number;
    totalCollected: number;
    totalDue: number;
    bkashCollected: number;
    officeManualCollected: number;
    unpaidEventsCount: number;
    advancePaidCount: number;
    fullyPaidCount: number;
  };
}

export default function AdminPaymentsKpiStrip({
  kpis,
}: AdminPaymentsKpiStripProps) {
  const collectionPct =
    kpis.totalContractValue > 0
      ? Math.min(100, Math.round((kpis.totalCollected / kpis.totalContractValue) * 100))
      : 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
      <div className="p-4 rounded-2xl bg-white border border-slate-200/85 shadow-2xs space-y-1.5">
        <div className="flex items-center justify-between text-xs font-bold text-slate-400">
          <span>TOTAL CONTRACT VALUE</span>
          <TrendingUp className="w-4 h-4 text-[#7C3AED]" />
        </div>
        <p className="text-2xl font-black text-[#172554]">
          ৳{Number(kpis.totalContractValue || 0).toLocaleString()}
        </p>
        <p className="text-[11px] font-semibold text-slate-500">
          {kpis.totalEvents} active bookings &bull; {collectionPct}% collected overall
        </p>
      </div>

      <div className="p-4 rounded-2xl bg-white border border-emerald-200/90 shadow-2xs space-y-1.5">
        <div className="flex items-center justify-between text-xs font-bold text-emerald-700">
          <span>COLLECTED REVENUE</span>
          <Wallet className="w-4 h-4 text-emerald-600" />
        </div>
        <p className="text-2xl font-black text-emerald-700">
          ৳{Number(kpis.totalCollected || 0).toLocaleString()}
        </p>
        <p className="text-[11px] font-semibold text-slate-500">
          bKash: ৳{Number(kpis.bkashCollected || 0).toLocaleString()} &bull; Office/Bank: ৳
          {Number(kpis.officeManualCollected || 0).toLocaleString()}
        </p>
      </div>

      <div className="p-4 rounded-2xl bg-white border border-amber-200/90 shadow-2xs space-y-1.5">
        <div className="flex items-center justify-between text-xs font-bold text-amber-700">
          <span>RECEIVABLE DUE BALANCE</span>
          <Clock className="w-4 h-4 text-amber-600" />
        </div>
        <p className="text-2xl font-black text-amber-700">
          ৳{Number(kpis.totalDue || 0).toLocaleString()}
        </p>
        <p className="text-[11px] font-semibold text-slate-500">
          Across {kpis.unpaidEventsCount + kpis.advancePaidCount} partially/unpaid events
        </p>
      </div>

      <div className="p-4 rounded-2xl bg-white border border-slate-200/85 shadow-2xs space-y-1.5">
        <div className="flex items-center justify-between text-xs font-bold text-slate-400">
          <span>PAYMENT MILESTONES</span>
          <CheckCircle2 className="w-4 h-4 text-[#E2136E]" />
        </div>
        <div className="flex items-center gap-2 pt-0.5 text-xs font-extrabold">
          <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700">
            {kpis.unpaidEventsCount} Unpaid
          </span>
          <span className="px-2 py-0.5 rounded-full bg-pink-50 text-[#E2136E]">
            {kpis.advancePaidCount} 30%+
          </span>
          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
            {kpis.fullyPaidCount} Full
          </span>
        </div>
        <p className="text-[11px] text-slate-500 pt-0.5">
          Click any event below to add office/bank pay
        </p>
      </div>
    </div>
  );
}
