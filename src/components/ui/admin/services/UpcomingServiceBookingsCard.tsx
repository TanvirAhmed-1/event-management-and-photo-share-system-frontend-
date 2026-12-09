"use client";

import React, { useMemo, useState } from "react";
import { CalendarDays, MapPin, Search, User } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { UpcomingServiceBookingRow } from "@/redux/features/serviceCatalog/serviceCatalogApi";

interface UpcomingServiceBookingsCardProps {
  bookings: UpcomingServiceBookingRow[];
  onInspectDate: (date: string) => void;
}

export default function UpcomingServiceBookingsCard({
  bookings,
  onInspectDate,
}: UpcomingServiceBookingsCardProps) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return bookings;
    return bookings.filter(
      (b) =>
        b.serviceName.toLowerCase().includes(q) ||
        b.eventTitle.toLowerCase().includes(q) ||
        (b.eventNo || "").toLowerCase().includes(q) ||
        b.clientName.toLowerCase().includes(q) ||
        b.date.includes(q)
    );
  }, [bookings, query]);

  return (
    <div className="rounded-2xl border border-slate-200/85 bg-white overflow-hidden shadow-xs">
      <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm sm:text-base font-extrabold text-[#172554] flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-[#7C3AED]" />
            <span>Upcoming Date-Wise Service Bookings ({filtered.length})</span>
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Track which service is booked on which date, for which event &amp; client, and daily slot usage.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by service, event, client or date..."
            className="pl-8 h-9 text-xs bg-slate-50"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <Table className="text-xs">
          <TableHeader className="bg-slate-50/90">
            <TableRow className="hover:bg-slate-50/90">
              <TableHead>Event Date</TableHead>
              <TableHead>Service</TableHead>
              <TableHead>Booked Event</TableHead>
              <TableHead>Client &amp; Venue</TableHead>
              <TableHead>Day Stock Usage</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-slate-400">
                  No upcoming service bookings found.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((row) => {
                const isFull = row.totalUsedOnDay >= row.stockLimitOnDay;
                return (
                  <TableRow key={row.selectionId}>
                    <TableCell className="font-bold text-[#172554] whitespace-nowrap tabular-nums">
                      <div>{row.date}</div>
                      {row.eventTime && (
                        <div className="text-[10px] font-medium text-slate-400 truncate max-w-[140px]">
                          {row.eventTime}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="font-bold text-[#172554]">{row.serviceName}</div>
                      <div className="text-[10px] text-slate-400">{row.categoryName}</div>
                    </TableCell>
                    <TableCell>
                      <div className="font-semibold text-[#172554] max-w-[200px] truncate">
                        {row.eventTitle}
                      </div>
                      {row.eventNo && (
                        <div className="text-[10px] font-mono text-[#7C3AED]">
                          {row.eventNo}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 font-medium text-slate-700">
                        <User className="w-3 h-3 text-slate-400 shrink-0" />
                        <span className="truncate max-w-[140px]">{row.clientName}</span>
                      </div>
                      {row.venue && (
                        <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-0.5">
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span className="truncate max-w-[160px]">{row.venue}</span>
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="tabular-nums">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold border ${
                          isFull
                            ? "bg-rose-50 text-rose-700 border-rose-200"
                            : "bg-purple-50 text-[#7C3AED] border-purple-200"
                        }`}
                      >
                        Qty {row.quantity} ({row.totalUsedOnDay}/{row.stockLimitOnDay} used)
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={row.eventStatus === "CONFIRMED" ? "success" : "secondary"}
                        className="text-[10px]"
                      >
                        {row.eventStatus}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <button
                        type="button"
                        onClick={() => onInspectDate(row.date)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-[#7C3AED] text-[11px] font-bold text-[#172554] hover:text-[#7C3AED] transition cursor-pointer whitespace-nowrap"
                      >
                        Inspect Date
                      </button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
