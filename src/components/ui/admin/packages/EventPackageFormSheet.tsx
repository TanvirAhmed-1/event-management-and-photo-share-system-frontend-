"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onClose={() => onOpenChange(false)}
        className="max-w-2xl max-h-[85vh] flex flex-col overflow-hidden p-0"
      >
        <DialogHeader className="px-5 pt-4 pb-3 mb-0 border-b border-slate-100 shrink-0">
          <DialogTitle>
            {editingPkg
              ? `Edit Event Package: ${editingPkg.name}`
              : "Create Event Celebration Package"}
          </DialogTitle>
          <DialogDescription>
            Bundle event services, food items, guest tiers, and pricing for an
            Event Type.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="flex-1 min-h-0 max-h-[calc(85vh-7.75rem)]">
          <form
            id="admin-event-pkg-form"
            onSubmit={onSubmit}
            className="p-4 sm:p-5 space-y-4"
          >
            <EventPackageCoreFields
              pkgForm={pkgForm}
              setPkgForm={setPkgForm}
              eventTypes={eventTypes}
            />

            <PackageBundledSelectors
              pkgForm={pkgForm}
              services={services}
              foodItems={foodItems}
              onToggleServiceId={toggleServiceId}
              onToggleFoodId={toggleFoodId}
            />

            <div className="space-y-1">
              <Label className="text-xs">Package Highlights (one per line)</Label>
              <Textarea
                value={pkgForm.featuresText}
                onChange={(e) =>
                  setPkgForm((p) => ({ ...p, featuresText: e.target.value }))
                }
                rows={3}
                placeholder="Royal Floral Stage&#10;4K Drone Cinematography&#10;Shahi Kacchi Feast"
                className="text-xs"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs">Description</Label>
              <Textarea
                value={pkgForm.description}
                onChange={(e) =>
                  setPkgForm((p) => ({ ...p, description: e.target.value }))
                }
                rows={2}
                placeholder="Detailed overview of this celebration package..."
                className="text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <div className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2">
                <span className="text-xs font-semibold text-[#172554]">
                  Includes AI Photo Portal
                </span>
                <Switch
                  checked={pkgForm.includesAiPhotoShare}
                  onCheckedChange={(v) =>
                    setPkgForm((p) => ({ ...p, includesAiPhotoShare: v }))
                  }
                />
              </div>
              <div className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2">
                <span className="text-xs font-semibold text-[#172554]">
                  Featured on Home Page
                </span>
                <Switch
                  checked={pkgForm.isFeatured}
                  onCheckedChange={(v) =>
                    setPkgForm((p) => ({ ...p, isFeatured: v }))
                  }
                />
              </div>
            </div>
          </form>
        </ScrollArea>

        <DialogFooter className="mt-0 px-5 py-3 bg-slate-50/70 shrink-0">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
          >
            Cancel
          </button>
          <button
            form="admin-event-pkg-form"
            type="submit"
            disabled={isSaving}
            className="px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold shadow-sm disabled:opacity-50"
          >
            {isSaving
              ? "Saving..."
              : editingPkg
              ? "Update Package"
              : "Create Package"}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
