"use client";

import React from "react";
import {
  Trash2,
  Search,
  Pencil,
  CheckCircle,
  XCircle,
  Sparkles,
  Wrench,
  Utensils,
  Copy,
} from "lucide-react";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import TableThumbnail from "@/components/shared/TableThumbnail";
import TablePagination from "@/components/shared/TablePagination";
import { EventPackageItem } from "@/redux/features/eventPackage/eventPackageApi";
import { EventType } from "@/redux/features/eventType/eventTypeApi";

interface EventPackagesSectionProps {
  eventPackages: EventPackageItem[];
  filteredCount: number;
  paginatedEventPackages: EventPackageItem[];
  eventTypes: EventType[];
  isLoading: boolean;
  search: string;
  eventTypeFilter: string;
  currentPage: number;
  onSearchChange: (val: string) => void;
  onEventTypeChange: (val: string) => void;
  onPageChange: (page: number) => void;
  onToggleActive: (id: string) => void;
  onDuplicate: (pkg: EventPackageItem) => void;
  onEdit: (pkg: EventPackageItem) => void;
  onDelete: (target: { id: string; name: string }) => void;
}

export default function EventPackagesSection({
  eventPackages,
  filteredCount,
  paginatedEventPackages,
  eventTypes,
  isLoading,
  search,
  eventTypeFilter,
  currentPage,
  onSearchChange,
  onEventTypeChange,
  onPageChange,
  onToggleActive,
  onDuplicate,
  onEdit,
  onDelete,
}: EventPackagesSectionProps) {
  return (
    <div className="space-y-4">
      {/* Category Filter Pills + Search Filter Bar */}
      <div className="space-y-3 rounded-xl border border-slate-200/70 bg-slate-50/70 p-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          <button
            type="button"
            onClick={() => onEventTypeChange("ALL")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
              eventTypeFilter === "ALL"
                ? "bg-[#172554] text-white shadow-2xs"
                : "bg-white text-slate-600 hover:bg-purple-50 border border-slate-200"
            }`}
          >
            All Categories ({eventPackages.length})
          </button>
          {eventTypes.map((et) => {
            const count = eventPackages.filter(
              (p) => p.eventTypeId === et.id
            ).length;
            const active = eventTypeFilter === et.id;
            return (
              <button
                key={et.id}
                type="button"
                onClick={() => onEventTypeChange(et.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                  active
                    ? "bg-[#7C3AED] text-white shadow-2xs"
                    : "bg-white text-slate-600 hover:bg-purple-50 border border-slate-200"
                }`}
              >
                {et.name} ({count})
              </button>
            );
          })}
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              type="text"
              placeholder="Search package name, event type..."
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-9 h-9 text-xs bg-white w-full"
            />
          </div>

          <Select
            value={eventTypeFilter}
            onValueChange={onEventTypeChange}
            className="w-full sm:w-52 shrink-0"
          >
            <SelectTrigger className="h-9 text-xs bg-white">
              <SelectValue placeholder="All Event Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Event Types</SelectItem>
              {eventTypes.map((et) => (
                <SelectItem key={et.id} value={et.id}>
                  {et.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Shadcn Table */}
      <div className="rounded-xl border border-slate-200/80 overflow-hidden">
        <Table className="text-xs">
          <TableHeader className="bg-slate-50/90">
            <TableRow className="hover:bg-slate-50/90">
              <TableHead>Package</TableHead>
              <TableHead>Event Type</TableHead>
              <TableHead>Pricing</TableHead>
              <TableHead>Bundled Items</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              [1, 2, 3, 4].map((i) => (
                <TableRow key={i}>
                  <TableCell colSpan={6} className="py-6">
                    <div className="w-full h-6 rounded bg-slate-100 animate-pulse" />
                  </TableCell>
                </TableRow>
              ))
            ) : paginatedEventPackages.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-12 text-center text-slate-400">
                  No event packages found.
                </TableCell>
              </TableRow>
            ) : (
              paginatedEventPackages.map((pkg) => (
                <TableRow key={pkg.id}>
                  <TableCell className="py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                        <TableThumbnail src={pkg.coverImage} alt={pkg.name} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-[#172554] truncate max-w-[200px]">
                            {pkg.name}
                          </span>
                          {pkg.badge && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[9px] font-extrabold">
                              {pkg.badge}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-400 block truncate max-w-[240px]">
                          {pkg.subtitle || pkg.slug}
                        </span>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell>
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-purple-50 text-[#7C3AED] text-[10px] font-bold">
                      {pkg.eventType?.name || "Event"}
                    </span>
                  </TableCell>

                  <TableCell>
                    <div className="font-extrabold text-[#172554]">
                      ৳{Number(pkg.basePrice || 0).toLocaleString()}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      Includes {pkg.includedGuests} guests · +৳
                      {Number(pkg.pricePerPerson || 0).toLocaleString()}/extra
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="flex flex-wrap gap-1.5">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-semibold">
                        <Wrench className="w-3 h-3 text-[#7C3AED]" />
                        {pkg.includedServiceIds?.length || 0} Services
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 text-[10px] font-semibold">
                        <Utensils className="w-3 h-3" />
                        {pkg.includedFoodItemIds?.length || 0} Dishes
                      </span>
                      {pkg.includesAiPhotoShare && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-violet-50 text-violet-700 text-[10px] font-semibold">
                          <Sparkles className="w-3 h-3" />
                          AI Photo
                        </span>
                      )}
                    </div>
                  </TableCell>

                  <TableCell>
                    <button
                      type="button"
                      onClick={() => onToggleActive(pkg.id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold transition ${
                        pkg.isActive
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-red-50 text-red-700 border border-red-200"
                      }`}
                    >
                      {pkg.isActive ? (
                        <CheckCircle className="w-3 h-3" />
                      ) : (
                        <XCircle className="w-3 h-3" />
                      )}
                      <span>{pkg.isActive ? "ACTIVE" : "INACTIVE"}</span>
                    </button>
                  </TableCell>

                  <TableCell className="text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onDuplicate(pkg)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50 transition"
                        title="Duplicate package"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEdit(pkg)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-[#7C3AED] hover:bg-violet-50 transition"
                        title="Edit package"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete({ id: pkg.id, name: pkg.name })}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
                        title="Delete package"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <TablePagination
        currentPage={currentPage}
        totalItems={filteredCount}
        onPageChange={onPageChange}
      />
    </div>
  );
}
