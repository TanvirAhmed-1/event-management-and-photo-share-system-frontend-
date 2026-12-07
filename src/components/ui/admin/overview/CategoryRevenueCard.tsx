"use client";

import React from "react";
import { BarChart3 } from "lucide-react";

export interface CategoryRevenueItem {
  name: string;
  count: number;
  revenue: number;
}

interface CategoryRevenueCardProps {
  categories: CategoryRevenueItem[];
  maxRevenue: number;
  totalRevenue: number;
}

export default function CategoryRevenueCard({
  categories,
  maxRevenue,
  totalRevenue,
}: CategoryRevenueCardProps) {
  return (
    <div className="lg:col-span-2 p-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-[#7C3AED]" />
          <h3 className="text-sm font-extrabold text-[#172554]">
            Category-Wise Revenue &amp; Booking Volume
          </h3>
        </div>
        <span className="text-xs font-extrabold text-[#7C3AED]">
          Total: ৳{totalRevenue.toLocaleString()}
        </span>
      </div>

      <div className="space-y-3 pt-1">
        {categories.map((cat) => {
          const widthPct =
            cat.revenue > 0
              ? Math.max(8, Math.round((cat.revenue / maxRevenue) * 100))
              : cat.count > 0
              ? 10
              : 2;

          return (
            <div key={cat.name} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#172554] flex items-center gap-2">
                  <span>{cat.name}</span>
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold">
                    {cat.count} {cat.count === 1 ? "event" : "events"}
                  </span>
                </span>
                <span className="font-extrabold text-[#7C3AED]">
                  ৳{cat.revenue.toLocaleString()}
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#172554] via-[#7C3AED] to-[#F5B942] transition-all duration-700"
                  style={{ width: `${widthPct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
