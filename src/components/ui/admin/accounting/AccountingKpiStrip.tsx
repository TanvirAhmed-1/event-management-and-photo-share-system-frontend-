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
      <Card className="border-slate-200/85 border-t-2 border-t-[#7C3AED] shadow-xs">
        <CardContent className="p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Gross Client Revenue</span>
            <div className="w-7 h-7 rounded-lg bg-purple-50 text-[#7C3AED] flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-[#172554] tabular-nums">
            ৳{summary.grossRevenue.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-500">
            Across {summary.totalEvents} booked events
          </p>
        </CardContent>
      </Card>

      <Card className="border-slate-200/85 border-t-2 border-t-amber-500 shadow-xs">
        <CardContent className="p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Total Costs (Crew + Ops)</span>
            <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Receipt className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-[#172554] tabular-nums">
            ৳{summary.totalCost.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-500 tabular-nums">
            Crew &amp; Benefits: ৳{summary.totalStaffCost.toLocaleString()} · Ops: ৳
            {summary.totalOperationalExpenses.toLocaleString()}
          </p>
        </CardContent>
      </Card>

      <Card
        className={
          summary.netProfit >= 0
            ? "bg-emerald-50/40 border-emerald-200 border-t-2 border-t-emerald-600 shadow-xs"
            : "bg-rose-50/40 border-rose-200 border-t-2 border-t-rose-600 shadow-xs"
        }
      >
        <CardContent className="p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold text-slate-600">
            <span>Net Event Profit (Lav)</span>
            <div
              className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                summary.netProfit >= 0
                  ? "bg-emerald-100/80 text-emerald-700"
                  : "bg-rose-100/80 text-rose-700"
              }`}
            >
              {summary.netProfit >= 0 ? (
                <TrendingUp className="w-4 h-4" />
              ) : (
                <TrendingDown className="w-4 h-4" />
              )}
            </div>
          </div>
          <p
            className={`text-2xl font-black tabular-nums ${
              summary.netProfit >= 0 ? "text-emerald-700" : "text-rose-700"
            }`}
          >
            ৳{summary.netProfit.toLocaleString()}
          </p>
          <p
            className={`text-[11px] font-bold tabular-nums ${
              summary.netProfit >= 0 ? "text-emerald-700" : "text-rose-700"
            }`}
          >
            Net Profit Margin: {summary.overallMarginPct}%
          </p>
        </CardContent>
      </Card>

      <Card className="border-slate-200/85 border-t-2 border-t-[#F5B942] shadow-xs">
        <CardContent className="p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Worker Dues &amp; Benefits</span>
            <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Gift className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-amber-700 tabular-nums">
            ৳{summary.totalStaffDue.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-500 tabular-nums">
            Paid: ৳{summary.totalStaffPaid.toLocaleString()} · Bonuses/Allowances: ৳
            {summary.totalStaffBenefits.toLocaleString()}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
