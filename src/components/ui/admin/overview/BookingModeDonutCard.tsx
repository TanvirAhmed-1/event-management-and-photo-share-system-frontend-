"use client";

import React from "react";
import { PieChart, CheckCircle2 } from "lucide-react";

interface BookingModeDonutCardProps {
  totalBookings: number;
  packageCount: number;
  customCount: number;
  packagePct: number;
  customPct: number;
  confirmedPct: number;
}

export default function BookingModeDonutCard({
  totalBookings,
  packageCount,
  customCount,
  packagePct,
  customPct,
  confirmedPct,
}: BookingModeDonutCardProps) {
  // SVG Donut geometry (radius = 44, circumference ≈ 276.46)
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const packageStroke = (packagePct / 100) * circumference;

  return (
    <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <PieChart className="w-4 h-4 text-[#7C3AED]" />
          <h3 className="text-sm font-extrabold text-[#172554]">
            Booking Mode Mix
          </h3>
        </div>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-extrabold">
          <CheckCircle2 className="w-3 h-3" />
          {confirmedPct}% Confirmed
        </span>
      </div>

      {/* Interactive SVG Donut Chart */}
      <div className="flex items-center justify-center py-2">
        <div className="relative w-32 h-32 flex items-center justify-center">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 112 112">
            <circle
              cx="56"
              cy="56"
              r={radius}
              fill="none"
              stroke="#F5B942"
              strokeWidth="14"
              strokeOpacity="0.85"
            />
            <circle
              cx="56"
              cy="56"
              r={radius}
              fill="none"
              stroke="#7C3AED"
              strokeWidth="14"
              strokeDasharray={`${packageStroke} ${circumference}`}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-xl font-black text-[#172554]">
              {totalBookings}
            </span>
            <span className="text-[10px] font-bold text-slate-400 uppercase">
              Bookings
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 text-xs">
        <div className="p-3 rounded-2xl bg-purple-50 border border-purple-100">
          <div className="flex items-center gap-1.5 text-[10px] font-extrabold text-[#7C3AED] uppercase">
            <span className="w-2 h-2 rounded-full bg-[#7C3AED]" />
            Packages
          </div>
          <p className="text-base font-black text-[#172554] mt-0.5">
            {packagePct}%{" "}
            <span className="text-[11px] font-semibold text-slate-500">
              ({packageCount})
            </span>
          </p>
        </div>

        <div className="p-3 rounded-2xl bg-amber-50 border border-amber-100">
          <div className="flex items-center gap-1.5 text-[10px] font-extrabold text-amber-700 uppercase">
            <span className="w-2 h-2 rounded-full bg-[#F5B942]" />
            Custom
          </div>
          <p className="text-base font-black text-[#172554] mt-0.5">
            {customPct}%{" "}
            <span className="text-[11px] font-semibold text-slate-500">
              ({customCount})
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
