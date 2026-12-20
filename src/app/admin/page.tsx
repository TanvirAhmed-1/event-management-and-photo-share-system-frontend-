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
import { useGetAdminEventPaymentOverviewQuery } from "@/redux/features/payment/paymentApi";
import {
  ShieldCheck,
  Layers,
  Wrench,
  Utensils,
  Package,
  Users,
  Calendar,
  CalendarClock,
  Wallet,
  CreditCard,
  Boxes,
  Settings,
  Globe,
} from "lucide-react";

import AdminStats from "@/components/ui/admin/overview/AdminStats";
import AdminAnalyticsCharts from "@/components/ui/admin/overview/AdminAnalyticsCharts";
import AdminDateBookingsOverview from "@/components/ui/admin/overview/AdminDateBookingsOverview";
import AdminActionQueue from "@/components/ui/admin/overview/AdminActionQueue";
import AdminQuickModulesGrid, {
  QuickModuleCardItem,
} from "@/components/ui/admin/overview/AdminQuickModulesGrid";
import AdminAuditFeed from "@/components/ui/admin/overview/AdminAuditFeed";
import AdminTodayStrip from "@/components/ui/admin/AdminTodayStrip";

export default function AdminDashboardPage() {
  const { user } = useAppSelector((state) => state.auth);

  const { data: eventsRes } = useGetAllEventsQuery(undefined);
  const { data: usersRes } = useGetAllUsersAdminQuery(undefined);
  const { data: eventPackagesRes } = useGetAllEventPackagesQuery({ includeInactive: true });
  const { data: servicesRes } = useGetAllServicesQuery({ includeInactive: true });
  const { data: foodRes } = useGetAllFoodItemsQuery({ includeInactive: true });
  const { data: eventTypesRes } = useGetAllEventTypesQuery({ includeInactive: true });
  const { data: paymentRes } = useGetAdminEventPaymentOverviewQuery();

  const events = useMemo(() => eventsRes?.data || [], [eventsRes]);
  const services = useMemo(() => servicesRes?.data || [], [servicesRes]);
  const eventPackages = useMemo(() => eventPackagesRes?.data || [], [eventPackagesRes]);
  const paymentKpis = paymentRes?.data?.kpis;

  const kpis = useMemo(() => {
    let packageBookings = 0;
    let customBookings = 0;
    let pendingCount = 0;
    let confirmedRevenue = 0;
    let upcoming7Days = 0;

    const now = Date.now();
    const sevenDaysLater = now + 7 * 24 * 60 * 60 * 1000;

    for (const ev of events) {
      if (ev.bookingMode === "PACKAGE" || ev.eventPackageId) packageBookings += 1;
      else customBookings += 1;

      if (
        ev.status === "DRAFT" ||
        ev.status === "BOOKING_IN_PROGRESS" ||
        ev.status === "PLANNING"
      ) {
        pendingCount += 1;
      }

      if (ev.status === "CONFIRMED" || ev.status === "COMPLETED") {
        confirmedRevenue += Number(ev.budget?.grandTotal || ev.eventPackage?.basePrice || 0);
      }

      if (ev.eventDate && ev.status !== "CANCELLED") {
        const ts = new Date(ev.eventDate).getTime();
        if (ts >= now - 86400000 && ts <= sevenDaysLater) upcoming7Days += 1;
      }
    }

    const lowStockCount = services.filter(
      (s: any) => s.isActive !== false && Number(s.dailyStock ?? 3) <= 1
    ).length;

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
      lowStockCount,
      upcoming7Days,
    };
  }, [events, services]);

  const modules: QuickModuleCardItem[] = [
    {
      title: "Payments & Installments",
      description: "Track 30/50/20% stages, bKash TXNs & record office cash payments.",
      href: "/admin/payments",
      count: `৳${Number(paymentKpis?.totalCollected || 0).toLocaleString()} paid`,
      icon: CreditCard,
      accent: "bg-pink-50 text-[#E2136E] border-pink-200/80",
    },
    {
      title: "Platform Events & Bookings",
      description: "Inspect bookings, approve dates, edit items & collect payments.",
      href: "/admin/events",
      count: `${events.length} bookings`,
      icon: Calendar,
      accent: "bg-sky-50 text-sky-600 border-sky-200/80",
    },
    {
      title: "Services & Daily Stock",
      description: "Manage 3-tier prices, daily stock caps & date-specific overrides.",
      href: "/admin/services?tab=stock",
      count: `${services.length} services`,
      icon: Boxes,
      accent: "bg-indigo-50 text-indigo-600 border-indigo-200/80",
    },
    {
      title: "Date Schedule & Crew",
      description: "Calendar capacity blocks, daily events & crew position roster.",
      href: "/admin/schedule",
      count: `${kpis.upcoming7Days} in 7d`,
      icon: CalendarClock,
      accent: "bg-violet-50 text-[#7C3AED] border-violet-200/80",
    },
    {
      title: "Event Accounting & P&L",
      description: "Worker wages, bonuses, expenses & net profit reports.",
      href: "/admin/accounting",
      count: "Live P&L",
      icon: Wallet,
      accent: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    },
    {
      title: "Company Profile & SEO",
      description: "Manage company info, Google SERP meta, keywords & cities.",
      href: "/admin/settings",
      count: "Dynamic SEO",
      icon: Globe,
      accent: "bg-purple-50 text-[#7C3AED] border-purple-200/80",
    },
    {
      title: "Users & Admin Team",
      description: "Create Admin accounts, assign roles & audit host plans.",
      href: "/admin/users",
      count: `${usersRes?.data?.length || 0} accounts`,
      icon: Users,
      accent: "bg-rose-50 text-rose-600 border-rose-200/80",
    },
    {
      title: "Packages & Catering",
      description: `${eventPackages.length} bundles, ${foodRes?.data?.length || 0} dishes & ${eventTypesRes?.data?.length || 0} categories.`,
      href: "/admin/packages",
      count: `${eventPackages.length} packs`,
      icon: Package,
      accent: "bg-amber-50 text-amber-600 border-amber-200/80",
    },
  ];

  return (
    <div className="max-w-[1280px] mx-auto space-y-7 motion-preset-slide-up-sm motion-preset-fade motion-duration-500">
      {/* Executive Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200/80">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 text-[#7C3AED] text-[11px] font-bold border border-purple-200 mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Executive Operations Command Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172554] tracking-tight">
            Eventora Administration
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Monitor daily priority tasks, percentage payments, service stock capacity, crew schedules, and live SEO.
          </p>
        </div>

        <div className="flex flex-wrap lg:flex-nowrap items-center gap-2 shrink-0">
          <Link
            href="/admin/payments"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#E2136E] hover:bg-[#c80e60] text-white text-xs font-extrabold shadow-xs transition whitespace-nowrap"
          >
            <CreditCard className="w-4 h-4 shrink-0" />
            <span>Collect Payment</span>
          </Link>
          <Link
            href="/admin/services?tab=stock"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white hover:bg-purple-50 border border-slate-200 text-[#172554] text-xs font-bold transition whitespace-nowrap"
          >
            <Wrench className="w-4 h-4 text-[#7C3AED] shrink-0" />
            <span>Stock Desk</span>
          </Link>
          <Link
            href="/admin/settings"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#172554] hover:bg-[#1e3a8a] text-white text-xs font-bold transition whitespace-nowrap"
          >
            <Settings className="w-4 h-4 text-[#F5B942] shrink-0" />
            <span>Company &amp; SEO</span>
          </Link>
        </div>
      </div>

      {/* 0. Today's Operations Strip */}
      <AdminTodayStrip />

      {/* 1. Needs Your Attention Action Queue */}
      <AdminActionQueue
        unpaidEventsCount={Number(paymentKpis?.unpaidEventsCount || 0)}
        totalDueAmount={Number(paymentKpis?.totalDue || 0)}
        pendingApprovalCount={kpis.pendingCount}
        lowStockCount={kpis.lowStockCount}
        upcoming7DaysCount={kpis.upcoming7Days}
      />

      {/* 2. KPI Metrics Strip */}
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

      {/* 3. Analytics Charts & Export */}
      <AdminAnalyticsCharts
        events={events}
        users={usersRes?.data || []}
        eventTypes={eventTypesRes?.data || []}
      />

      {/* 4. Interactive Date Bookings & Schedule */}
      <AdminDateBookingsOverview fallbackEvents={events} />

      {/* 5. Quick Administration Module Directory */}
      <AdminQuickModulesGrid modules={modules} />

      {/* 6. Live System & Financial Audit Trail */}
      <AdminAuditFeed />

      <div className="hidden">
        <span>{user?.name}</span>
        <span>{Layers.displayName}</span>
        <span>{Utensils.displayName}</span>
      </div>
    </div>
  );
}
