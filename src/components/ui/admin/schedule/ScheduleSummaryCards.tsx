"use client";

import React from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { CalendarClock, Lock, ShieldAlert, Users } from "lucide-react";

interface ScheduleSummaryCardsProps {
  eventsCount: number;
  dateBlocksCount: number;
  totalShifts: number;
  workerConflicts: any[];
}

export default function ScheduleSummaryCards({
  eventsCount,
  dateBlocksCount,
  totalShifts,
  workerConflicts,
}: ScheduleSummaryCardsProps) {
  return (
    <>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-slate-200/85 border-t-2 border-t-[#7C3AED] shadow-xs">
          <CardContent className="p-5 flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-purple-50 border border-purple-200 text-[#7C3AED] flex items-center justify-center shrink-0">
              <CalendarClock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-black text-[#172554] tabular-nums">{eventsCount}</p>
              <p className="text-xs font-semibold text-slate-500">Scheduled Events</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200/85 border-t-2 border-t-rose-500 shadow-xs">
          <CardContent className="p-5 flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-black text-[#172554] tabular-nums">{dateBlocksCount}</p>
              <p className="text-xs font-semibold text-slate-500">Custom Date Rules</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200/85 border-t-2 border-t-emerald-500 shadow-xs">
          <CardContent className="p-5 flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-black text-[#172554] tabular-nums">{totalShifts}</p>
              <p className="text-xs font-semibold text-slate-500">Assigned Crew Shifts</p>
            </div>
          </CardContent>
        </Card>

        <Card
          className={`border-slate-200/85 border-t-2 shadow-xs ${
            workerConflicts.length > 0 ? "border-t-amber-500" : "border-t-sky-500"
          }`}
        >
          <CardContent className="p-5 flex items-center gap-3.5">
            <div
              className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${
                workerConflicts.length > 0
                  ? "bg-amber-50 border-amber-200 text-amber-600"
                  : "bg-sky-50 border-sky-200 text-sky-600"
              }`}
            >
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-black text-[#172554] tabular-nums">
                {workerConflicts.length}
              </p>
              <p className="text-xs font-semibold text-slate-500">Crew Date Conflicts</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {workerConflicts.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-900">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-extrabold">
                Worker Double-Booking Detected on {workerConflicts.length} Date(s)
              </p>
              <p className="text-amber-800 mt-0.5">
                {workerConflicts
                  .slice(0, 2)
                  .map(
                    (c: any) =>
                      `${c.staffName} on ${c.date} (${c.eventTitles.join(" & ")})`
                  )
                  .join(" • ")}
              </p>
            </div>
          </div>
          <Badge variant="warning">Review Crew Roster</Badge>
        </div>
      )}
    </>
  );
}
