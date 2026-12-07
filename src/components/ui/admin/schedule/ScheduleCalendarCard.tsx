"use client";

import React from "react";
import { Calendar } from "@/components/ui/calendar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface ScheduleCalendarCardProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  bookedDates: Date[];
  blockedDates: Date[];
  fullDates: Date[];
}

export default function ScheduleCalendarCard({
  selectedDate,
  onSelectDate,
  bookedDates,
  blockedDates,
  fullDates,
}: ScheduleCalendarCardProps) {
  return (
    <Card className="lg:col-span-5">
      <CardHeader className="pb-3">
        <CardTitle>Interactive Event Calendar</CardTitle>
        <CardDescription>
          Click any date to inspect bookings, block dates, or adjust capacity.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex justify-center border border-slate-100 rounded-2xl p-2 bg-slate-50/40">
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={(d) => d && onSelectDate(d)}
            defaultMonth={selectedDate}
            modifiers={{
              booked: bookedDates,
              blocked: blockedDates,
              full: fullDates,
            }}
            modifiersClassNames={{
              booked: "ring-2 ring-purple-300 bg-purple-50 text-[#7C3AED] font-extrabold",
              blocked: "bg-rose-50 text-rose-700 ring-2 ring-rose-300 font-extrabold",
              full: "bg-amber-50 text-amber-800",
            }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1 text-[11px] font-bold text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-purple-100 border border-purple-400" />
            Booked Event
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-rose-100 border border-rose-400" />
            Blocked / VIP Hold
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-[#7C3AED]" />
            Selected Date
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
