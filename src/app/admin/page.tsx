"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useAppSelector } from "@/redux/hook";
import { useGetAllEventsQuery } from "@/redux/features/event/eventApi";
import { useGetAllUsersAdminQuery } from "@/redux/features/user/userApi";
import { useGetAllEventPackagesQuery } from "@/redux/features/eventPackage/eventPackageApi";
import { useGetAllServicesQuery } from "@/redux/features/serviceCatalog/serviceCatalogApi";
import { useGetAllFoodItemsQuery } from "@/redux/features/food/foodApi";
import { useGetAllEventTypesQuery } from "@/redux/features/eventType/eventTypeApi";
import {
  ShieldCheck,
  Layers,
  Wrench,
  Utensils,
  Package,
  Users,
  Calendar,
  ArrowRight,
  CalendarClock,
  Wallet,
} from "lucide-react";

import AdminStats from "@/components/ui/admin/overview/AdminStats";
import AdminAnalyticsCharts from "@/components/ui/admin/overview/AdminAnalyticsCharts";
import AdminDateBookingsOverview from "@/components/ui/admin/overview/AdminDateBookingsOverview";
import AdminEvents from "@/components/ui/admin/events/AdminEvents";

/**
 * Super Admin overview dashboard showing live KPIs, quick module links, and recent events/users.
 */
export default function AdminDashboardPage() {
  const { user } = useAppSelector((state) => state.auth);

  const { data: eventsRes } = useGetAllEventsQuery(undefined);
  const { data: usersRes } = useGetAllUsersAdminQuery(undefined);
  const { data: eventPackagesRes } = useGetAllEventPackagesQuery({ includeInactive: true });
  const { data: servicesRes } = useGetAllServicesQuery({ includeInactive: true });
  const { data: foodRes } = useGetAllFoodItemsQuery({ includeInactive: true });
  const { data: eventTypesRes } = useGetAllEventTypesQuery({ includeInactive: true });

  const events = useMemo(() => eventsRes?.data || [], [eventsRes]);
  const services = useMemo(() => servicesRes?.data || [], [servicesRes]);
  const eventPackages = useMemo(() => eventPackagesRes?.data || [], [eventPackagesRes]);

  const kpis = useMemo(() => {
    let packageBookings = 0;
    let customBookings = 0;
    let pendingCount = 0;
    let confirmedRevenue = 0;

    for (const ev of events) {
      if (ev.bookingMode === "PACKAGE" || ev.eventPackageId) packageBookings += 1;
      else customBookings += 1;

      if (ev.status === "DRAFT" || ev.status === "BOOKING_IN_PROGRESS" || ev.status === "PLANNING") {
        pendingCount += 1;
      }

      if (ev.status === "CONFIRMED" || ev.status === "COMPLETED") {
        confirmedRevenue += Number(ev.budget?.grandTotal || ev.eventPackage?.basePrice || 0);
      }
    }

    const serviceTierCount = services.reduce(
      (sum: number, s: any) => sum + (Array.isArray(s.packages) ? s.packages.length : 0),
      0
    );

    return {
      packageBookings,
      customBookings,
      pendingCount,
      confirmedRevenue,
      serviceTierCount,
    };
  }, [events, services]);

  const modules = [
    {
      title: "Event Types & Matrix",
      description: "Assign valid services and catering dishes for each event category.",
      href: "/admin/event-types",
      count: `${eventTypesRes?.data?.length || 0} categories`,
      icon: Layers,
      accent: "bg-purple-50 text-[#7C3AED] border-purple-200/80",
    },
    {
      title: "Services & 3-Tier Pricing",
      description: "Photography, food buffets, lighting, AI storage & 3-tier prices.",
      href: "/admin/services",
      count: `${services.length} services · ${kpis.serviceTierCount} tiers`,
      icon: Wrench,
      accent: "bg-indigo-50 text-indigo-600 border-indigo-200/80",
    },
    {
      title: "Food & Catering",
      description: "Buffet courses, per-plate dishes, dietary labels & dish photos.",
      href: "/admin/food",
      count: `${foodRes?.data?.length || 0} menu items`,
      icon: Utensils,
      accent: "bg-amber-50 text-amber-600 border-amber-200/80",
    },
    {
      title: "Event Celebration Packages",
      description: "Wedding, Birthday & Corporate packages with bundled services.",
      href: "/admin/packages",
      count: `${eventPackages.length} packages`,
      icon: Package,
      accent: "bg-emerald-50 text-emerald-600 border-emerald-200/80",
    },
    {
      title: "Date Schedule & Crew",
      description: "Calendar capacity, date blocks & worker position roster.",
      href: "/admin/schedule",
      count: `${events.length} dates`,
      icon: CalendarClock,
      accent: "bg-violet-50 text-[#7C3AED] border-violet-200/80",
    },
    {
      title: "Event Accounting & P&L",
      description: "Worker wages, bonuses, allowances, expenses & net profit reports.",
      href: "/admin/accounting",
      count: "Live P&L",
      icon: Wallet,
      accent: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    },
    {
      title: "Platform Events & Requests",
      description: "Inspect custom builds, edit user bookings & approve dates.",
      href: "/admin/events",
      count: `${events.length} bookings`,
      icon: Calendar,
      accent: "bg-sky-50 text-sky-600 border-sky-200/80",
    },
    {
      title: "Users & Hosts",
      description: "Audit registered accounts, statuses & assigned plans.",
      href: "/admin/users",
      count: `${usersRes?.data?.length || 0} accounts`,
      icon: Users,
      accent: "bg-rose-50 text-rose-600 border-rose-200/80",
    },
  ];

  return (
    <div className="max-w-[1240px] mx-auto space-y-8 motion-preset-slide-up-sm motion-preset-fade motion-duration-500">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200/80">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 text-[#7C3AED] text-[11px] font-bold border border-purple-200 mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Super Admin Management Suite</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172554] tracking-tight">
            Eventora Administration
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Govern categories, 3-tier services, catering menus, celebration packages, and custom event bookings.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-slate-500">
            Logged in as:
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#172554] shadow-xs">
            {user?.name || "Admin"} ({user?.role || "SUPER_ADMIN"})
          </span>
        </div>
      </div>

      {/* Statistics Overview Bar */}
      <AdminStats
        userCount={usersRes?.data?.length || 0}
        eventCount={events.length}
        packageBookingCount={kpis.packageBookings}
        customBookingCount={kpis.customBookings}
        pendingCount={kpis.pendingCount}
        confirmedRevenue={kpis.confirmedRevenue}
        serviceCount={services.length}
        serviceTierCount={kpis.serviceTierCount}
        foodCount={foodRes?.data?.length || 0}
        eventPackageCount={eventPackages.length}
      />

      {/* Live Business Intelligence Charts & CSV Reports */}
      <AdminAnalyticsCharts
        events={events}
        users={usersRes?.data || []}
        eventTypes={eventTypesRes?.data || []}
      />

      {/* Date-Based Event Bookings Calendar & Day Inspector */}
      <AdminDateBookingsOverview fallbackEvents={events} />

      {/* Quick Module Cards */}
      <div>
        <div className="mb-4">
          <h2 className="text-lg font-extrabold text-[#172554]">
            Management Modules
          </h2>
          <p className="text-xs text-slate-500">
            Jump directly to any catalog, package builder, or booking request module below.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {modules.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.href}
                href={mod.href}
                className="group p-5 rounded-2xl bg-white border border-slate-200/80 hover:border-[#7C3AED]/50 shadow-xs hover:shadow-md transition flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${mod.accent}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200 text-[10px] font-bold text-slate-600">
                    {mod.count}
                  </span>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-extrabold text-[#172554] group-hover:text-[#7C3AED] transition">
                      {mod.title}
                    </h3>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#7C3AED] group-hover:translate-x-0.5 transition" />
                  </div>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    {mod.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Live Operations Overview */}
      <div className="space-y-8">
        <AdminEvents />
      </div>
    </div>
  );
}
