"use client";

import React, { useState } from "react";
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
import { useCreatePackageMutation } from "@/redux/features/package/packageApi";

interface StoragePlanFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: () => void;
}

export default function StoragePlanFormSheet({
  open,
  onOpenChange,
  onCreated,
}: StoragePlanFormSheetProps) {
  const [createStoragePkg, { isLoading: isCreatingStorage }] =
    useCreatePackageMutation();

  const [storageName, setStorageName] = useState("");
  const [storageLimitMB, setStorageLimitMB] = useState("");
  const [storagePrice, setStoragePrice] = useState("");
  const [durationDays, setDurationDays] = useState("30");
  const [storageDesc, setStorageDesc] = useState("");

  const handleCreateStoragePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storageName || !storageLimitMB || storagePrice === "") {
      toast.error("Please fill in all required fields.");
      return;
    }
    try {
      await createStoragePkg({
        name: storageName,
        storageLimitMB: parseFloat(storageLimitMB),
        price: parseFloat(storagePrice),
        durationDays: parseInt(durationDays, 10) || 30,
        description: storageDesc
          ? storageDesc.split("\n").filter(Boolean)
          : ["AI Facial Recognition", "ZIP Download Stream"],
      }).unwrap();
      toast.success("Storage plan created successfully!");
      setStorageName("");
      setStorageLimitMB("");
      setStoragePrice("");
      setStorageDesc("");
      onOpenChange(false);
      onCreated();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to create plan");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onClose={() => onOpenChange(false)} className="max-w-md">
        <DialogHeader>
          <DialogTitle>Create Storage Plan</DialogTitle>
          <DialogDescription>
            Define photo upload capacity and duration for AI face-matching pools.
          </DialogDescription>
        </DialogHeader>

        <form
          id="admin-storage-form"
          onSubmit={handleCreateStoragePlan}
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

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs">Capacity (MB) *</Label>
              <Input
                type="number"
                min="10"
                value={storageLimitMB}
                onChange={(e) => setStorageLimitMB(e.target.value)}
                placeholder="5000"
                required
                className="h-9 text-xs"
              />
            </div>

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

          <div className="space-y-1">
            <Label className="text-xs">Features (One per line)</Label>
            <Textarea
              value={storageDesc}
              onChange={(e) => setStorageDesc(e.target.value)}
              rows={3}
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
            disabled={isCreatingStorage}
            className="px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold"
          >
            {isCreatingStorage ? "Saving..." : "Create Plan"}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
