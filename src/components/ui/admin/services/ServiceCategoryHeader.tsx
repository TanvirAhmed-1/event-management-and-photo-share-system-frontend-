"use client";

import React from "react";
import { Plus, Search, Wrench } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ServiceCategory,
  ServiceItem,
} from "@/redux/features/serviceCatalog/serviceCatalogApi";
import { PRICING_MODELS, ServiceStatusFilter } from "./serviceUtils";

interface ServiceCategoryHeaderProps {
  services: ServiceItem[];
  categories: ServiceCategory[];
  search: string;
  categoryFilter: string;
  pricingModelFilter: string;
  statusFilter: ServiceStatusFilter;
  onSearchChange: (val: string) => void;
  onCategoryChange: (val: string) => void;
  onPricingModelChange: (val: string) => void;
  onStatusChange: (val: ServiceStatusFilter) => void;
  onOpenCreate: () => void;
}

export default function ServiceCategoryHeader({
  services,
  categories,
  search,
  categoryFilter,
  pricingModelFilter,
  statusFilter,
  onSearchChange,
  onCategoryChange,
  onPricingModelChange,
  onStatusChange,
  onOpenCreate,
}: ServiceCategoryHeaderProps) {
  return (
    <>
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-[#172554] flex items-center gap-2">
            <Wrench className="w-5 h-5 text-[#7C3AED]" />
            Event Services Management
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Create, edit, configure pricing, limits, AI Photo Share, and packages for all
            event services.
          </p>
        </div>

        <button
          onClick={onOpenCreate}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold shadow-xs transition shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Service</span>
        </button>
      </div>

      {/* Category Filter Tabs + Search & Pricing Filter Toolbar */}
      <div className="space-y-3 rounded-xl border border-slate-200/70 bg-slate-50/70 p-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          <button
            type="button"
            onClick={() => onCategoryChange("ALL")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
              categoryFilter === "ALL"
                ? "bg-[#172554] text-white shadow-2xs"
                : "bg-white text-slate-600 hover:bg-purple-50 border border-slate-200"
            }`}
          >
            All Categories ({services.length})
          </button>
          {categories.map((c) => {
            const count = services.filter((srv) => srv.categoryId === c.id).length;
            const active = categoryFilter === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onCategoryChange(c.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                  active
                    ? "bg-[#7C3AED] text-white shadow-2xs"
                    : "bg-white text-slate-600 hover:bg-purple-50 border border-slate-200"
                }`}
              >
                {c.name} ({count})
              </button>
            );
          })}
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              type="text"
              placeholder="Search service name, slug, category..."
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-9 h-9 text-xs bg-white w-full"
            />
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
            <Select
              value={pricingModelFilter}
              onValueChange={onPricingModelChange}
              className="w-full sm:w-44 shrink-0"
            >
              <SelectTrigger className="h-9 text-xs bg-white">
                <SelectValue placeholder="All Pricing Bases" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Pricing Bases</SelectItem>
                {PRICING_MODELS.map((m) => (
                  <SelectItem key={m} value={m}>
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={statusFilter}
              onValueChange={(v) => onStatusChange(v as ServiceStatusFilter)}
              className="w-full sm:w-32 shrink-0"
            >
              <SelectTrigger className="h-9 text-xs bg-white">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Status</SelectItem>
                <SelectItem value="ACTIVE">Active</SelectItem>
                <SelectItem value="INACTIVE">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </>
  );
}
