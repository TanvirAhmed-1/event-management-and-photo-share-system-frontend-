"use client";

import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { TabsContent } from "@/components/ui/tabs";
import { Download, Printer } from "lucide-react";

interface FinancialReportsTabProps {
  eventLedgers: any[];
  onOpenPrintReport: () => void;
  onExportEventPnLCsv: () => void;
  onExportPayrollCsv: () => void;
  onExportExpensesCsv: () => void;
}

export default function FinancialReportsTab({
  eventLedgers,
  onOpenPrintReport,
  onExportEventPnLCsv,
  onExportPayrollCsv,
  onExportExpensesCsv,
}: FinancialReportsTabProps) {
  return (
    <TabsContent value="reports">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Per-Event Revenue vs Cost vs Net Profit</CardTitle>
            <CardDescription>
              Visual profitability breakdown across recent events
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {eventLedgers.slice(0, 8).map((ev: any) => {
              const f = ev.financials;
              const maxRev = Math.max(
                1,
                ...eventLedgers.map((x: any) => x.financials.clientRevenue || 0)
              );
              const revPct = Math.round((f.clientRevenue / maxRev) * 100);
              const costPct = Math.round((f.totalCost / maxRev) * 100);

              return (
                <div key={ev.id} className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-[#172554] truncate">
                      {ev.title}
                    </span>
                    <span className="font-black text-emerald-700 shrink-0">
                      Net: ৳{f.netProfit.toLocaleString()} ({f.profitMarginPct}%)
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#172554] to-[#7C3AED]"
                        style={{ width: `${Math.max(4, revPct)}%` }}
                        title={`Revenue: ৳${f.clientRevenue.toLocaleString()}`}
                      />
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-amber-400"
                        style={{ width: `${Math.max(3, costPct)}%` }}
                        title={`Total Cost: ৳${f.totalCost.toLocaleString()}`}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
            <div className="flex items-center gap-4 pt-2 text-[11px] font-bold text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-2 rounded-full bg-[#7C3AED]" /> Client Revenue
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-2 rounded-full bg-amber-400" /> Crew + Operational Cost
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Download &amp; Print Reports</CardTitle>
            <CardDescription>
              Audit-ready financial exports for accounts &amp; university defense
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <button
              type="button"
              onClick={onOpenPrintReport}
              className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-[#172554] to-[#4C1D95] text-white text-xs font-extrabold shadow flex items-center justify-between cursor-pointer"
            >
              <span>Master P&amp;L Statement (PDF)</span>
              <Printer className="w-4 h-4 text-[#F5B942]" />
            </button>

            <button
              type="button"
              onClick={onExportEventPnLCsv}
              className="w-full py-3 px-4 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-extrabold flex items-center justify-between transition cursor-pointer"
            >
              <span>Export Event Profit &amp; Loss CSV</span>
              <Download className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onExportPayrollCsv}
              className="w-full py-3 px-4 rounded-2xl bg-purple-50 hover:bg-purple-100 border border-purple-200 text-[#6D28D9] text-xs font-extrabold flex items-center justify-between transition cursor-pointer"
            >
              <span>Export Worker Payroll &amp; Benefits CSV</span>
              <Download className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onExportExpensesCsv}
              className="w-full py-3 px-4 rounded-2xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-xs font-extrabold flex items-center justify-between transition cursor-pointer"
            >
              <span>Export Operational Expenses CSV</span>
              <Download className="w-4 h-4" />
            </button>
          </CardContent>
        </Card>
      </div>
    </TabsContent>
  );
}
