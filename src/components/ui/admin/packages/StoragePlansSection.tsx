"use client";

import React from "react";
import {
  Check,
  Copy,
  HardDrive,
  Pencil,
  Power,
  Trash2,
  Users,
} from "lucide-react";

interface StoragePlansSectionProps {
  storagePlans: any[];
  isLoading: boolean;
  onEdit: (plan: any) => void;
  onDuplicate: (plan: any) => void;
  onToggleStatus: (plan: any) => void;
  onDelete: (plan: { id: string; name: string }) => void;
}

const formatStorageCapacity = (mb: number) => {
  if (mb >= 1024) {
    return `${Number((mb / 1024).toFixed(1))} GB Storage`;
  }
  return `${mb} MB Storage`;
};

export default function StoragePlansSection({
  storagePlans,
  isLoading,
  onEdit,
  onDuplicate,
  onToggleStatus,
  onDelete,
}: StoragePlansSectionProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="h-64 rounded-2xl border border-slate-200 bg-slate-100/70 animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (storagePlans.length === 0) {
    return (
      <div className="py-12 text-center text-xs text-slate-400">
        No storage plans created yet.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {storagePlans.map((pkg: any) => {
        const isActive = pkg.status !== "INACTIVE";
        const usersCount = pkg._count?.users ?? 0;

        return (
          <div
            key={pkg.id}
            className={`flex flex-col justify-between p-5 rounded-2xl border transition-all ${
              isActive
                ? "border-slate-200 bg-slate-50/50 hover:bg-white hover:shadow-lg"
                : "border-amber-200/80 bg-amber-50/30 opacity-85 hover:opacity-100"
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-base font-bold text-[#172554] truncate">
                      {pkg.name}
                    </h4>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                        isActive
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-amber-50 text-amber-700 border border-amber-200"
                      }`}
                    >
                      {isActive ? "ACTIVE" : "INACTIVE"}
                    </span>
                  </div>
                  {usersCount > 0 && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                      <Users className="w-3 h-3 text-[#7C3AED]" />
                      {usersCount} active subscriber{usersCount > 1 ? "s" : ""}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onEdit(pkg)}
                    title="Edit plan"
                    className="p-1.5 rounded-lg text-slate-500 hover:text-[#7C3AED] hover:bg-purple-50 transition"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicate(pkg)}
                    title="Duplicate plan"
                    className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete({ id: pkg.id, name: pkg.name })}
                    title="Delete plan"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="mt-3 flex items-baseline gap-1">
                <span className="text-2xl font-extrabold text-[#7C3AED]">
                  {pkg.price === 0 ? "Free" : `৳${Number(pkg.price).toLocaleString()}`}
                </span>
                <span className="text-xs text-slate-400 font-medium">
                  / {pkg.durationDays} days
                </span>
              </div>

              <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-bold">
                <HardDrive className="w-3.5 h-3.5" />
                <span>{formatStorageCapacity(Number(pkg.storageLimitMB || 0))}</span>
              </div>

              {pkg.description && Array.isArray(pkg.description) && (
                <ul className="mt-4 space-y-1.5 text-xs text-slate-600">
                  {pkg.description.map((item: string, i: number) => (
                    <li key={i} className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Bottom Quick Actions */}
            <div className="mt-5 pt-3 border-t border-slate-200/70 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onToggleStatus(pkg)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition ${
                  isActive
                    ? "border-slate-200 bg-white text-slate-600 hover:bg-amber-50 hover:text-amber-700 hover:border-amber-200"
                    : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                }`}
              >
                <Power className="w-3 h-3" />
                <span>{isActive ? "Deactivate" : "Activate"}</span>
              </button>

              <button
                type="button"
                onClick={() => onEdit(pkg)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[11px] font-bold transition shadow-2xs"
              >
                <Pencil className="w-3 h-3" />
                <span>Edit Plan</span>
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
