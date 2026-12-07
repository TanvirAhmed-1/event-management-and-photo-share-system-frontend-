"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Calendar } from "@/components/ui/calendar";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DATE_STATUS_BADGE,
  toDateKey,
  toUtcDateKey,
} from "@/components/ui/admin/schedule/scheduleUtils";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import { setSelectedScheduleDateKey } from "@/redux/features/admin/adminSlice";
import { useGetScheduleOverviewQuery } from "@/redux/features/operations/operationsApi";
import {
  ArrowRight,
  CalendarCheck2,
  CalendarClock,
  Clock,
  MapPin,
  Package,
  Phone,
  Sparkles,
  User,
  Users,
} from "lucide-react";

interface AdminDateBookingsOverviewProps {
  fallbackEvents?: any[];
}

const EVENT_STATUS_BADGE: Record<
  string,
  "success" | "warning" | "destructive" | "violet" | "secondary"
> = {
  CONFIRMED: "success",
  COMPLETED: "success",
  PLANNING: "violet",
  BOOKING_IN_PROGRESS: "warning",
  DRAFT: "secondary",
  CANCELLED: "destructive",
};

export default function AdminDateBookingsOverview({
  fallbackEvents = [],
}: AdminDateBookingsOverviewProps) {
  const dispatch = useAppDispatch();
  const storedDateKey = useAppSelector(
    (state) => state.admin.selectedScheduleDateKey
  );
  const { data: scheduleRes, isLoading } = useGetScheduleOverviewQuery(undefined);

  const overview = scheduleRes?.data;
  const settings = overview?.settings;
  const dateBlocks = useMemo(() => overview?.dateBlocks || [], [overview]);
  const events = useMemo(
    () => (overview?.events?.length ? overview.events : fallbackEvents),
    [overview, fallbackEvents]
  );

  const selectedDate = useMemo(
    () =>
      storedDateKey ? new Date(`${storedDateKey}T00:00:00`) : new Date(),
    [storedDateKey]
  );
  const [calendarMonth, setCalendarMonth] = useState<Date>(() => selectedDate);

  const maxPerDayDefault = Number(settings?.maxEventsPerDay || 1);

  const {
    eventsByDateKey,
    blocksByDateKey,
    bookedDates,
    blockedDates,
    fullDates,
    sortedBookedEntries,
  } = useMemo(() => {
    const evMap = new Map<string, any[]>();
    const blkMap = new Map<string, any>();

    for (const blk of dateBlocks) {
      const key = toUtcDateKey(blk.date);
      if (key) blkMap.set(key, blk);
    }

    for (const ev of events) {
      const key = toUtcDateKey(ev.eventDate);
      if (!key) continue;
      const arr = evMap.get(key) || [];
      arr.push(ev);
      evMap.set(key, arr);
    }

    const booked: Date[] = [];
    const blocked: Date[] = [];
    const full: Date[] = [];

    for (const [k, list] of evMap.entries()) {
      const d = new Date(`${k}T00:00:00`);
      booked.push(d);
      const cap = blkMap.get(k)?.maxEventsOverride ?? maxPerDayDefault;
      if (list.length >= cap) full.push(d);
    }

    for (const [k, blk] of blkMap.entries()) {
      if (
        blk.status === "BLOCKED" ||
        blk.status === "HOLIDAY" ||
        blk.status === "VIP_RESERVED"
      ) {
        blocked.push(new Date(`${k}T00:00:00`));
      }
    }

    const entries = Array.from(evMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([dateKey, list]) => ({
        dateKey,
        dateObj: new Date(`${dateKey}T00:00:00`),
        events: list,
      }));

    return {
      eventsByDateKey: evMap,
      blocksByDateKey: blkMap,
      bookedDates: booked,
      blockedDates: blocked,
      fullDates: full,
      sortedBookedEntries: entries,
    };
  }, [events, dateBlocks, maxPerDayDefault]);

  // On initial load (when no date is stored in Redux yet), jump to today's bookings if any, otherwise nearest upcoming booked date
  useEffect(() => {
    if (storedDateKey || sortedBookedEntries.length === 0) return;
    const todayKey = toDateKey(new Date());
    if (eventsByDateKey.has(todayKey)) {
      dispatch(setSelectedScheduleDateKey(todayKey));
      return;
    }

    const upcoming =
      sortedBookedEntries.find((entry) => entry.dateKey >= todayKey) ||
      sortedBookedEntries[0];

    if (upcoming) {
      dispatch(setSelectedScheduleDateKey(upcoming.dateKey));
      setCalendarMonth(upcoming.dateObj);
    }
  }, [storedDateKey, sortedBookedEntries, eventsByDateKey, dispatch]);

  const handleSelectDate = (date: Date) => {
    dispatch(setSelectedScheduleDateKey(toDateKey(date)));
    setCalendarMonth(date);
  };

  const selectedDateKey = toDateKey(selectedDate);
  const selectedDateEvents = eventsByDateKey.get(selectedDateKey) || [];
  const selectedDateBlock = blocksByDateKey.get(selectedDateKey) || null;
  const effectiveCapacity =
    selectedDateBlock?.maxEventsOverride !== null &&
    selectedDateBlock?.maxEventsOverride !== undefined
      ? Number(selectedDateBlock.maxEventsOverride)
      : selectedDateBlock?.status === "BLOCKED" ||
          selectedDateBlock?.status === "HOLIDAY"
        ? 0
        : maxPerDayDefault;

  return (
    <section className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-50 text-[#7C3AED] text-[10px] font-extrabold border border-purple-200 mb-1.5">
            <CalendarCheck2 className="w-3 h-3" />
            <span>Date-Based Event Bookings</span>
          </div>
          <h2 className="text-lg font-extrabold text-[#172554]">
            Event Bookings by Date
          </h2>
          <p className="text-xs text-slate-500">
            Select any calendar date or booked date chip to inspect which event bookings are scheduled.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleSelectDate(new Date())}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-purple-50 text-xs font-bold text-[#172554] hover:text-[#7C3AED] transition cursor-pointer"
          >
            Today
          </button>
          <Link
            href="/admin/schedule"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold shadow-xs transition"
          >
            <CalendarClock className="w-3.5 h-3.5" />
            <span>Schedule &amp; Crew</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Quick Booked Dates Strip */}
      {sortedBookedEntries.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 shrink-0 mr-1">
            Booked Dates ({sortedBookedEntries.length}):
          </span>
          {sortedBookedEntries.map((entry) => {
            const isSelected = entry.dateKey === selectedDateKey;
            const formatted = entry.dateObj.toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            });
            return (
              <button
                key={entry.dateKey}
                type="button"
                onClick={() => handleSelectDate(entry.dateObj)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition whitespace-nowrap cursor-pointer ${
                  isSelected
                    ? "bg-[#7C3AED] text-white border-[#7C3AED] shadow-sm shadow-[#7C3AED]/25"
                    : "bg-white text-[#172554] border-slate-200 hover:border-purple-300 hover:bg-purple-50/70"
                }`}
              >
                <span>{formatted}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                    isSelected
                      ? "bg-white/20 text-white"
                      : "bg-purple-100 text-[#7C3AED]"
                  }`}
                >
                  {entry.events.length}
                </span>
              </button>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Interactive Calendar */}
        <Card className="lg:col-span-5">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Booking Calendar</CardTitle>
            <CardDescription className="text-xs">
              Highlighted dates have active event bookings or holds.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-center border border-slate-100 rounded-2xl p-2 bg-slate-50/40">
              <Calendar
                mode="single"
                selected={selectedDate}
                month={calendarMonth}
                onMonthChange={setCalendarMonth}
                onSelect={(d) => d && handleSelectDate(d)}
                modifiers={{
                  booked: bookedDates,
                  blocked: blockedDates,
                  full: fullDates,
                }}
                modifiersClassNames={{
                  booked:
                    "ring-2 ring-purple-300 bg-purple-50 text-[#7C3AED] font-extrabold",
                  blocked:
                    "bg-rose-50 text-rose-700 ring-2 ring-rose-300 font-extrabold",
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
                Blocked / Hold
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-[#7C3AED]" />
                Selected
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Right: Bookings on Selected Date */}
        <Card className="lg:col-span-7">
          <CardHeader className="border-b border-slate-100 pb-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle className="text-base sm:text-lg">
                    {selectedDate.toLocaleDateString("en-US", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </CardTitle>
                  {selectedDateBlock ? (
                    <Badge
                      variant={
                        DATE_STATUS_BADGE[selectedDateBlock.status]?.variant ||
                        "warning"
                      }
                    >
                      {DATE_STATUS_BADGE[selectedDateBlock.status]?.label ||
                        selectedDateBlock.status}
                    </Badge>
                  ) : (
                    <Badge variant="success">Open for Bookings</Badge>
                  )}
                </div>
                <CardDescription className="mt-1 text-xs">
                  Bookings on {selectedDateKey}:{" "}
                  <strong className="text-[#172554]">
                    {selectedDateEvents.length} / {effectiveCapacity}
                  </strong>{" "}
                  slot{effectiveCapacity === 1 ? "" : "s"}
                  {selectedDateBlock?.reason
                    ? ` · ${selectedDateBlock.reason}`
                    : ""}
                </CardDescription>
              </div>

              <Link
                href="/admin/events"
                className="text-xs font-bold text-[#7C3AED] hover:underline shrink-0"
              >
                All Bookings →
              </Link>
            </div>
          </CardHeader>

          <CardContent className="pt-4">
            {isLoading && events.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">
                Loading date-wise event bookings...
              </div>
            ) : selectedDateEvents.length === 0 ? (
              <div className="py-12 px-4 text-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 space-y-2">
                <CalendarClock className="w-9 h-9 text-slate-300 mx-auto" />
                <p className="text-sm font-bold text-[#172554]">
                  No event bookings on {selectedDateKey}
                </p>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  {sortedBookedEntries.length > 0
                    ? "Click a highlighted date on the calendar or one of the Booked Dates above to view its event bookings."
                    : "When hosts create or book events with an event date, they will appear here by date."}
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {selectedDateEvents.map((ev: any) => {
                  const totalAmount = Number(
                    ev.budget?.grandTotal || ev.eventPackage?.basePrice || 0
                  );
                  const isPackageMode =
                    ev.bookingMode === "PACKAGE" || Boolean(ev.eventPackageId);

                  return (
                    <div
                      key={ev.id}
                      className="p-4 rounded-2xl border border-slate-200/90 bg-slate-50/60 hover:bg-white hover:border-purple-200 hover:shadow-sm transition space-y-2.5"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <h4 className="text-sm font-extrabold text-[#172554] truncate">
                              {ev.title}
                            </h4>
                            {ev.eventNo && (
                              <span className="px-1.5 py-0.5 rounded bg-slate-200/70 text-[10px] font-bold text-slate-600">
                                {ev.eventNo}
                              </span>
                            )}
                            <Badge variant="violet">
                              {ev.eventType?.name || "Event"}
                            </Badge>
                            <Badge
                              variant={
                                EVENT_STATUS_BADGE[ev.status] || "secondary"
                              }
                            >
                              {ev.status || "DRAFT"}
                            </Badge>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                            {ev.user?.name && (
                              <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                                <User className="w-3 h-3 text-[#7C3AED]" />
                                {ev.user.name}
                              </span>
                            )}
                            {ev.user?.phone && (
                              <span className="inline-flex items-center gap-1">
                                <Phone className="w-3 h-3 text-slate-400" />
                                {ev.user.phone}
                              </span>
                            )}
                            {ev.venue && (
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-[#7C3AED]" />
                                {ev.venue}
                              </span>
                            )}
                            {ev.eventTime && (
                              <span className="inline-flex items-center gap-1">
                                <Clock className="w-3 h-3 text-[#7C3AED]" />
                                {ev.eventTime}
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1">
                              <Users className="w-3 h-3 text-slate-400" />
                              {ev.guestCount || 100} Guests
                            </span>
                          </div>
                        </div>

                        <div className="text-left sm:text-right shrink-0">
                          <div className="text-sm font-black text-[#7C3AED]">
                            {totalAmount > 0
                              ? `৳${totalAmount.toLocaleString()}`
                              : "Custom Quote"}
                          </div>
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500">
                            {isPackageMode ? (
                              <>
                                <Package className="w-3 h-3 text-emerald-600" />
                                <span>
                                  {ev.eventPackage?.name || "Package Booking"}
                                </span>
                              </>
                            ) : (
                              <>
                                <Sparkles className="w-3 h-3 text-amber-500" />
                                <span>Custom Event Build</span>
                              </>
                            )}
                          </span>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <span className="text-slate-500 font-semibold">
                          Crew Assigned:{" "}
                          <strong className="text-[#172554]">
                            {ev.staffAssignments?.length || 0}
                          </strong>
                        </span>
                        <div className="flex items-center gap-3">
                          <Link
                            href="/admin/schedule"
                            className="font-bold text-[#7C3AED] hover:underline"
                          >
                            Assign Crew →
                          </Link>
                          <Link
                            href="/admin/events"
                            className="font-bold text-[#172554] hover:text-[#7C3AED]"
                          >
                            Manage Booking →
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
