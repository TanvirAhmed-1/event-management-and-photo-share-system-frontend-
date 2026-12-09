"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AI_MODES,
  AiPhotoMode,
  PRICING_MODELS,
  PricingModel,
  ServiceFormState,
} from "./serviceUtils";

interface ServicePricingOptionsSectionProps {
  form: ServiceFormState;
  setForm: React.Dispatch<React.SetStateAction<ServiceFormState>>;
  storagePlans: any[];
  isEditing: boolean;
}

const LIMIT_FIELDS: Array<{
  key: keyof Pick<
    ServiceFormState,
    "minQuantity" | "maxQuantity" | "minHours" | "maxHours" | "minDays" | "maxDays"
  >;
  label: string;
  placeholder?: string;
}> = [
  { key: "minQuantity", label: "Min Qty" },
  { key: "maxQuantity", label: "Max Qty", placeholder: "∞" },
  { key: "minHours", label: "Min Hours", placeholder: "Optional" },
  { key: "maxHours", label: "Max Hours", placeholder: "Optional" },
  { key: "minDays", label: "Min Days", placeholder: "Optional" },
  { key: "maxDays", label: "Max Days", placeholder: "Optional" },
];

export default function ServicePricingOptionsSection({
  form,
  setForm,
  storagePlans,
  isEditing,
}: ServicePricingOptionsSectionProps) {
  return (
    <>
      {/* Pricing */}
      <div className="space-y-3 pt-2 border-t border-slate-100">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Pricing &amp; Units
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs">Pricing Model *</Label>
            <Select
              value={form.pricingModel}
              onValueChange={(v) =>
                setForm((prev) => ({ ...prev, pricingModel: v as PricingModel }))
              }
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
            <Label className="text-xs">
              Base Price (৳) {form.pricingModel !== "CUSTOM_QUOTATION" ? "*" : ""}
            </Label>
            <Input
              type="number"
              min="0"
              step="0.01"
              value={form.basePrice}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, basePrice: e.target.value }))
              }
              placeholder="5000"
              required={form.pricingModel !== "CUSTOM_QUOTATION"}
              className="text-xs h-9"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Unit Label</Label>
            <Input
              type="text"
              value={form.unitLabel}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, unitLabel: e.target.value }))
              }
              placeholder="e.g. per camera"
              className="text-xs h-9"
            />
          </div>
        </div>
      </div>

      {/* Quantity / Hours / Days Limits */}
      <div className="space-y-3 pt-2 border-t border-slate-100">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Quantity &amp; Duration Limits
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {LIMIT_FIELDS.map(({ key, label, placeholder }) => (
            <div key={key} className="space-y-1">
              <Label className="text-[11px]">{label}</Label>
              <Input
                type="number"
                min="1"
                value={form[key]}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, [key]: e.target.value }))
                }
                placeholder={placeholder}
                className="text-xs h-8"
              />
            </div>
          ))}
        </div>

        <div className="p-3 rounded-xl bg-purple-50/60 border border-purple-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <Label className="text-xs font-bold text-[#172554]">
              Daily Stock Capacity (Per Date)
            </Label>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Max bookings allowed per date; resets automatically each day.
            </p>
          </div>
          <Input
            type="number"
            min="0"
            max="100"
            value={form.dailyStock}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, dailyStock: e.target.value }))
            }
            placeholder="3"
            className="w-full sm:w-28 text-xs font-bold h-9 bg-white tabular-nums"
          />
        </div>
      </div>

      {/* AI Photo Share, Vendor & Status */}
      <div className="space-y-3 pt-2 border-t border-slate-100">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          AI Photo Share &amp; Vendor Options
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs">AI Photo Share Mode</Label>
            <Select
              value={form.aiPhotoShareMode}
              onValueChange={(v) =>
                setForm((prev) => ({
                  ...prev,
                  aiPhotoShareMode: v as AiPhotoMode,
                }))
              }
            >
              <SelectTrigger className="h-9 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {AI_MODES.map((m) => (
                  <SelectItem key={m} value={m}>
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {form.aiPhotoShareMode === "ADDON" ? (
            <div className="space-y-1.5">
              <Label className="text-xs">AI Addon Price (৳)</Label>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={form.aiAddonPrice}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, aiAddonPrice: e.target.value }))
                }
                placeholder="1500"
                className="text-xs h-9"
              />
            </div>
          ) : (
            <div className="space-y-1.5">
              <Label className="text-xs">Default Storage Plan</Label>
              <Select
                value={form.defaultStoragePlanId || "NONE"}
                onValueChange={(v) =>
                  setForm((prev) => ({
                    ...prev,
                    defaultStoragePlanId: v === "NONE" ? "" : v,
                  }))
                }
              >
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="None" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="NONE">None</SelectItem>
                  {storagePlans.map((p: any) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name} ({p.storageLimitMB} MB)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5">
          <div>
            <p className="text-xs font-semibold text-[#172554]">Vendor Based</p>
            <p className="text-[10px] text-slate-500">
              Require or allow selecting an external vendor for this service.
            </p>
          </div>
          <Switch
            checked={form.isVendorBased}
            onCheckedChange={(checked) =>
              setForm((prev) => ({ ...prev, isVendorBased: checked }))
            }
          />
        </div>

        {isEditing && (
          <div className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5">
            <div>
              <p className="text-xs font-semibold text-[#172554]">Active Status</p>
              <p className="text-[10px] text-slate-500">
                Visible to planners when enabled.
              </p>
            </div>
            <Switch
              checked={form.isActive}
              onCheckedChange={(checked) =>
                setForm((prev) => ({ ...prev, isActive: checked }))
              }
            />
          </div>
        )}
      </div>
    </>
  );
}
