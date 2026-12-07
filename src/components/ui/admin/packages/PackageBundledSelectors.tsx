"use client";

import React, { useMemo } from "react";
import { Calculator, Check } from "lucide-react";
import { Label } from "@/components/ui/label";
import { ServiceItem } from "@/redux/features/serviceCatalog/serviceCatalogApi";
import { FoodItem } from "@/redux/features/food/foodApi";
import {
  EventPackageFormState,
  estimatePackageValue,
  groupCatalogByCategory,
} from "./packageUtils";

interface PackageBundledSelectorsProps {
  pkgForm: EventPackageFormState;
  services: ServiceItem[];
  foodItems: FoodItem[];
  onToggleServiceId: (id: string) => void;
  onToggleFoodId: (id: string) => void;
}

export default function PackageBundledSelectors({
  pkgForm,
  services,
  foodItems,
  onToggleServiceId,
  onToggleFoodId,
}: PackageBundledSelectorsProps) {
  const groupedServices = useMemo(
    () => groupCatalogByCategory(services, "General Services"),
    [services]
  );

  const groupedFoods = useMemo(
    () => groupCatalogByCategory(foodItems, "General Catering"),
    [foodItems]
  );

  const packageValueEstimate = useMemo(
    () => estimatePackageValue(pkgForm, services, foodItems),
    [
      pkgForm.includedServiceIds,
      pkgForm.includedFoodItemIds,
      pkgForm.includedGuests,
      pkgForm.basePrice,
      services,
      foodItems,
    ]
  );

  return (
    <>
      {/* Live Package Value Estimator */}
      <div className="p-3.5 rounded-2xl bg-[#172554] text-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Calculator className="w-4 h-4 text-[#F5B942]" />
          <div>
            <span className="text-[10px] text-purple-200 block">
              Standalone Value ({packageValueEstimate.guests} Guests)
            </span>
            <span className="text-sm font-black text-white">
              ৳{packageValueEstimate.standaloneTotal.toLocaleString()}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <div>
            <span className="text-[10px] text-purple-200 block">
              Food / Plate Sum
            </span>
            <span className="font-bold">
              ৳{packageValueEstimate.foodsPerGuest.toLocaleString()}/guest
            </span>
          </div>
          <div>
            <span className="text-[10px] text-purple-200 block">
              Package Price
            </span>
            <span className="font-extrabold text-[#F5B942]">
              ৳{packageValueEstimate.base.toLocaleString()}
            </span>
          </div>
          {packageValueEstimate.savings > 0 && (
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-extrabold">
              Saves {packageValueEstimate.savingsPct}% (৳
              {packageValueEstimate.savings.toLocaleString()})
            </span>
          )}
        </div>
      </div>

      {/* Bundled Services Selector (Grouped by Service Category) */}
      <div className="space-y-2">
        <Label className="text-xs">
          Included Services ({pkgForm.includedServiceIds.length} selected)
        </Label>
        <div className="max-h-52 overflow-y-auto p-3 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
          {groupedServices.map((grp) => (
            <div key={grp.categoryName} className="space-y-1.5">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                {grp.categoryName}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {grp.items.map((srv) => {
                  const checked = pkgForm.includedServiceIds.includes(srv.id);
                  return (
                    <button
                      key={srv.id}
                      type="button"
                      onClick={() => onToggleServiceId(srv.id)}
                      className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left text-[11px] font-medium border transition ${
                        checked
                          ? "bg-purple-50 border-[#7C3AED] text-[#7C3AED] font-bold"
                          : "bg-white border-slate-200/80 text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      <span className="truncate">{srv.name}</span>
                      <span className="text-[10px] font-bold shrink-0 ml-1.5 flex items-center gap-1">
                        ৳{Number(srv.basePrice || 0).toLocaleString()}
                        {checked && <Check className="w-3 h-3" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bundled Food Items Selector (Grouped by Food Category) */}
      <div className="space-y-2">
        <Label className="text-xs">
          Included Catering Dishes ({pkgForm.includedFoodItemIds.length} selected)
        </Label>
        <div className="max-h-52 overflow-y-auto p-3 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
          {groupedFoods.map((grp) => (
            <div key={grp.categoryName} className="space-y-1.5">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-700/80">
                {grp.categoryName}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {grp.items.map((fi) => {
                  const checked = pkgForm.includedFoodItemIds.includes(fi.id);
                  return (
                    <button
                      key={fi.id}
                      type="button"
                      onClick={() => onToggleFoodId(fi.id)}
                      className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left text-[11px] font-medium border transition ${
                        checked
                          ? "bg-amber-50 border-amber-500 text-amber-900 font-bold"
                          : "bg-white border-slate-200/80 text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      <span className="truncate">{fi.name}</span>
                      <span className="text-[10px] font-bold shrink-0 ml-1.5 flex items-center gap-1">
                        ৳{Number(fi.pricePerPerson || 0).toLocaleString()}/p
                        {checked && <Check className="w-3 h-3" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
