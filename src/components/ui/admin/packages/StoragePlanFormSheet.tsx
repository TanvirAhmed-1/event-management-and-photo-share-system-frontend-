"use client";

import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  useCreatePackageMutation,
  useUpdatePackageMutation,
} from "@/redux/features/package/packageApi";

interface StoragePlanFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingPlan?: any | null;
  onSaved: () => void;
}

const CAPACITY_PRESETS = [
  { label: "5 GB", mb: 5120 },
  { label: "10 GB", mb: 10240 },
  { label: "20 GB", mb: 20480 },
  { label: "50 GB", mb: 51200 },
  { label: "100 GB", mb: 102400 },
];

export default function StoragePlanFormSheet({
  open,
  onOpenChange,
  editingPlan,
  onSaved,
}: StoragePlanFormSheetProps) {
  const [createStoragePkg, { isLoading: isCreating }] =
    useCreatePackageMutation();
  const [updateStoragePkg, { isLoading: isUpdating }] =
    useUpdatePackageMutation();

  const [storageName, setStorageName] = useState("");
  const [storageLimitMB, setStorageLimitMB] = useState("");
  const [storagePrice, setStoragePrice] = useState("");
  const [durationDays, setDurationDays] = useState("30");
  const [status, setStatus] = useState<"ACTIVE" | "INACTIVE">("ACTIVE");
  const [storageDesc, setStorageDesc] = useState("");

  const isEditing = Boolean(editingPlan?.id);
  const isSaving = isCreating || isUpdating;

  useEffect(() => {
    if (!open) return;
    if (editingPlan) {
      setStorageName(editingPlan.name || "");
      setStorageLimitMB(
        editingPlan.storageLimitMB !== undefined &&
          editingPlan.storageLimitMB !== null
          ? String(editingPlan.storageLimitMB)
          : ""
      );
      setStoragePrice(
        editingPlan.price !== undefined && editingPlan.price !== null
          ? String(editingPlan.price)
          : ""
      );
      setDurationDays(String(editingPlan.durationDays ?? 30));
      setStatus(editingPlan.status === "INACTIVE" ? "INACTIVE" : "ACTIVE");
      setStorageDesc(
        Array.isArray(editingPlan.description)
          ? editingPlan.description.join("\n")
          : ""
      );
    } else {
      setStorageName("");
      setStorageLimitMB("");
      setStoragePrice("");
      setDurationDays("30");
      setStatus("ACTIVE");
      setStorageDesc("");
    }
  }, [open, editingPlan]);

  const parsedMB = parseFloat(storageLimitMB);
  const capacityPreview =
    !Number.isNaN(parsedMB) && parsedMB > 0
      ? parsedMB >= 1024
        ? `${Number((parsedMB / 1024).toFixed(2))} GB`
        : `${parsedMB} MB`
      : null;

  const handleSubmitStoragePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storageName.trim() || !storageLimitMB || storagePrice === "") {
      toast.error("Please fill in all required fields.");
      return;
    }

    const payload = {
      name: storageName.trim(),
      storageLimitMB: parseFloat(storageLimitMB),
      price: parseFloat(storagePrice),
      durationDays: parseInt(durationDays, 10) || 30,
      status,
      description: storageDesc.trim()
        ? storageDesc
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean)
        : ["AI Facial Recognition", "ZIP Download Stream"],
    };

    try {
      if (isEditing) {
        await updateStoragePkg({ id: editingPlan.id, ...payload }).unwrap();
        toast.success("Storage plan updated successfully!");
      } else {
        await createStoragePkg(payload).unwrap();
        toast.success("Storage plan created successfully!");
      }
      onOpenChange(false);
      onSaved();
    } catch (err: any) {
      toast.error(
        err?.data?.message ||
          `Failed to ${isEditing ? "update" : "create"} storage plan`
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onClose={() => onOpenChange(false)} className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Storage Plan" : "Create Storage Plan"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update storage quota capacity, pricing, validity, status, and features."
              : "Define photo upload capacity and duration for AI face-matching pools."}
          </DialogDescription>
        </DialogHeader>

        <form
          id="admin-storage-form"
          onSubmit={handleSubmitStoragePlan}
          className="space-y-3"
        >
          <div className="space-y-1">
            <Label className="text-xs">Plan Name *</Label>
            <Input
              type="text"
              value={storageName}
              onChange={(e) => setStorageName(e.target.value)}
              placeholder="e.g. Royal Wedding 25GB"
              required
              className="h-9 text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label className="text-xs">Capacity (MB) *</Label>
              {capacityPreview && (
                <span className="text-[11px] font-bold text-[#7C3AED]">
                  = {capacityPreview}
                </span>
              )}
            </div>
            <Input
              type="number"
              min="10"
              value={storageLimitMB}
              onChange={(e) => setStorageLimitMB(e.target.value)}
              placeholder="5120"
              required
              className="h-9 text-xs"
            />
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {CAPACITY_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setStorageLimitMB(String(preset.mb))}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold border transition ${
                    Number(storageLimitMB) === preset.mb
                      ? "bg-purple-50 border-[#7C3AED] text-[#7C3AED]"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs">Price (৳) *</Label>
              <Input
                type="number"
                min="0"
                value={storagePrice}
                onChange={(e) => setStoragePrice(e.target.value)}
                placeholder="1500"
                required
                className="h-9 text-xs"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs">Validity (Days)</Label>
              <Input
                type="number"
                min="1"
                value={durationDays}
                onChange={(e) => setDurationDays(e.target.value)}
                className="h-9 text-xs"
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label className="text-xs">Plan Status</Label>
            <div className="grid grid-cols-2 gap-2">
              {(["ACTIVE", "INACTIVE"] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setStatus(opt)}
                  className={`h-9 rounded-lg border text-xs font-bold transition ${
                    status === opt
                      ? opt === "ACTIVE"
                        ? "bg-emerald-50 border-emerald-500 text-emerald-700"
                        : "bg-amber-50 border-amber-500 text-amber-700"
                      : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
                  }`}
                >
                  {opt === "ACTIVE" ? "Active (Visible)" : "Inactive (Hidden)"}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <Label className="text-xs">Features (One per line)</Label>
            <Textarea
              value={storageDesc}
              onChange={(e) => setStorageDesc(e.target.value)}
              placeholder={"5 GB Storage\nFast AI Matching\nZIP Downloads"}
              rows={4}
              className="text-xs"
            />
          </div>
        </form>

        <DialogFooter>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="px-4 py-2 text-xs font-semibold text-slate-600"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="admin-storage-form"
            disabled={isSaving}
            className="px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold disabled:opacity-60"
          >
            {isSaving
              ? "Saving..."
              : isEditing
                ? "Save Changes"
                : "Create Plan"}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
