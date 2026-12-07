"use client";

import React from "react";
import Image from "next/image";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  Check,
  Crown,
  Sparkles,
  Users,
  Wrench,
  Utensils,
  ScanFace,
  ArrowRight,
  X,
  Scale,
} from "lucide-react";

interface PackageCompareModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  packages: any[];
  guestCount: number;
  onRemove: (id: string) => void;
  onBook: (pkgId: string, typeSlug?: string) => void;
}

/**
 * Interactive side-by-side Package Comparison Matrix computing live per-guest cost
 * and highlighting the best-value celebration bundle for the selected guest count.
 */
export default function PackageCompareModal({
  open,
  onOpenChange,
  packages,
  guestCount,
  onRemove,
  onBook,
}: PackageCompareModalProps) {
  if (packages.length === 0) return null;

  const computed = packages.map((pkg) => {
    const basePrice = Number(pkg.basePrice || 0);
    const includedGuests = Number(pkg.includedGuests || 100);
    const pricePerPerson = Number(pkg.pricePerPerson || 0);
    const extraGuests = Math.max(0, guestCount - includedGuests);
    const estimatedTotal = basePrice + extraGuests * pricePerPerson;
    const perGuestAvg = Math.round(estimatedTotal / Math.max(1, guestCount));
    const serviceCount =
      pkg.includedServices?.length || pkg.includedServiceIds?.length || 0;
    const foodCount =
      pkg.includedFoodItems?.length || pkg.includedFoodItemIds?.length || 0;

    return {
      pkg,
      basePrice,
      includedGuests,
      pricePerPerson,
      estimatedTotal,
      perGuestAvg,
      serviceCount,
      foodCount,
    };
  });

  const bestValueId = computed.reduce(
    (best, cur) => (cur.perGuestAvg < best.perGuestAvg ? cur : best),
    computed[0]
  )?.pkg.id;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto p-0 rounded-3xl">
        {/* Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-3 px-6 py-4 bg-gradient-to-r from-[#172554] via-[#1E1B4B] to-[#6D28D9] text-white rounded-t-3xl">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center text-[#F5B942]">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold tracking-tight">
                Side-by-Side Package Comparison
              </h3>
              <p className="text-[11px] text-purple-200">
                Live comparison calculated for{" "}
                <strong className="text-[#F5B942]">{guestCount} guests</strong>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
            aria-label="Close comparison"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Comparison Grid */}
        <div className="p-5 sm:p-6 overflow-x-auto bg-[#F8FAFC]">
          <div
            className={`grid gap-4 min-w-[640px] ${
              computed.length === 1
                ? "grid-cols-1 max-w-md mx-auto"
                : computed.length === 2
                ? "grid-cols-2"
                : "grid-cols-3"
            }`}
          >
            {computed.map(
              ({
                pkg,
                basePrice,
                includedGuests,
                pricePerPerson,
                estimatedTotal,
                perGuestAvg,
                serviceCount,
                foodCount,
              }) => {
                const isBestValue = computed.length > 1 && pkg.id === bestValueId;
                const img =
                  pkg.coverImage ||
                  pkg.eventType?.imageUrl ||
                  "/images/categories/wedding.jpg";

                return (
                  <div
                    key={pkg.id}
                    className={`flex flex-col justify-between bg-white rounded-2xl overflow-hidden border transition ${
                      isBestValue
                        ? "ring-2 ring-[#7C3AED] border-purple-200 shadow-lg"
                        : "border-slate-200 shadow-xs"
                    }`}
                  >
                    <div>
                      <div className="relative h-36 bg-slate-100">
                        <Image
                          src={img}
                          alt={pkg.name}
                          fill
                          className="object-cover"
                          sizes="320px"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

                        <button
                          type="button"
                          onClick={() => onRemove(pkg.id)}
                          className="absolute top-2.5 right-2.5 px-2 py-1 rounded-full bg-black/60 hover:bg-rose-600 text-white text-[10px] font-bold transition cursor-pointer"
                        >
                          Remove
                        </button>

                        {isBestValue && (
                          <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F5B942] text-[#172554] text-[10px] font-extrabold shadow">
                            <Crown className="w-3 h-3" />
                            <span>Best Value / Guest</span>
                          </span>
                        )}

                        <div className="absolute bottom-2.5 left-3 right-3 text-white">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-purple-200 block">
                            {pkg.eventType?.name || "Celebration"}
                          </span>
                          <h4 className="text-sm font-extrabold leading-snug line-clamp-1">
                            {pkg.name}
                          </h4>
                        </div>
                      </div>

                      <div className="p-4 space-y-3 text-xs">
                        {/* Pricing Highlight */}
                        <div className="p-3 rounded-xl bg-purple-50/80 border border-purple-100 text-center space-y-0.5">
                          <span className="text-[10px] font-bold uppercase text-[#7C3AED] block">
                            Est. Total ({guestCount} Guests)
                          </span>
                          <div className="text-xl font-black text-[#172554]">
                            ৳{estimatedTotal.toLocaleString()}
                          </div>
                          <div className="text-[11px] font-bold text-emerald-700">
                            ~৳{perGuestAvg.toLocaleString()} per guest effective
                          </div>
                        </div>

                        {/* Metric Rows */}
                        <div className="divide-y divide-slate-100">
                          <div className="py-2 flex items-center justify-between">
                            <span className="text-slate-500">Base Price</span>
                            <span className="font-bold text-[#172554]">
                              ৳{basePrice.toLocaleString()}
                            </span>
                          </div>
                          <div className="py-2 flex items-center justify-between">
                            <span className="text-slate-500 inline-flex items-center gap-1">
                              <Users className="w-3.5 h-3.5 text-[#7C3AED]" />
                              Included Guests
                            </span>
                            <span className="font-bold text-[#172554]">
                              {includedGuests} (Max {pkg.maxGuests || 1500})
                            </span>
                          </div>
                          <div className="py-2 flex items-center justify-between">
                            <span className="text-slate-500">Extra Guest Rate</span>
                            <span className="font-bold text-[#172554]">
                              +৳{pricePerPerson.toLocaleString()}/guest
                            </span>
                          </div>
                          <div className="py-2 flex items-center justify-between">
                            <span className="text-slate-500 inline-flex items-center gap-1">
                              <Wrench className="w-3.5 h-3.5 text-[#7C3AED]" />
                              Production Services
                            </span>
                            <span className="font-bold text-[#7C3AED]">
                              {serviceCount} Included
                            </span>
                          </div>
                          <div className="py-2 flex items-center justify-between">
                            <span className="text-slate-500 inline-flex items-center gap-1">
                              <Utensils className="w-3.5 h-3.5 text-amber-600" />
                              Catering Dishes
                            </span>
                            <span className="font-bold text-amber-700">
                              {foodCount} Items
                            </span>
                          </div>
                          <div className="py-2 flex items-center justify-between">
                            <span className="text-slate-500 inline-flex items-center gap-1">
                              <ScanFace className="w-3.5 h-3.5 text-emerald-600" />
                              AI Photo Vault
                            </span>
                            <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                              <Sparkles className="w-3 h-3" /> Included
                            </span>
                          </div>
                        </div>

                        {/* Top Features */}
                        <div className="pt-1 space-y-1.5">
                          <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                            Key Highlights
                          </p>
                          {(pkg.features || []).slice(0, 4).map((f: string, idx: number) => (
                            <div key={idx} className="flex items-start gap-1.5 text-[11px] text-slate-600">
                              <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                              <span className="line-clamp-2">{f}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="p-4 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => {
                          onOpenChange(false);
                          onBook(pkg.id, pkg.eventType?.slug);
                        }}
                        className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] hover:from-[#6D28D9] hover:to-[#5B21B6] text-white text-xs font-bold shadow-sm transition flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <span>Book {pkg.name.split(" ")[0]} Package</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              }
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
