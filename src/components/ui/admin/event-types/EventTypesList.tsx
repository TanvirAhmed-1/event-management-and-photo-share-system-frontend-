"use client";

import React from "react";
import { EventType } from "@/redux/features/eventType/eventTypeApi";
import {
  Plus,
  Trash2,
  CheckCircle,
  XCircle,
  Search,
  Layers,
  Pencil,
  Wrench,
  Utensils,
  Package,
  Sliders,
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
import TableThumbnail from "@/components/shared/TableThumbnail";
import TablePagination from "@/components/shared/TablePagination";

interface EventTypesListProps {
  search: string;
  onSearchChange: (val: string) => void;
  onOpenCreate: () => void;
  isLoading: boolean;
  filteredCount: number;
  paginatedEventTypes: EventType[];
  allPackages: any[];
  safePage: number;
  onPageChange: (page: number) => void;
  onToggleActive: (id: string) => void;
  onOpenAssign: (et: EventType) => void;
  onOpenEdit: (et: EventType) => void;
  onOpenDelete: (target: { id: string; name: string }) => void;
}

export default function EventTypesList({
  search,
  onSearchChange,
  onOpenCreate,
  isLoading,
  filteredCount,
  paginatedEventTypes,
  allPackages,
  safePage,
  onPageChange,
  onToggleActive,
  onOpenAssign,
  onOpenEdit,
  onOpenDelete,
}: EventTypesListProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-[#172554] flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#7C3AED]" />
            Event Types &amp; Service/Food Matrix
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure event categories, guest capacities, and control which services and catering dishes appear in the Custom Builder for each event type.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              type="text"
              placeholder="Search event type..."
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-9 h-9 text-xs bg-slate-50 w-56"
            />
          </div>

          <button
            onClick={onOpenCreate}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold shadow-xs transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add Event Type</span>
          </button>
        </div>
      </div>

      {/* Shadcn Table */}
      <div className="rounded-xl border border-slate-200/80 overflow-hidden">
        <Table className="text-xs">
          <TableHeader className="bg-slate-50/90">
            <TableRow className="hover:bg-slate-50/90">
              <TableHead>Category &amp; Slug</TableHead>
              <TableHead>Guest Capacity</TableHead>
              <TableHead>Catalog Matrix</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              [1, 2, 3, 4, 5, 6].map((i) => (
                <TableRow key={i}>
                  <TableCell colSpan={5} className="py-5">
                    <div className="w-full h-6 rounded bg-slate-100 animate-pulse" />
                  </TableCell>
                </TableRow>
              ))
            ) : filteredCount === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-12 text-center text-slate-400">
                  No event types found.
                </TableCell>
              </TableRow>
            ) : (
              paginatedEventTypes.map((et) => {
                const thumb = et.imageUrl || et.coverImage;
                const pkgCount = allPackages.filter(
                  (p: any) => p.eventTypeId === et.id
                ).length;

                return (
                  <TableRow key={et.id}>
                    <TableCell className="py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                          <TableThumbnail src={thumb} alt={et.name} />
                        </div>
                        <div className="min-w-0">
                          <span className="font-bold text-[#172554] block">
                            {et.name}
                          </span>
                          <span className="text-[10px] font-mono text-[#7C3AED] block">
                            /events/{et.slug}
                          </span>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="font-bold text-[#172554]">
                        {et.minGuests ?? 1} – {et.maxGuests ?? "∞"} guests
                      </div>
                      {et.defaultGuests && (
                        <div className="text-[10px] text-slate-500">
                          Default: {et.defaultGuests} guests
                        </div>
                      )}
                    </TableCell>

                    <TableCell>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-50 text-[#7C3AED] border border-purple-200/70 text-[10px] font-bold">
                          <Wrench className="w-3 h-3" />
                          {et._count?.services ?? 0} Services
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200/70 text-[10px] font-bold">
                          <Utensils className="w-3 h-3" />
                          {et._count?.foods ?? 0} Dishes
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200/70 text-[10px] font-bold">
                          <Package className="w-3 h-3" />
                          {pkgCount} Packages
                        </span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <button
                        type="button"
                        onClick={() => onToggleActive(et.id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold transition ${
                          et.isActive
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                            : "bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                        }`}
                      >
                        {et.isActive ? (
                          <CheckCircle className="w-3 h-3" />
                        ) : (
                          <XCircle className="w-3 h-3" />
                        )}
                        <span>{et.isActive ? "ACTIVE" : "INACTIVE"}</span>
                      </button>
                    </TableCell>

                    <TableCell className="text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onOpenAssign(et)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-purple-50 hover:bg-purple-100 text-[#7C3AED] text-[11px] font-bold transition"
                          title="Manage Assigned Services & Food"
                        >
                          <Sliders className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Assign</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenEdit(et)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-[#7C3AED] hover:bg-violet-50 transition"
                          title="Edit event type"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenDelete({ id: et.id, name: et.name })}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
                          title="Delete event type"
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
    </div>
  );
}
