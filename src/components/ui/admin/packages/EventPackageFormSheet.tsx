"use client";

import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { EventPackageItem } from "@/redux/features/eventPackage/eventPackageApi";
import { EventType } from "@/redux/features/eventType/eventTypeApi";
import { ServiceItem } from "@/redux/features/serviceCatalog/serviceCatalogApi";
import { FoodItem } from "@/redux/features/food/foodApi";
import EventPackageCoreFields from "./EventPackageCoreFields";
import PackageBundledSelectors from "./PackageBundledSelectors";
import { EventPackageFormState } from "./packageUtils";
import { ArrowLeft, ArrowRight, Layers, Package, Sparkles } from "lucide-react";

interface EventPackageFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingPkg: EventPackageItem | null;
  pkgForm: EventPackageFormState;
  setPkgForm: React.Dispatch<React.SetStateAction<EventPackageFormState>>;
  eventTypes: EventType[];
  services: ServiceItem[];
  foodItems: FoodItem[];
  isSaving: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

type ModalStep = "BASICS" | "BUNDLE" | "DETAILS";

export default function EventPackageFormSheet({
  open,
  onOpenChange,
  editingPkg,
  pkgForm,
  setPkgForm,
  eventTypes,
  services,
  foodItems,
  isSaving,
  onSubmit,
}: EventPackageFormSheetProps) {
  const [step, setStep] = useState<ModalStep>("BASICS");

  useEffect(() => {
    if (open) setStep("BASICS");
  }, [open, editingPkg?.id]);

  const toggleServiceId = (id: string) => {
    setPkgForm((prev) => ({
      ...prev,
      includedServiceIds: prev.includedServiceIds.includes(id)
        ? prev.includedServiceIds.filter((s) => s !== id)
        : [...prev.includedServiceIds, id],
    }));
  };

  const toggleFoodId = (id: string) => {
    setPkgForm((prev) => ({
      ...prev,
      includedFoodItemIds: prev.includedFoodItemIds.includes(id)
        ? prev.includedFoodItemIds.filter((f) => f !== id)
        : [...prev.includedFoodItemIds, id],
    }));
  };

  const steps: Array<{
    key: ModalStep;
    label: string;
    badge?: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { key: "BASICS", label: "1. Basics & Pricing", icon: Package },
    {
      key: "BUNDLE",
      label: "2. Services & Menu",
      badge: String(
        pkgForm.includedServiceIds.length + pkgForm.includedFoodItemIds.length
      ),
      icon: Layers,
    },
    { key: "DETAILS", label: "3. Highlights & Settings", icon: Sparkles },
  ];

  const handleFormSubmit = (e: React.FormEvent) => {
    if (
      !pkgForm.name.trim() ||
      !pkgForm.eventTypeId ||
      !pkgForm.basePrice.trim()
    ) {
      setStep("BASICS");
    }
    onSubmit(e);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onClose={() => onOpenChange(false)}
        className="max-w-3xl h-[86vh] max-h-[780px] flex flex-col overflow-hidden p-0"
      >
        {/* Pinned Header + Step Tabs */}
        <DialogHeader className="px-6 pt-5 pb-3.5 mb-0 border-b border-slate-100 shrink-0 space-y-3 bg-white">
          <div className="pr-8">
            <DialogTitle className="text-lg">
              {editingPkg
                ? `Edit Package: ${editingPkg.name}`
                : "Create Event Celebration Package"}
            </DialogTitle>
            <DialogDescription className="mt-0.5">
              Organize core pricing, bundled services &amp; catering dishes, and highlights in 3 simple steps.
            </DialogDescription>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {steps.map((st) => {
              const Icon = st.icon;
              const isActive = step === st.key;
              return (
                <button
                  key={st.key}
                  type="button"
                  onClick={() => setStep(st.key)}
                  className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    isActive
                      ? "bg-[#7C3AED] text-white border-[#7C3AED] shadow-xs"
                      : "bg-slate-50 text-slate-600 border-slate-200/80 hover:bg-purple-50 hover:text-[#7C3AED]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{st.label}</span>
                  {st.badge && Number(st.badge) > 0 && (
                    <span
                      className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-purple-100 text-[#7C3AED]"
                      }`}
                    >
                      {st.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </DialogHeader>

        {/* Scrollable Body (Native smooth scroll, zero nested scroll traps) */}
        <form
          id="admin-event-pkg-form"
          onSubmit={handleFormSubmit}
          className="flex-1 min-h-0 overflow-y-auto px-6 py-5 space-y-4"
        >
          <div className={step === "BASICS" ? "space-y-4" : "hidden"}>
            <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/70 space-y-4">
              <EventPackageCoreFields
                pkgForm={pkgForm}
                setPkgForm={setPkgForm}
                eventTypes={eventTypes}
              />
            </div>
          </div>

          <div className={step === "BUNDLE" ? "space-y-4" : "hidden"}>
            <PackageBundledSelectors
              pkgForm={pkgForm}
              services={services}
              foodItems={foodItems}
              onToggleServiceId={toggleServiceId}
              onToggleFoodId={toggleFoodId}
              onClearServices={() =>
                setPkgForm((prev) => ({ ...prev, includedServiceIds: [] }))
              }
              onClearFoods={() =>
                setPkgForm((prev) => ({ ...prev, includedFoodItemIds: [] }))
              }
            />
          </div>

          <div className={step === "DETAILS" ? "space-y-4" : "hidden"}>
            <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/70 space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-bold">
                    Package Highlights (one per line)
                  </Label>
                  <span className="text-[10px] font-semibold text-slate-400">
                    {
                      pkgForm.featuresText
                        .split("\n")
                        .map((l) => l.trim())
                        .filter(Boolean).length
                    }{" "}
                    highlights
                  </span>
                </div>
                <Textarea
                  value={pkgForm.featuresText}
                  onChange={(e) =>
                    setPkgForm((p) => ({ ...p, featuresText: e.target.value }))
                  }
                  rows={5}
                  placeholder={
                    "Royal Floral Stage\n4K Drone Cinematography\nShahi Kacchi Feast"
                  }
                  className="text-xs bg-white leading-relaxed"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Package Description</Label>
                <Textarea
                  value={pkgForm.description}
                  onChange={(e) =>
                    setPkgForm((p) => ({ ...p, description: e.target.value }))
                  }
                  rows={3}
                  placeholder="Detailed overview of this celebration package..."
                  className="text-xs bg-white leading-relaxed"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3">
                <div>
                  <span className="text-xs font-bold text-[#172554] block">
                    Includes AI Photo Portal
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Enables guest selfie photo matching
                  </span>
                </div>
                <Switch
                  checked={pkgForm.includesAiPhotoShare}
                  onCheckedChange={(v) =>
                    setPkgForm((p) => ({ ...p, includesAiPhotoShare: v }))
                  }
                />
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3">
                <div>
                  <span className="text-xs font-bold text-[#172554] block">
                    Featured on Home Page
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Highlights in Curated Packages section
                  </span>
                </div>
                <Switch
                  checked={pkgForm.isFeatured}
                  onCheckedChange={(v) =>
                    setPkgForm((p) => ({ ...p, isFeatured: v }))
                  }
                />
              </div>
            </div>
          </div>
        </form>

        {/* Pinned Footer with Step Navigation */}
        <DialogFooter className="mt-0 px-6 py-3.5 bg-slate-50/90 border-t border-slate-100 shrink-0 justify-between">
          <div className="flex items-center gap-2">
            {step !== "BASICS" && (
              <button
                type="button"
                onClick={() =>
                  setStep(step === "DETAILS" ? "BUNDLE" : "BASICS")
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-bold text-slate-700 transition cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-200/60 transition cursor-pointer"
            >
              Cancel
            </button>

            {step !== "DETAILS" && (
              <button
                type="button"
                onClick={() =>
                  setStep(step === "BASICS" ? "BUNDLE" : "DETAILS")
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition cursor-pointer"
              >
                <span>Next Step</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              form="admin-event-pkg-form"
              type="submit"
              disabled={isSaving}
              className="px-5 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-extrabold shadow-sm shadow-[#7C3AED]/25 disabled:opacity-50 transition cursor-pointer"
            >
              {isSaving
                ? "Saving..."
                : editingPkg
                  ? "Update Package"
                  : "Create Package"}
            </button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
