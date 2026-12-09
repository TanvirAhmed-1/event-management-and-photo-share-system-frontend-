"use client";

import React from "react";
import { AlertTriangle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { ServiceStockOverviewResponse } from "@/redux/features/serviceCatalog/serviceCatalogApi";

interface ServiceStockSummaryStripProps {
  selectedDate: string;
  overview?: ServiceStockOverviewResponse;
}

export default function ServiceStockSummaryStrip({
  selectedDate,
  overview,
}: ServiceStockSummaryStripProps) {
  const summary = overview?.summary;

  return (
    <>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-slate-200/85 border-t-2 border-t-[#7C3AED]">
          <CardContent className="p-4 space-y-1">
            <span className="text-[11px] font-bold text-slate-500">
              Total Capacity ({selectedDate})
            </span>
            <p className="text-2xl font-black text-[#172554] tabular-nums">
              {summary?.totalDailyCapacity ?? 0}
            </p>
            <p className="text-[11px] text-slate-400">
              Across {summary?.totalServices ?? 0} active services
            </p>
          </CardContent>
        </Card>

        <Card className="border-slate-200/85 border-t-2 border-t-sky-500">
          <CardContent className="p-4 space-y-1">
            <span className="text-[11px] font-bold text-slate-500">Booked Slots on Date</span>
            <p className="text-2xl font-black text-sky-700 tabular-nums">
              {summary?.totalBookedOnDate ?? 0}
            </p>
            <p className="text-[11px] text-slate-400">Reserved by active events</p>
          </CardContent>
        </Card>

        <Card className="border-slate-200/85 border-t-2 border-t-emerald-500">
          <CardContent className="p-4 space-y-1">
            <span className="text-[11px] font-bold text-slate-500">Remaining Available</span>
            <p className="text-2xl font-black text-emerald-700 tabular-nums">
              {summary?.totalRemainingOnDate ?? 0}
            </p>
            <p className="text-[11px] text-slate-400">Auto-refreshes each new date</p>
          </CardContent>
        </Card>

        <Card className="border-slate-200/85 border-t-2 border-t-rose-500">
          <CardContent className="p-4 space-y-1">
            <span className="text-[11px] font-bold text-slate-500">Sold Out / Low Stock</span>
            <p className="text-2xl font-black text-rose-700 tabular-nums">
              {summary?.soldOutCount ?? 0}{" "}
              <span className="text-sm font-bold text-amber-600">
                / {summary?.lowStockCount ?? 0} low
              </span>
            </p>
            <p className="text-[11px] text-slate-400">On {selectedDate}</p>
          </CardContent>
        </Card>
      </div>

      {overview?.isDateBlocked && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-800 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>
            Date {selectedDate} is BLOCKED by Operations Schedule
            {overview.blockReason ? ` (${overview.blockReason})` : ""}. Effective remaining stock
            for all services is 0.
          </span>
        </div>
      )}
    </>
  );
}
