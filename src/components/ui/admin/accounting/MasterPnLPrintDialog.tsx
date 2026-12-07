"use client";

import React from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Printer, X } from "lucide-react";
import type { AccountingSummary } from "./accountingUtils";

interface MasterPnLPrintDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dateStamp: string;
  summary: AccountingSummary;
  eventLedgers: any[];
}

export default function MasterPnLPrintDialog({
  open,
  onOpenChange,
  dateStamp,
  summary,
  eventLedgers,
}: MasterPnLPrintDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0 rounded-3xl">
        <div className="no-print sticky top-0 z-20 flex items-center justify-between px-6 py-3.5 bg-slate-50 border-b border-slate-200 rounded-t-3xl">
          <span className="text-xs font-extrabold text-[#172554]">
            Eventora Master Profit &amp; Loss Financial Statement
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#7C3AED] text-white text-xs font-bold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save A4 PDF</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="p-2 rounded-xl text-slate-500 hover:bg-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="eventora-print-area p-6 sm:p-8 bg-white space-y-6">
          <div className="flex items-start justify-between border-b-2 border-[#172554]/15 pb-4">
            <div>
              <h2 className="text-xl font-black text-[#172554]">
                Eventora — Master Event Profit &amp; Loss Statement
              </h2>
              <p className="text-xs text-slate-500">
                Executive Financial Audit: Revenue, Crew Wages/Benefits &amp; Operational Expenses
              </p>
            </div>
            <div className="text-right text-xs text-slate-600">
              <p className="font-bold text-[#172554]">Generated: {dateStamp}</p>
              <p>Total Events: {summary.totalEvents}</p>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold text-slate-500 uppercase block">
                Gross Revenue
              </span>
              <span className="text-base font-black text-[#172554]">
                ৳{summary.grossRevenue.toLocaleString()}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold text-slate-500 uppercase block">
                Crew Wages &amp; Benefits
              </span>
              <span className="text-base font-black text-[#6D28D9]">
                ৳{summary.totalStaffCost.toLocaleString()}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold text-slate-500 uppercase block">
                Operational Expenses
              </span>
              <span className="text-base font-black text-amber-700">
                ৳{summary.totalOperationalExpenses.toLocaleString()}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
              <span className="text-[10px] font-bold text-emerald-700 uppercase block">
                Net Profit ({summary.overallMarginPct}%)
              </span>
              <span className="text-base font-black text-emerald-700">
                ৳{summary.netProfit.toLocaleString()}
              </span>
            </div>
          </div>

          <table className="w-full text-left text-xs border border-slate-200">
            <thead className="bg-[#172554] text-white">
              <tr>
                <th className="py-2 px-3">Event</th>
                <th className="py-2 px-3 text-right">Revenue</th>
                <th className="py-2 px-3 text-right">Crew Pay</th>
                <th className="py-2 px-3 text-right">Ops Cost</th>
                <th className="py-2 px-3 text-right">Net Profit</th>
                <th className="py-2 px-3 text-right">Margin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {eventLedgers.map((ev: any) => (
                <tr key={ev.id}>
                  <td className="py-2 px-3 font-bold text-[#172554]">{ev.title}</td>
                  <td className="py-2 px-3 text-right">
                    ৳{ev.financials.clientRevenue.toLocaleString()}
                  </td>
                  <td className="py-2 px-3 text-right">
                    ৳{ev.financials.staffCost.toLocaleString()}
                  </td>
                  <td className="py-2 px-3 text-right">
                    ৳{ev.financials.operationalExpense.toLocaleString()}
                  </td>
                  <td className="py-2 px-3 text-right font-extrabold text-emerald-700">
                    ৳{ev.financials.netProfit.toLocaleString()}
                  </td>
                  <td className="py-2 px-3 text-right font-bold">
                    {ev.financials.profitMarginPct}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DialogContent>
    </Dialog>
  );
}
