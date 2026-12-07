"use client";

import React from "react";
import Link from "next/link";
import {
  Users,
  Calendar,
  Wrench,
  Package,
  Clock,
  Wallet,
} from "lucide-react";

interface AdminStatsProps {
  userCount: number;
  eventCount: number;
  packageBookingCount: number;
  customBookingCount: number;
  pendingCount: number;
  confirmedRevenue: number;
  serviceCount: number;
  serviceTierCount: number;
  foodCount: number;
  eventPackageCount: number;
}

export default function AdminStats({
  userCount,
  eventCount,
  packageBookingCount,
  customBookingCount,
  pendingCount,
  confirmedRevenue,
  serviceCount,
  serviceTierCount,
  foodCount,
  eventPackageCount,
}: AdminStatsProps) {
  const stats = [
    {
      label: "Total Event Bookings",
      value: eventCount,
      sub: `${packageBookingCount} Package · ${customBookingCount} Custom`,
      href: "/admin/events",
      icon: Calendar,
      color: "text-[#7C3AED] bg-purple-50 border-purple-200",
    },
    {
      label: "Pending Requests",
      value: pendingCount,
      sub: "Draft / Awaiting review",
      href: "/admin/events",
      icon: Clock,
      color: "text-amber-600 bg-amber-50 border-amber-200",
    },
    {
      label: "Confirmed Booking Value",
      value: `৳${confirmedRevenue.toLocaleString()}`,
      sub: "Across confirmed events",
      href: "/admin/events",
      icon: Wallet,
      color: "text-emerald-600 bg-emerald-50 border-emerald-200",
    },
    {
      label: "Services & Price Tiers",
      value: `${serviceCount} (${serviceTierCount})`,
      sub: `${foodCount} Catering Dishes`,
      href: "/admin/services",
      icon: Wrench,
      color: "text-indigo-600 bg-indigo-50 border-indigo-200",
    },
    {
      label: "Curated Event Packages",
      value: eventPackageCount,
      sub: `${userCount} Registered Users`,
      href: "/admin/packages",
      icon: Package,
      color: "text-blue-600 bg-blue-50 border-blue-200",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {stats.map((st, i) => {
        const Icon = st.icon;
        return (
          <Link
            key={i}
            href={st.href}
            className="flex items-center gap-3.5 p-4 rounded-2xl bg-white border border-slate-200/80 hover:border-[#7C3AED]/40 shadow-xs hover:shadow-md transition-all"
          >
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center border ${st.color} shrink-0`}
            >
              <Icon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-lg font-extrabold text-[#172554] truncate">
                {st.value}
              </div>
              <div className="text-[11px] font-bold text-slate-600 leading-tight truncate">
                {st.label}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5 truncate">
                {st.sub}
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
