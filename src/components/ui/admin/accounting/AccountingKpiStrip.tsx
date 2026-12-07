"use client";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Gift, Receipt, TrendingDown, TrendingUp } from "lucide-react";
import type { AccountingSummary } from "./accountingUtils";

interface AccountingKpiStripProps {
  summary: AccountingSummary;
}

export default function AccountingKpiStrip({ summary }: AccountingKpiStripProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card className="border-purple-200/70">
        <CardContent className="p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Gross Client Revenue</span>
            <TrendingUp className="w-4 h-4 text-[#7C3AED]" />
          </div>
          <p className="text-2xl font-black text-[#172554]">
            ৳{summary.grossRevenue.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-500">
            Across {summary.totalEvents} booked events
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Total Costs (Crew + Ops)</span>
            <Receipt className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-black text-[#172554]">
            ৳{summary.totalCost.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-500">
            Crew &amp; Benefits: ৳{summary.totalStaffCost.toLocaleString()} · Ops: ৳
            {summary.totalOperationalExpenses.toLocaleString()}
          </p>
        </CardContent>
      </Card>

      <Card
        className={
          summary.netProfit >= 0
            ? "bg-gradient-to-br from-emerald-50/80 to-white border-emerald-200"
            : "bg-gradient-to-br from-rose-50/80 to-white border-rose-200"
        }
      >
        <CardContent className="p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold text-slate-600">
            <span>Net Event Profit (Lav)</span>
            {summary.netProfit >= 0 ? (
              <TrendingUp className="w-4 h-4 text-emerald-600" />
            ) : (
              <TrendingDown className="w-4 h-4 text-rose-600" />
            )}
          </div>
          <p
            className={`text-2xl font-black ${
              summary.netProfit >= 0 ? "text-emerald-700" : "text-rose-700"
            }`}
          >
            ৳{summary.netProfit.toLocaleString()}
          </p>
          <p className="text-[11px] font-bold text-emerald-700">
            Net Profit Margin: {summary.overallMarginPct}%
          </p>
        </CardContent>
      </Card>

      <Card className="border-amber-200/80">
        <CardContent className="p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Worker Dues &amp; Benefits</span>
            <Gift className="w-4 h-4 text-[#F5B942]" />
          </div>
          <p className="text-2xl font-black text-amber-700">
            ৳{summary.totalStaffDue.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-500">
            Paid: ৳{summary.totalStaffPaid.toLocaleString()} · Bonuses/Allowances: ৳
            {summary.totalStaffBenefits.toLocaleString()}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
