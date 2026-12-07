"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ServicePackageItem } from "@/redux/features/serviceCatalog/serviceCatalogApi";
import { PRICING_MODELS, PricingModel } from "./serviceUtils";

interface ServiceTierFormProps {
  editingPkg: ServicePackageItem | null;
  pkgName: string;
  pkgPricingModel: PricingModel;
  pkgPrice: string;
  pkgDescription: string;
  pkgFeaturesText: string;
  isSaving: boolean;
  onNameChange: (val: string) => void;
  onPricingModelChange: (val: PricingModel) => void;
  onPriceChange: (val: string) => void;
  onDescriptionChange: (val: string) => void;
  onFeaturesTextChange: (val: string) => void;
  onCancelEdit: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function ServiceTierForm({
  editingPkg,
  pkgName,
  pkgPricingModel,
  pkgPrice,
  pkgDescription,
  pkgFeaturesText,
  isSaving,
  onNameChange,
  onPricingModelChange,
  onPriceChange,
  onDescriptionChange,
  onFeaturesTextChange,
  onCancelEdit,
  onSubmit,
}: ServiceTierFormProps) {
  return (
    <form onSubmit={onSubmit} className="space-y-3 pt-4 border-t border-slate-100">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          {editingPkg ? `Edit Tier: ${editingPkg.name}` : "Add New Price Tier"}
        </p>
        {editingPkg && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="text-[11px] font-bold text-slate-500 hover:text-[#7C3AED]"
          >
            Cancel Edit
          </button>
        )}
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs">Tier Name *</Label>
        <Input
          type="text"
          value={pkgName}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="e.g. Royal Cinematic Tier"
          required
          className="text-xs h-9"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs">Pricing Model</Label>
          <Select
            value={pkgPricingModel}
            onValueChange={(v) => onPricingModelChange(v as PricingModel)}
          >
            <SelectTrigger className="h-9 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PRICING_MODELS.map((m) => (
                <SelectItem key={m} value={m}>
                  {m}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs">Price (৳)</Label>
          <Input
            type="number"
            min="0"
            step="0.01"
            value={pkgPrice}
            onChange={(e) => onPriceChange(e.target.value)}
            placeholder="15000"
            className="text-xs h-9"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs">Description</Label>
        <Input
          type="text"
          value={pkgDescription}
          onChange={(e) => onDescriptionChange(e.target.value)}
          placeholder="Short package tier summary"
          className="text-xs h-9"
        />
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs">Features (comma or newline separated)</Label>
        <Textarea
          value={pkgFeaturesText}
          onChange={(e) => onFeaturesTextChange(e.target.value)}
          placeholder="4K Drone, 2 Photographers, Same-day teaser"
          rows={2}
          className="text-xs"
        />
      </div>

      <button
        type="submit"
        disabled={isSaving}
        className="w-full py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold disabled:opacity-50 transition"
      >
        {isSaving
          ? "Saving..."
          : editingPkg
          ? "Update Price Tier"
          : "Add Price Tier"}
      </button>
    </form>
  );
}
