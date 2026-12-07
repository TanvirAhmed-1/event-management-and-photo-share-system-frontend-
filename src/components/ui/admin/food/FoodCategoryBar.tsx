"use client";

import React from "react";
import { Plus, Search, Utensils } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FoodStatusFilter } from "./foodCatalogUtils";

interface FoodCategoryBarProps {
  onOpenCreate: () => void;
  search: string;
  onSearchChange: (val: string) => void;
  categoryFilter: string;
  onCategoryFilterChange: (val: string) => void;
  statusFilter: FoodStatusFilter;
  onStatusFilterChange: (val: FoodStatusFilter) => void;
  categories: { id: string; name: string }[];
}

export default function FoodCategoryBar({
  onOpenCreate,
  search,
  onSearchChange,
  categoryFilter,
  onCategoryFilterChange,
  statusFilter,
  onStatusFilterChange,
  categories,
}: FoodCategoryBarProps) {
  return (
    <>
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-[#172554] flex items-center gap-2">
            <Utensils className="w-5 h-5 text-[#7C3AED]" />
            Food &amp; Catering Catalog
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage authentic dishes, per-plate pricing, order limits, and dietary
            categories.
          </p>
        </div>

        <button
          onClick={onOpenCreate}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold shadow-xs transition shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Food Item</span>
        </button>
      </div>

      {/* Horizontal Filter Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-xl border border-slate-200/70 bg-slate-50/70 p-2.5">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            type="text"
            placeholder="Search dish name, slug, category..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9 h-9 text-xs bg-white w-full"
          />
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
          <Select
            value={categoryFilter}
            onValueChange={onCategoryFilterChange}
            className="w-full sm:w-44 shrink-0"
          >
            <SelectTrigger className="h-9 text-xs bg-white">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Categories</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={statusFilter}
            onValueChange={(v) => onStatusFilterChange(v as FoodStatusFilter)}
            className="w-full sm:w-36 shrink-0"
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
    </>
  );
}
