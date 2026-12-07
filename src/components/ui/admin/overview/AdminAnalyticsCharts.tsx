"use client";

import React, { useMemo } from "react";
import { Download, TrendingUp, Users, Calendar } from "lucide-react";
import toast from "react-hot-toast";
import CategoryRevenueCard from "./CategoryRevenueCard";
import BookingModeDonutCard from "./BookingModeDonutCard";

interface AdminAnalyticsChartsProps {
  events: any[];
  users: any[];
  eventTypes: any[];
}

function escapeCsvCell(val: unknown): string {
  const str = String(val ?? "").replace(/"/g, '""');
  return `"${str}"`;
}

function downloadCsvFile(filename: string, headers: string[], rows: unknown[][]) {
  const lines = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((row) => row.map(escapeCsvCell).join(",")),
  ];
  const blob = new Blob(["\uFEFF" + lines.join("\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  URL.revokeObjectURL(url);
  document.body.removeChild(a);
}

/**
 * Live Super Admin MIS Analytics Charts (Category Revenue Bars + Booking Mode/Conversion Donut)
 * paired with one-click Bookings & Users CSV report exports.
 */
export default function AdminAnalyticsCharts({
  events,
  users,
  eventTypes,
}: AdminAnalyticsChartsProps) {
  const analytics = useMemo(() => {
    const categoryTotals = new Map<
      string,
      { name: string; count: number; revenue: number }
    >();

    for (const et of eventTypes) {
      categoryTotals.set(et.name, { name: et.name, count: 0, revenue: 0 });
    }

    let packageCount = 0;
    let customCount = 0;
    let confirmedCount = 0;
    let totalRevenue = 0;

    for (const ev of events) {
      const catName = ev.eventType?.name || "Other Custom";
      const budget = Number(
        ev.budget?.grandTotal || ev.eventPackage?.basePrice || 0
      );

      if (ev.bookingMode === "PACKAGE" || ev.eventPackageId) {
        packageCount += 1;
      } else {
        customCount += 1;
      }

      if (ev.status === "CONFIRMED" || ev.status === "COMPLETED") {
        confirmedCount += 1;
      }

      totalRevenue += budget;

      const entry = categoryTotals.get(catName) || {
        name: catName,
        count: 0,
        revenue: 0,
      };
      entry.count += 1;
      entry.revenue += budget;
      categoryTotals.set(catName, entry);
    }

    const categories = Array.from(categoryTotals.values()).sort(
      (a, b) => b.revenue - a.revenue || b.count - a.count
    );
    const maxRevenue = Math.max(1, ...categories.map((c) => c.revenue));

    const totalEvents = Math.max(1, events.length);
    const packagePct = Math.round((packageCount / totalEvents) * 100);
    const customPct = events.length > 0 ? 100 - packagePct : 0;
    const confirmedPct = Math.round((confirmedCount / totalEvents) * 100);

    return {
      categories,
      maxRevenue,
      packageCount,
      customCount,
      packagePct,
      customPct,
      confirmedPct,
      totalRevenue,
    };
  }, [events, eventTypes]);

  const dateStamp = new Date().toISOString().slice(0, 10);

  const handleExportBookingsCsv = () => {
    if (events.length === 0) {
      toast.error("No bookings to export yet.");
      return;
    }
    const headers = [
      "Ref No",
      "Event Title",
      "Event Category",
      "Booking Mode",
      "Status",
      "Guests",
      "Venue",
      "Event Date",
      "Grand Total (BDT)",
    ];
    const rows = events.map((ev) => [
      ev.eventNo || ev.id.slice(0, 8).toUpperCase(),
      ev.title,
      ev.eventType?.name || "Custom",
      ev.bookingMode || (ev.eventPackageId ? "PACKAGE" : "CUSTOM"),
      ev.status || "CONFIRMED",
      ev.guestCount || 0,
      ev.venue || "",
      ev.eventDate ? new Date(ev.eventDate).toLocaleDateString() : "",
      Number(ev.budget?.grandTotal || ev.eventPackage?.basePrice || 0),
    ]);
    downloadCsvFile(`eventora-bookings-${dateStamp}.csv`, headers, rows);
    toast.success(`Exported ${events.length} bookings to CSV!`);
  };

  const handleExportUsersCsv = () => {
    if (users.length === 0) {
      toast.error("No user accounts to export yet.");
      return;
    }
    const headers = [
      "User Name",
      "Email",
      "Phone",
      "Role",
      "Status",
      "Storage Plan",
      "Used Storage (MB)",
      "Events Count",
      "Joined Date",
    ];
    const rows = users.map((u) => [
      u.name,
      u.email,
      u.phone,
      u.role,
      u.isActive ? "Active" : "Inactive",
      u.package?.name || "Free",
      Number(u.usedStorageMB || 0).toFixed(2),
      u._count?.events ?? 0,
      u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "",
    ]);
    downloadCsvFile(`eventora-users-${dateStamp}.csv`, headers, rows);
    toast.success(`Exported ${users.length} users to CSV!`);
  };

  return (
    <section className="space-y-4">
      {/* Section Title + CSV Export Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-purple-100 text-[#7C3AED] flex items-center justify-center">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-[#172554]">
              Live Business Intelligence &amp; MIS Reports
            </h2>
            <p className="text-[11px] text-slate-500">
              Real-time revenue distribution, booking mode split, and one-click CSV exports
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportBookingsCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-purple-50 border border-slate-200 hover:border-[#7C3AED]/50 text-[#172554] hover:text-[#6D28D9] text-xs font-bold shadow-2xs transition cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5 text-[#7C3AED]" />
            <span>Export Bookings CSV</span>
            <Download className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={handleExportUsersCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#172554] hover:bg-[#1e3a8a] text-white text-xs font-bold shadow-xs transition cursor-pointer"
          >
            <Users className="w-3.5 h-3.5 text-[#F5B942]" />
            <span>Export Users CSV</span>
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 2-Column Analytics Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <CategoryRevenueCard
          categories={analytics.categories}
          maxRevenue={analytics.maxRevenue}
          totalRevenue={analytics.totalRevenue}
        />
        <BookingModeDonutCard
          totalBookings={events.length}
          packageCount={analytics.packageCount}
          customCount={analytics.customCount}
          packagePct={analytics.packagePct}
          customPct={analytics.customPct}
          confirmedPct={analytics.confirmedPct}
        />
      </div>
    </section>
  );
}
