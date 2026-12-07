"use client";

import React from "react";
import { Wrench, Utensils, Sparkles } from "lucide-react";

interface EventInspectSelectionsProps {
  inspectEvent: any;
}

export default function EventInspectSelections({
  inspectEvent,
}: EventInspectSelectionsProps) {
  return (
    <>
      {/* Selected Services Breakdown */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#172554] flex items-center gap-1.5">
            <Wrench className="w-3.5 h-3.5 text-[#7C3AED]" />
            <span>
              Selected Services ({inspectEvent.serviceSelections?.length || 0})
            </span>
          </h4>
        </div>

        {!inspectEvent.serviceSelections ||
        inspectEvent.serviceSelections.length === 0 ? (
          <div className="p-4 rounded-xl border border-dashed border-slate-200 text-xs text-slate-400 text-center">
            No custom or bundled services attached yet. Click &ldquo;Edit Booking &amp; Selections&rdquo; below to add services.
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[10px] font-extrabold uppercase text-slate-500">
                <tr>
                  <th className="py-2 px-3">Service &amp; Tier</th>
                  <th className="py-2 px-3">Pricing Basis</th>
                  <th className="py-2 px-3">Qty / Duration</th>
                  <th className="py-2 px-3 text-right">Line Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {inspectEvent.serviceSelections.map((sel: any) => {
                  const matchedPkg = Array.isArray(sel.service?.packages)
                    ? sel.service.packages.find((p: any) => p.id === sel.packageId)
                    : null;
                  return (
                    <tr key={sel.id}>
                      <td className="py-2.5 px-3">
                        <div className="font-bold text-[#172554]">
                          {sel.nameSnapshot || sel.service?.name}
                        </div>
                        {matchedPkg && (
                          <span className="inline-block mt-0.5 px-2 py-0.2 rounded bg-purple-50 text-[#7C3AED] text-[10px] font-bold">
                            Tier: {matchedPkg.name}
                          </span>
                        )}
                        {sel.includeAiAddon && (
                          <span className="inline-flex items-center gap-0.5 ml-1 px-1.5 py-0.2 rounded bg-violet-100 text-violet-800 text-[9px] font-bold">
                            <Sparkles className="w-2.5 h-2.5" /> AI Photo
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">
                        ৳
                        {Number(
                          sel.unitPriceSnapshot || sel.service?.basePrice || 0
                        ).toLocaleString()}
                        <span className="text-[10px] text-slate-400 block font-mono">
                          {sel.pricingModelSnapshot || sel.service?.pricingModel}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 font-semibold">
                        Qty: {sel.quantity || 1}
                        {sel.hours ? ` · ${sel.hours} hrs` : ""}
                        {sel.days ? ` · ${sel.days} days` : ""}
                      </td>
                      <td className="py-2.5 px-3 text-right font-extrabold text-[#172554]">
                        ৳{Number(sel.lineTotalSnapshot || 0).toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Selected Catering Food Menu */}
      <div className="space-y-2.5">
        <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#172554] flex items-center gap-1.5">
          <Utensils className="w-3.5 h-3.5 text-amber-600" />
          <span>
            Selected Food &amp; Catering ({inspectEvent.foodSelections?.length || 0})
          </span>
        </h4>

        {!inspectEvent.foodSelections ||
        inspectEvent.foodSelections.length === 0 ? (
          <div className="p-4 rounded-xl border border-dashed border-slate-200 text-xs text-slate-400 text-center">
            No catering dishes selected for this event.
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-amber-50/70 text-[10px] font-extrabold uppercase text-amber-900">
                <tr>
                  <th className="py-2 px-3">Dish / Combo</th>
                  <th className="py-2 px-3">Rate / Person</th>
                  <th className="py-2 px-3">Servings</th>
                  <th className="py-2 px-3 text-right">Line Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {inspectEvent.foodSelections.map((f: any) => (
                  <tr key={f.id}>
                    <td className="py-2.5 px-3 font-bold text-[#172554]">
                      {f.nameSnapshot || f.foodItem?.name || f.foodPackage?.name}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">
                      ৳
                      {Number(
                        f.unitPriceSnapshot || f.foodItem?.pricePerPerson || 0
                      ).toLocaleString()}
                      /guest
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 font-semibold">
                      {f.quantitySnapshot ||
                        f.quantity ||
                        inspectEvent.guestCount ||
                        0}{" "}
                      guests
                    </td>
                    <td className="py-2.5 px-3 text-right font-extrabold text-[#172554]">
                      ৳{Number(f.lineTotalSnapshot || 0).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
