"use client";

import React, { useEffect, useMemo, useState } from "react";
import { EventType } from "@/redux/features/eventType/eventTypeApi";
import {
  useGetServicesByEventTypeQuery,
  useAssignServicesToEventTypeMutation,
} from "@/redux/features/serviceCatalog/serviceCatalogApi";
import {
  useGetFoodByEventTypeQuery,
  useAssignFoodToEventTypeMutation,
} from "@/redux/features/food/foodApi";
import { Wrench, Utensils, Check } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import toast from "react-hot-toast";
import { groupItemsByCategory } from "./eventTypePresets";

interface EventTypeMatrixSheetProps {
  assignTarget: EventType | null;
  onClose: () => void;
  allServices: any[];
  allFoods: any[];
  onSaved: () => void;
}

export default function EventTypeMatrixSheet({
  assignTarget,
  onClose,
  allServices,
  allFoods,
  onSaved,
}: EventTypeMatrixSheetProps) {
  const [assignTab, setAssignTab] = useState<"SERVICES" | "FOOD">("SERVICES");
  const [assignedServiceIds, setAssignedServiceIds] = useState<string[]>([]);
  const [assignedFoodIds, setAssignedFoodIds] = useState<string[]>([]);

  const [assignServices, { isLoading: isAssigningServices }] =
    useAssignServicesToEventTypeMutation();
  const [assignFoods, { isLoading: isAssigningFoods }] =
    useAssignFoodToEventTypeMutation();

  const { data: assignedSrvRes, isFetching: loadingAssignedSrvs } =
    useGetServicesByEventTypeQuery(assignTarget?.id || "", {
      skip: !assignTarget?.id,
    });
  const { data: assignedFoodRes, isFetching: loadingAssignedFoods } =
    useGetFoodByEventTypeQuery(assignTarget?.id || "", {
      skip: !assignTarget?.id,
    });

  useEffect(() => {
    if (!assignTarget) return;
    setAssignTab("SERVICES");
  }, [assignTarget]);

  useEffect(() => {
    if (!assignTarget) return;
    if (Array.isArray(assignedSrvRes?.data)) {
      setAssignedServiceIds(assignedSrvRes.data.map((s: any) => s.serviceId));
    }
  }, [assignedSrvRes, assignTarget]);

  useEffect(() => {
    if (!assignTarget) return;
    const cats = assignedFoodRes?.data?.categories;
    if (Array.isArray(cats)) {
      const ids: string[] = [];
      for (const c of cats) {
        for (const item of c.items || []) {
          if (item.foodItemId) ids.push(item.foodItemId);
        }
      }
      setAssignedFoodIds(ids);
    }
  }, [assignedFoodRes, assignTarget]);

  const groupedServices = useMemo(
    () => groupItemsByCategory(allServices, "General Services"),
    [allServices]
  );

  const groupedFoods = useMemo(
    () => groupItemsByCategory(allFoods, "General Catering"),
    [allFoods]
  );

  const toggleId = (
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    id: string
  ) => {
    setter((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSaveAssignments = async () => {
    if (!assignTarget) return;
    try {
      await Promise.all([
        assignServices({
          eventTypeId: assignTarget.id,
          services: assignedServiceIds.map((serviceId, idx) => ({
            serviceId,
            isActive: true,
            displayOrder: idx + 1,
          })),
        }).unwrap(),
        assignFoods({
          eventTypeId: assignTarget.id,
          assignments: assignedFoodIds.map((foodItemId, idx) => ({
            foodItemId,
            isActive: true,
            displayOrder: idx + 1,
          })),
        }).unwrap(),
      ]);
      toast.success(
        `Saved ${assignedServiceIds.length} services & ${assignedFoodIds.length} dishes for ${assignTarget.name}!`
      );
      onClose();
      onSaved();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to save assignments");
    }
  };

  const isServicesTab = assignTab === "SERVICES";
  const activeGroups = isServicesTab ? groupedServices : groupedFoods;
  const activeSelectedIds = isServicesTab ? assignedServiceIds : assignedFoodIds;
  const isLoadingTab = isServicesTab ? loadingAssignedSrvs : loadingAssignedFoods;

  return (
    <Dialog open={Boolean(assignTarget)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        onClose={onClose}
        className="max-w-2xl max-h-[85vh] flex flex-col overflow-hidden p-0"
      >
        <DialogHeader className="px-5 pt-4 pb-3 mb-0 border-b border-slate-100 shrink-0">
          <DialogTitle>
            Assign Services &amp; Catering — {assignTarget?.name}
          </DialogTitle>
          <DialogDescription>
            Select which services and dishes users can pick when building a custom{" "}
            {assignTarget?.name} event.
          </DialogDescription>
        </DialogHeader>

        <div className="px-5 pt-3 flex items-center justify-between gap-3 border-b border-slate-100 pb-3 shrink-0 bg-slate-50/70">
          <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => setAssignTab("SERVICES")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                isServicesTab
                  ? "bg-[#7C3AED] text-white"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>
                Services ({assignedServiceIds.length}/{allServices.length})
              </span>
            </button>
            <button
              type="button"
              onClick={() => setAssignTab("FOOD")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                !isServicesTab
                  ? "bg-amber-500 text-[#172554]"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Utensils className="w-3.5 h-3.5" />
              <span>
                Food Dishes ({assignedFoodIds.length}/{allFoods.length})
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                isServicesTab
                  ? setAssignedServiceIds(allServices.map((s) => s.id))
                  : setAssignedFoodIds(allFoods.map((f) => f.id))
              }
              className={`text-[11px] font-bold hover:underline ${
                isServicesTab ? "text-[#7C3AED]" : "text-amber-700"
              }`}
            >
              Select All
            </button>
            <span className="text-slate-300">|</span>
            <button
              type="button"
              onClick={() =>
                isServicesTab
                  ? setAssignedServiceIds([])
                  : setAssignedFoodIds([])
              }
              className="text-[11px] font-bold text-slate-500 hover:underline"
            >
              Clear
            </button>
          </div>
        </div>

        <ScrollArea className="flex-1 min-h-0 max-h-[calc(85vh-11rem)]">
          <div className="p-5 space-y-4">
            {isLoadingTab ? (
              <div className="py-8 text-center text-xs text-slate-400">
                {isServicesTab
                  ? "Loading service assignments..."
                  : "Loading food assignments..."}
              </div>
            ) : (
              activeGroups.map((grp) => (
                <div key={grp.categoryName} className="space-y-2">
                  <div
                    className={`text-[10px] font-extrabold uppercase tracking-wider ${
                      isServicesTab ? "text-slate-400" : "text-amber-700/80"
                    }`}
                  >
                    {grp.categoryName}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {grp.items.map((item) => {
                      const checked = activeSelectedIds.includes(item.id);
                      const activeStyle = isServicesTab
                        ? "bg-purple-50 border-[#7C3AED] text-[#172554] font-bold"
                        : "bg-amber-50 border-amber-500 text-amber-950 font-bold";
                      const iconColor = isServicesTab
                        ? "text-[#7C3AED]"
                        : "text-amber-700";

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() =>
                            toggleId(
                              isServicesTab
                                ? setAssignedServiceIds
                                : setAssignedFoodIds,
                              item.id
                            )
                          }
                          className={`flex items-center justify-between px-3 py-2 rounded-xl border text-left text-xs transition ${
                            checked
                              ? activeStyle
                              : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          <span className="truncate">{item.name}</span>
                          {checked && (
                            <Check className={`w-3.5 h-3.5 ${iconColor} shrink-0`} />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>

        <DialogFooter className="mt-0 px-5 py-3 bg-slate-50/80 border-t border-slate-100 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isAssigningServices || isAssigningFoods}
            onClick={handleSaveAssignments}
            className="px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold shadow-xs disabled:opacity-50"
          >
            {isAssigningServices || isAssigningFoods
              ? "Saving Matrix..."
              : "Save Assigned Services & Food"}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
