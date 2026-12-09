"use client";

import React from "react";
import {
  Trash2,
  CheckCircle,
  XCircle,
  Pencil,
  Package,
  Sparkles,
  Store,
} from "lucide-react";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import TableThumbnail from "@/components/shared/TableThumbnail";
import TablePagination from "@/components/shared/TablePagination";
import { ServiceItem } from "@/redux/features/serviceCatalog/serviceCatalogApi";

interface ServicesTableProps {
  isLoading: boolean;
  filteredCount: number;
  paginatedServices: ServiceItem[];
  currentPage: number;
  onPageChange: (page: number) => void;
  onToggleActive: (id: string) => void;
  onOpenPackages: (service: ServiceItem) => void;
  onEdit: (service: ServiceItem) => void;
  onDelete: (target: { id: string; name: string }) => void;
}

export default function ServicesTable({
  isLoading,
  filteredCount,
  paginatedServices,
  currentPage,
  onPageChange,
  onToggleActive,
  onOpenPackages,
  onEdit,
  onDelete,
}: ServicesTableProps) {
  return (
    <>
      <div className="rounded-xl border border-slate-200/80 overflow-hidden">
        <Table className="text-xs">
          <TableHeader className="bg-slate-50/90">
            <TableRow className="hover:bg-slate-50/90">
              <TableHead className="w-[260px]">Service</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Pricing &amp; Unit</TableHead>
              <TableHead>Limits &amp; Options</TableHead>
              <TableHead>Packages</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              [1, 2, 3, 4, 5].map((i) => (
                <TableRow key={i}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-slate-200 animate-pulse shrink-0" />
                      <div className="space-y-1.5">
                        <div className="w-32 h-3.5 rounded bg-slate-200 animate-pulse" />
                        <div className="w-20 h-2.5 rounded bg-slate-100 animate-pulse" />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="w-20 h-5 rounded-full bg-slate-200 animate-pulse" />
                  </TableCell>
                  <TableCell>
                    <div className="w-24 h-4 rounded bg-slate-200 animate-pulse" />
                  </TableCell>
                  <TableCell>
                    <div className="w-28 h-4 rounded bg-slate-200 animate-pulse" />
                  </TableCell>
                  <TableCell>
                    <div className="w-16 h-5 rounded bg-slate-200 animate-pulse" />
                  </TableCell>
                  <TableCell>
                    <div className="w-16 h-6 rounded-full bg-slate-200 animate-pulse" />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="w-20 h-7 rounded bg-slate-200 ml-auto animate-pulse" />
                  </TableCell>
                </TableRow>
              ))
            ) : filteredCount === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-12 text-center text-slate-400">
                  No services found matching your filters.
                </TableCell>
              </TableRow>
            ) : (
              paginatedServices.map((s) => {
                const img =
                  (Array.isArray(s.images) && s.images[0]) || s.coverImage || null;
                const pkgCount = s.packages?.length || 0;
                const eventCount = s._count?.eventTypes || 0;

                return (
                  <TableRow key={s.id}>
                    <TableCell className="py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                          <TableThumbnail src={img} alt={s.name} />
                        </div>
                        <div className="min-w-0">
                          <span className="font-bold text-[#172554] block truncate max-w-[200px]">
                            {s.name}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono block truncate max-w-[200px]">
                            {s.slug}
                          </span>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-semibold">
                        {s.category?.name || "Unassigned"}
                      </span>
                    </TableCell>

                    <TableCell>
                      <div className="font-bold text-[#172554]">
                        {s.pricingModel === "CUSTOM_QUOTATION"
                          ? "Custom Quote"
                          : `৳${Number(s.basePrice || 0).toLocaleString()}`}
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        {s.pricingModel}
                        {s.unitLabel ? ` · ${s.unitLabel}` : ""}
                      </div>
                      {Array.isArray(s.packages) && s.packages.length > 0 && (
                        <div className="text-[10px] font-semibold text-[#7C3AED] mt-0.5">
                          {s.packages.length} Tiers: ৳
                          {Math.min(
                            ...s.packages.map((p) => Number(p.price || 0))
                          ).toLocaleString()}{" "}
                          – ৳
                          {Math.max(
                            ...s.packages.map((p) => Number(p.price || 0))
                          ).toLocaleString()}
                        </div>
                      )}
                    </TableCell>

                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        <span className="px-1.5 py-0.5 rounded bg-purple-50 border border-purple-200 text-[#7C3AED] text-[10px] font-bold tabular-nums">
                          Stock: {s.dailyStock ?? 3}/day
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px]">
                          Qty: {s.minQuantity ?? 1}–{s.maxQuantity ?? "∞"}
                        </span>
                        {(s.minHours || s.maxHours) && (
                          <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 text-[10px]">
                            Hrs: {s.minHours ?? 0}–{s.maxHours ?? "∞"}
                          </span>
                        )}
                        {(s.minDays || s.maxDays) && (
                          <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[10px]">
                            Days: {s.minDays ?? 0}–{s.maxDays ?? "∞"}
                          </span>
                        )}
                        {s.isVendorBased && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 text-[10px] font-medium">
                            <Store className="w-2.5 h-2.5" />
                            Vendor
                          </span>
                        )}
                        {s.aiPhotoShareMode && s.aiPhotoShareMode !== "NONE" && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-violet-50 text-violet-700 text-[10px] font-medium">
                            <Sparkles className="w-2.5 h-2.5" />
                            AI: {s.aiPhotoShareMode}
                            {s.aiPhotoShareMode === "ADDON" && s.aiAddonPrice
                              ? ` (৳${Number(s.aiAddonPrice).toLocaleString()})`
                              : ""}
                          </span>
                        )}
                      </div>
                    </TableCell>

                    <TableCell>
                      <button
                        type="button"
                        onClick={() => onOpenPackages(s)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 hover:border-violet-300 hover:bg-violet-50 text-slate-700 hover:text-violet-700 text-[11px] font-semibold transition"
                        title="Manage Service Packages"
                      >
                        <Package className="w-3.5 h-3.5" />
                        <span>{pkgCount} tiers</span>
                      </button>
                      {eventCount > 0 && (
                        <span className="block text-[10px] text-slate-400 mt-0.5">
                          {eventCount} event type{eventCount > 1 ? "s" : ""}
                        </span>
                      )}
                    </TableCell>

                    <TableCell>
                      <button
                        type="button"
                        onClick={() => onToggleActive(s.id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold transition ${
                          s.isActive
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                            : "bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                        }`}
                      >
                        {s.isActive ? (
                          <CheckCircle className="w-3 h-3" />
                        ) : (
                          <XCircle className="w-3 h-3" />
                        )}
                        <span>{s.isActive ? "ACTIVE" : "INACTIVE"}</span>
                      </button>
                    </TableCell>

                    <TableCell className="text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onEdit(s)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-[#7C3AED] hover:bg-violet-50 transition"
                          title="Edit service"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete({ id: s.id, name: s.name })}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
                          title="Delete service"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <TablePagination
        currentPage={currentPage}
        totalItems={filteredCount}
        onPageChange={onPageChange}
      />
    </>
  );
}
