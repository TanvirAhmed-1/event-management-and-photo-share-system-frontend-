"use client";

import React, { useMemo, useState } from "react";
import { Calculator, Check, Search, Utensils, Wrench, X } from "lucide-react";
import { Input } from "@/components/ui/input";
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
  onClearServices?: () => void;
  onClearFoods?: () => void;
}

export default function PackageBundledSelectors({
  pkgForm,
  services,
  foodItems,
  onToggleServiceId,
  onToggleFoodId,
  onClearServices,
  onClearFoods,
}: PackageBundledSelectorsProps) {
  const [query, setQuery] = useState("");
  const [catalogView, setCatalogView] = useState<"ALL" | "SERVICES" | "FOOD">("ALL");

  const filteredServices = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return services;
    return services.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.category?.name || "").toLowerCase().includes(q)
    );
  }, [services, query]);

  const filteredFoods = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return foodItems;
    return foodItems.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        (f.category?.name || "").toLowerCase().includes(q)
    );
  }, [foodItems, query]);

  const groupedServices = useMemo(
    () => groupCatalogByCategory(filteredServices, "General Services"),
    [filteredServices]
  );

  const groupedFoods = useMemo(
    () => groupCatalogByCategory(filteredFoods, "General Catering"),
    [filteredFoods]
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
    <div className="space-y-4">
      {/* Live Package Value Estimator */}
      <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#172554] to-[#312E81] text-white flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center">
            <Calculator className="w-4 h-4 text-[#F5B942]" />
          </div>
          <div>
            <span className="text-[10px] text-purple-200 block">
              Standalone Value ({packageValueEstimate.guests} Guests)
            </span>
            <span className="text-sm font-black text-white">
              ৳{packageValueEstimate.standaloneTotal.toLocaleString()}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-xs">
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

      {/* Quick Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search services or catering dishes..."
            className="pl-8 pr-8 h-9 text-xs bg-slate-50"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl shrink-0">
          {(
            [
              { key: "ALL", label: "Both" },
              {
                key: "SERVICES",
                label: `Services (${pkgForm.includedServiceIds.length})`,
              },
              {
                key: "FOOD",
                label: `Menu (${pkgForm.includedFoodItemIds.length})`,
              },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setCatalogView(t.key)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                catalogView === t.key
                  ? "bg-white text-[#7C3AED] shadow-2xs"
                  : "text-slate-600 hover:text-[#172554]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Bundled Services Selector */}
      {(catalogView === "ALL" || catalogView === "SERVICES") && (
        <div className="p-3.5 rounded-2xl border border-slate-200/90 bg-slate-50/60 space-y-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#172554]">
              <Wrench className="w-3.5 h-3.5 text-[#7C3AED]" />
              Included Services ({pkgForm.includedServiceIds.length} selected)
            </span>
            {pkgForm.includedServiceIds.length > 0 && onClearServices && (
              <button
                type="button"
                onClick={onClearServices}
                className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
              >
                Clear All
              </button>
            )}
          </div>

          {groupedServices.length === 0 ? (
            <p className="text-xs text-slate-400 py-3 text-center">
              No matching services found.
            </p>
          ) : (
            <div className="space-y-3">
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
                          className={`flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs border transition cursor-pointer ${
                            checked
                              ? "bg-purple-50 border-[#7C3AED] text-[#7C3AED] font-bold shadow-2xs"
                              : "bg-white border-slate-200/80 text-slate-700 hover:border-purple-200"
                          }`}
                        >
                          <span className="truncate">{srv.name}</span>
                          <span className="text-[11px] font-bold shrink-0 ml-2 flex items-center gap-1">
                            ৳{Number(srv.basePrice || 0).toLocaleString()}
                            {checked && <Check className="w-3.5 h-3.5" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Bundled Food Items Selector */}
      {(catalogView === "ALL" || catalogView === "FOOD") && (
        <div className="p-3.5 rounded-2xl border border-slate-200/90 bg-slate-50/60 space-y-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#172554]">
              <Utensils className="w-3.5 h-3.5 text-amber-600" />
              Included Catering Dishes ({pkgForm.includedFoodItemIds.length} selected)
            </span>
            {pkgForm.includedFoodItemIds.length > 0 && onClearFoods && (
              <button
                type="button"
                onClick={onClearFoods}
                className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
              >
                Clear All
              </button>
            )}
          </div>

          {groupedFoods.length === 0 ? (
            <p className="text-xs text-slate-400 py-3 text-center">
              No matching dishes found.
            </p>
          ) : (
            <div className="space-y-3">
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
                          className={`flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs border transition cursor-pointer ${
                            checked
                              ? "bg-amber-50 border-amber-500 text-amber-900 font-bold shadow-2xs"
                              : "bg-white border-slate-200/80 text-slate-700 hover:border-amber-300"
                          }`}
                        >
                          <span className="truncate">{fi.name}</span>
                          <span className="text-[11px] font-bold shrink-0 ml-2 flex items-center gap-1">
                            ৳{Number(fi.pricePerPerson || 0).toLocaleString()}/p
                            {checked && <Check className="w-3.5 h-3.5" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
