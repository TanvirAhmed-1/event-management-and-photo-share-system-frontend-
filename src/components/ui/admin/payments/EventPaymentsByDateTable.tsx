"use client";

import React, { useMemo, useState } from "react";
import { format } from "date-fns";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Search,
  Calendar as CalendarIcon,
  Wallet,
  Sparkles,
  Users,
  MapPin,
  X,
  Loader2,
} from "lucide-react";

interface EventPaymentsByDateTableProps {
  events: any[];
  isLoading: boolean;
  onManageEventPayment: (event: any) => void;
}

export default function EventPaymentsByDateTable({
  events,
  isLoading,
  onManageEventPayment,
}: EventPaymentsByDateTableProps) {
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState("ALL");
  const [dateFilter, setDateFilter] = useState("");
  const [calOpen, setCalOpen] = useState(false);

  const selectedDateObj = dateFilter ? new Date(`${dateFilter}T00:00:00`) : undefined;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((ev) => {
      if (dateFilter && ev.eventDate) {
        const key = new Date(ev.eventDate).toISOString().slice(0, 10);
        if (key !== dateFilter) return false;
      } else if (dateFilter && !ev.eventDate) {
        return false;
      }

      const pct = ev.schedule?.paidPercent || 0;
      if (stageFilter === "UNPAID" && pct > 0) return false;
      if (stageFilter === "ADVANCE" && !(pct >= 29 && pct < 80)) return false;
      if (stageFilter === "PRE_EVENT" && !(pct >= 80 && pct < 100)) return false;
      if (stageFilter === "FULL" && !ev.schedule?.isFullyPaid) return false;

      if (!q) return true;
      return (
        String(ev.title || "").toLowerCase().includes(q) ||
        String(ev.eventNo || "").toLowerCase().includes(q) ||
        String(ev.customer?.name || "").toLowerCase().includes(q) ||
        String(ev.customer?.phone || "").toLowerCase().includes(q) ||
        String(ev.venue || "").toLowerCase().includes(q)
      );
    });
  }, [events, search, stageFilter, dateFilter]);

  return (
    <div className="space-y-4">
      {/* Filter Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200/85 p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search client, phone, event title, ref..."
              className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:bg-white focus:outline-none focus:border-[#7C3AED]"
            />
          </div>

          <Popover open={calOpen} onOpenChange={setCalOpen}>
            <PopoverTrigger>
              <button
                type="button"
                className="h-10 px-3.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white text-xs font-bold text-[#172554] inline-flex items-center gap-2 cursor-pointer"
              >
                <CalendarIcon className="w-3.5 h-3.5 text-[#7C3AED]" />
                <span>
                  {selectedDateObj ? format(selectedDateObj, "PPP") : "Filter by Event Date"}
                </span>
              </button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-auto p-1">
              <Calendar
                mode="single"
                selected={selectedDateObj}
                onSelect={(d) => {
                  if (!d) return;
                  setDateFilter(format(d, "yyyy-MM-dd"));
                  setCalOpen(false);
                }}
              />
            </PopoverContent>
          </Popover>

          {dateFilter && (
            <button
              type="button"
              onClick={() => setDateFilter("")}
              className="h-10 px-2.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Clear Date</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: "ALL", label: "All Events" },
            { id: "UNPAID", label: "Unpaid (0%)" },
            { id: "ADVANCE", label: "30% Advance" },
            { id: "PRE_EVENT", label: "80% Pre-Event" },
            { id: "FULL", label: "100% Paid" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStageFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold transition cursor-pointer ${
                stageFilter === tab.id
                  ? "bg-[#172554] text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200/85 overflow-x-auto shadow-xs">
        {isLoading ? (
          <div className="p-12 flex items-center justify-center gap-2 text-xs font-bold text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin text-[#7C3AED]" />
            <span>Loading bookings &amp; payment milestones...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400">
            No event bookings match your search or date filter.
          </div>
        ) : (
          <Table className="text-xs">
            <TableHeader className="bg-slate-50/90">
              <TableRow>
                <TableHead>Event &amp; Schedule Date</TableHead>
                <TableHead>Booked By (Customer)</TableHead>
                <TableHead>Percentage &amp; 3-Stage Status</TableHead>
                <TableHead className="text-right">Collected / Due</TableHead>
                <TableHead className="text-right">Office / Cash Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100 tabular-nums">
              {filtered.map((ev) => {
                const s = ev.schedule;
                const isCancelled = ev.status === "CANCELLED";
                return (
                  <TableRow key={ev.id} className="hover:bg-slate-50/60">
                    <TableCell className="py-3.5">
                      <p className="font-extrabold text-[#172554] max-w-[230px] truncate">
                        {ev.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 mt-1">
                        <span className="font-mono text-[#7C3AED] font-bold">
                          {ev.eventDate
                            ? new Date(ev.eventDate).toLocaleDateString()
                            : "Date TBD"}
                        </span>
                        {ev.eventNo && (
                          <span className="font-mono text-slate-400">{ev.eventNo}</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5">
                        <span className="inline-flex items-center gap-0.5 truncate max-w-[140px]">
                          <MapPin className="w-2.5 h-2.5" /> {ev.venue || "TBD"}
                        </span>
                        <span className="inline-flex items-center gap-0.5">
                          <Users className="w-2.5 h-2.5" /> {ev.guestCount || 0}
                        </span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <p className="font-bold text-[#172554]">
                        {ev.customer?.name || "Client"}
                      </p>
                      <p className="font-mono text-[11px] text-slate-600">
                        {ev.customer?.phone || "No phone"}
                      </p>
                      <p className="text-[10px] text-slate-400 truncate max-w-[160px]">
                        {ev.customer?.email}
                      </p>
                    </TableCell>

                    <TableCell>
                      <div className="space-y-1.5 min-w-[190px]">
                        <div className="flex items-center justify-between text-[11px] font-extrabold">
                          <span className="text-[#172554]">{s.paidPercent}% Paid</span>
                          {ev.aiCloud?.isActive && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] text-emerald-700">
                              <Sparkles className="w-3 h-3" /> AI Active
                            </span>
                          )}
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className={`h-full ${
                              s.isFullyPaid
                                ? "bg-emerald-500"
                                : s.isAdvancePaid
                                ? "bg-[#7C3AED]"
                                : "bg-[#E2136E]"
                            }`}
                            style={{ width: `${s.paidPercent}%` }}
                          />
                        </div>
                        <div className="flex items-center gap-1">
                          {s.milestones.map((m: any) => (
                            <span
                              key={m.key}
                              className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold ${
                                m.status === "PAID"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : m.status === "PARTIAL"
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-slate-100 text-slate-500"
                              }`}
                            >
                              {m.percentage}% {m.status === "PAID" ? "✓" : ""}
                            </span>
                          ))}
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="text-right">
                      <p className="font-extrabold text-emerald-700">
                        ৳{s.paid.toLocaleString()}
                      </p>
                      <p className="text-[11px] font-bold text-amber-700">
                        Due: ৳{s.dueAmount.toLocaleString()}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        of ৳{s.grandTotal.toLocaleString()}
                      </p>
                    </TableCell>

                    <TableCell className="text-right">
                      <button
                        type="button"
                        disabled={isCancelled}
                        onClick={() => onManageEventPayment(ev)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer disabled:opacity-45 ${
                          s.isFullyPaid
                            ? "border border-slate-200 bg-white text-[#172554] hover:border-[#7C3AED]"
                            : "bg-[#E2136E] hover:bg-[#c80e60] text-white shadow-2xs"
                        }`}
                      >
                        <Wallet className="w-3.5 h-3.5" />
                        <span>{s.isFullyPaid ? "Receipts" : "+ Collect Pay"}</span>
                      </button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
