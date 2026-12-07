"use client";

import React from "react";
import { FoodItem } from "@/redux/features/food/foodApi";
import { Trash2, CheckCircle, XCircle, Pencil } from "lucide-react";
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

interface FoodItemsTableProps {
  isLoading: boolean;
  filteredCount: number;
  paginatedFood: FoodItem[];
  safePage: number;
  onPageChange: (page: number) => void;
  onToggleActive: (id: string) => void;
  onOpenEdit: (item: FoodItem) => void;
  onOpenDelete: (target: { id: string; name: string }) => void;
}

export default function FoodItemsTable({
  isLoading,
  filteredCount,
  paginatedFood,
  safePage,
  onPageChange,
  onToggleActive,
  onOpenEdit,
  onOpenDelete,
}: FoodItemsTableProps) {
  return (
    <>
      {/* Shadcn Table */}
      <div className="rounded-xl border border-slate-200/80 overflow-hidden">
        <Table className="text-xs">
          <TableHeader className="bg-slate-50/90">
            <TableRow className="hover:bg-slate-50/90">
              <TableHead>Dish</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Price / Person</TableHead>
              <TableHead>Order Limits</TableHead>
              <TableHead>Dietary Labels</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              [1, 2, 3, 4, 5, 6].map((i) => (
                <TableRow key={i}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-slate-200 animate-pulse shrink-0" />
                      <div className="space-y-1.5">
                        <div className="w-28 h-3.5 rounded bg-slate-200 animate-pulse" />
                        <div className="w-20 h-2.5 rounded bg-slate-100 animate-pulse" />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="w-20 h-5 rounded-full bg-slate-200 animate-pulse" />
                  </TableCell>
                  <TableCell>
                    <div className="w-16 h-4 rounded bg-slate-200 animate-pulse" />
                  </TableCell>
                  <TableCell>
                    <div className="w-24 h-4 rounded bg-slate-200 animate-pulse" />
                  </TableCell>
                  <TableCell>
                    <div className="w-20 h-5 rounded-full bg-slate-200 animate-pulse" />
                  </TableCell>
                  <TableCell>
                    <div className="w-16 h-5 rounded-full bg-slate-200 animate-pulse" />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="w-14 h-6 rounded bg-slate-200 ml-auto animate-pulse" />
                  </TableCell>
                </TableRow>
              ))
            ) : filteredCount === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-12 text-center text-slate-400">
                  No food items found matching your filters.
                </TableCell>
              </TableRow>
            ) : (
              paginatedFood.map((f) => {
                const img =
                  (Array.isArray(f.images) && f.images[0]) || f.coverImage || null;
                const labels = Array.isArray(f.dietaryLabels) ? f.dietaryLabels : [];

                return (
                  <TableRow key={f.id}>
                    <TableCell className="py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                          <TableThumbnail src={img} alt={f.name} />
                        </div>
                        <div className="min-w-0">
                          <span className="font-bold text-[#172554] block truncate max-w-[200px]">
                            {f.name}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono block truncate max-w-[200px]">
                            {f.slug}
                          </span>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-semibold">
                        {f.category?.name || "Unassigned"}
                      </span>
                    </TableCell>

                    <TableCell className="font-bold text-[#172554]">
                      ৳{Number(f.pricePerPerson || 0).toLocaleString()}
                    </TableCell>

                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px]">
                          Qty: {f.minOrderQuantity ?? 1}–{f.maxOrderQuantity ?? "∞"}
                        </span>
                        {f.allowQuantityOverride && (
                          <span className="px-1.5 py-0.5 rounded bg-violet-50 text-violet-700 text-[10px] font-medium">
                            Flexible
                          </span>
                        )}
                      </div>
                    </TableCell>

                    <TableCell>
                      {labels.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {labels.map((lbl) => (
                            <span
                              key={lbl}
                              className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                lbl === "VEG" || lbl === "HALAL"
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-amber-50 text-amber-800"
                              }`}
                            >
                              {lbl}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400">—</span>
                      )}
                    </TableCell>

                    <TableCell>
                      <button
                        type="button"
                        onClick={() => onToggleActive(f.id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold transition ${
                          f.isActive
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                            : "bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                        }`}
                      >
                        {f.isActive ? (
                          <CheckCircle className="w-3 h-3" />
                        ) : (
                          <XCircle className="w-3 h-3" />
                        )}
                        <span>{f.isActive ? "ACTIVE" : "INACTIVE"}</span>
                      </button>
                    </TableCell>

                    <TableCell className="text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onOpenEdit(f)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-[#7C3AED] hover:bg-violet-50 transition"
                          title="Edit food item"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onOpenDelete({ id: f.id, name: f.name })
                          }
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
                          title="Delete food item"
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
        currentPage={safePage}
        totalItems={filteredCount}
        onPageChange={onPageChange}
      />
    </>
  );
}
