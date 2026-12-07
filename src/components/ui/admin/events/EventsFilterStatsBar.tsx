"use client";

import React from "react";
import Link from "next/link";
import { Calendar, Search, Settings, Package, Sliders } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BookingModeFilter, PlatformCapacitySettings } from "./eventAdminUtils";

interface EventsFilterStatsBarProps {
  settings: PlatformCapacitySettings;
  modeCounts: { total: number; pkg: number; custom: number };
  bookingModeFilter: BookingModeFilter;
  onBookingModeChange: (mode: BookingModeFilter) => void;
  search: string;
  onSearchChange: (val: string) => void;
  eventTypeFilter: string;
  onEventTypeFilterChange: (val: string) => void;
  statusFilter: string;
  onStatusFilterChange: (val: string) => void;
  eventTypes: any[];
}

export default function EventsFilterStatsBar({
  settings,
  modeCounts,
  bookingModeFilter,
  onBookingModeChange,
  search,
  onSearchChange,
  eventTypeFilter,
  onEventTypeFilterChange,
  statusFilter,
  onStatusFilterChange,
  eventTypes,
}: EventsFilterStatsBarProps) {
  return (
    <>
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-[#172554] flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#7C3AED]" />
            Platform Events, Package &amp; Custom Booking Requests
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Inspect user custom builds &amp; package bookings, edit selected services or catering dishes, approve dates, and resolve conflicts.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/admin/settings"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-[#7C3AED] text-xs font-bold border border-purple-200 transition"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Limit: {settings.maxEventsPerDay}/day</span>
          </Link>
        </div>
      </div>

      {/* Booking Mode Tabs + Multi-Filter Toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200/70 bg-slate-50/70 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200/80">
            <button
              type="button"
              onClick={() => onBookingModeChange("ALL")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                bookingModeFilter === "ALL"
                  ? "bg-[#172554] text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              All Requests ({modeCounts.total})
            </button>
            <button
              type="button"
              onClick={() => onBookingModeChange("CUSTOM")}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                bookingModeFilter === "CUSTOM"
                  ? "bg-[#7C3AED] text-white"
                  : "text-slate-600 hover:bg-purple-50 hover:text-[#7C3AED]"
              }`}
            >
              <Sliders className="w-3 h-3" />
              <span>Custom Builds ({modeCounts.custom})</span>
            </button>
            <button
              type="button"
              onClick={() => onBookingModeChange("PACKAGE")}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                bookingModeFilter === "PACKAGE"
                  ? "bg-amber-500 text-[#172554]"
                  : "text-slate-600 hover:bg-amber-50 hover:text-amber-800"
              }`}
            >
              <Package className="w-3 h-3" />
              <span>Package Bookings ({modeCounts.pkg})</span>
            </button>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 flex-1 sm:flex-initial justify-end">
            <div className="relative flex-1 sm:w-56 min-w-[180px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                type="text"
                placeholder="Search event, host, venue..."
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                className="pl-9 h-9 text-xs bg-white w-full"
              />
            </div>

            <Select
              value={eventTypeFilter}
              onValueChange={onEventTypeFilterChange}
              className="w-full sm:w-40 shrink-0"
            >
              <SelectTrigger className="h-9 text-xs bg-white">
                <SelectValue placeholder="All Event Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Event Types</SelectItem>
                {eventTypes.map((et: any) => (
                  <SelectItem key={et.id} value={et.id}>
                    {et.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={statusFilter}
              onValueChange={onStatusFilterChange}
              className="w-full sm:w-36 shrink-0"
            >
              <SelectTrigger className="h-9 text-xs bg-white">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Status</SelectItem>
                <SelectItem value="DRAFT">DRAFT</SelectItem>
                <SelectItem value="BOOKING_IN_PROGRESS">IN PROGRESS</SelectItem>
                <SelectItem value="CONFIRMED">CONFIRMED</SelectItem>
                <SelectItem value="CANCELLED">CANCELLED</SelectItem>
                <SelectItem value="COMPLETED">COMPLETED</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </>
  );
}
