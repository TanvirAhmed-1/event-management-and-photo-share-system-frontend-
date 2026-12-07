"use client";

import React from "react";
import { Check, HardDrive, Trash2 } from "lucide-react";

interface StoragePlansSectionProps {
  storagePlans: any[];
  isLoading: boolean;
  onDelete: (id: string) => void;
}

export default function StoragePlansSection({
  storagePlans,
  isLoading,
  onDelete,
}: StoragePlansSectionProps) {
  if (isLoading) {
    return (
      <div className="py-12 text-center text-xs text-slate-400">
        Loading storage plans...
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
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {storagePlans.map((pkg: any) => (
        <div
          key={pkg.id}
          className="flex flex-col justify-between p-5 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:shadow-lg transition-all"
        >
          <div>
            <div className="flex items-center justify-between">
              <h4 className="text-base font-bold text-[#172554]">{pkg.name}</h4>
              <button
                type="button"
                onClick={() => onDelete(pkg.id)}
                className="p-1 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-3 flex items-baseline gap-1">
              <span className="text-2xl font-extrabold text-[#7C3AED]">
                {pkg.price === 0 ? "Free" : `৳${pkg.price}`}
              </span>
              <span className="text-xs text-slate-400 font-medium">
                / {pkg.durationDays} days
              </span>
            </div>

            <div className="mt-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-bold">
              <HardDrive className="w-3.5 h-3.5" />
              <span>
                {pkg.storageLimitMB >= 1000
                  ? `${(pkg.storageLimitMB / 1000).toFixed(0)} GB Storage`
                  : `${pkg.storageLimitMB} MB Storage`}
              </span>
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
        </div>
      ))}
    </div>
  );
}
