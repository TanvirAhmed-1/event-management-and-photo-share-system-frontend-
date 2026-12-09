"use client";

import React from "react";
import { Calendar, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

interface ServiceStockToolbarProps {
  selectedDate: string;
  onDateChange: (date: string) => void;
  stockFilter: "ALL" | "BOOKED" | "SOLD_OUT";
  onStockFilterChange: (filter: "ALL" | "BOOKED" | "SOLD_OUT") => void;
  search: string;
  onSearchChange: (q: string) => void;
}

export default function ServiceStockToolbar({
  selectedDate,
  onDateChange,
  stockFilter,
  onStockFilterChange,
  search,
  onSearchChange,
}: ServiceStockToolbarProps) {
  return (
    <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-[#7C3AED]" />
          <span className="text-xs font-extrabold text-[#172554]">Inspect Date:</span>
          <Input
            type="date"
            value={selectedDate}
            onChange={(e) => e.target.value && onDateChange(e.target.value)}
            className="w-44 h-9 text-xs font-bold bg-white"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {[
            { key: "ALL", label: "All Services" },
            { key: "BOOKED", label: "Booked on Date" },
            { key: "SOLD_OUT", label: "Sold Out" },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => onStockFilterChange(tab.key as any)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                stockFilter === tab.key
                  ? "bg-[#172554] text-white"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-purple-50 hover:text-[#7C3AED]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="relative w-full lg:w-64">
        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <Input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search service or category..."
          className="pl-8 h-9 text-xs bg-white"
        />
      </div>
    </div>
  );
}
