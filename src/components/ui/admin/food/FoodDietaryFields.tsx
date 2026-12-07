"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { FoodFormState, PRESET_DIETARY_LABELS } from "./foodCatalogUtils";

interface FoodDietaryFieldsProps {
  form: FoodFormState;
  setForm: React.Dispatch<React.SetStateAction<FoodFormState>>;
  isEditing: boolean;
}

export default function FoodDietaryFields({
  form,
  setForm,
  isEditing,
}: FoodDietaryFieldsProps) {
  const toggleDietaryLabel = (label: string) => {
    setForm((prev) => ({
      ...prev,
      dietaryLabels: prev.dietaryLabels.includes(label)
        ? prev.dietaryLabels.filter((l) => l !== label)
        : [...prev.dietaryLabels, label],
    }));
  };

  return (
    <>
      <div className="space-y-2">
        <Label className="text-xs">Dietary Labels</Label>
        <div className="flex flex-wrap gap-1.5">
          {PRESET_DIETARY_LABELS.map((lbl) => {
            const active = form.dietaryLabels.includes(lbl);
            return (
              <button
                key={lbl}
                type="button"
                onClick={() => toggleDietaryLabel(lbl)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${
                  active
                    ? "bg-[#7C3AED] border-[#7C3AED] text-white"
                    : "bg-white border-slate-200 text-slate-600 hover:border-violet-300"
                }`}
              >
                {lbl}
              </button>
            );
          })}
        </div>
        <Input
          type="text"
          value={form.customDietary}
          onChange={(e) =>
            setForm((prev) => ({ ...prev, customDietary: e.target.value }))
          }
          placeholder="Optional custom labels (comma-separated, e.g. DAIRY_FREE)"
          className="text-xs h-8"
        />
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs">Description / Ingredients</Label>
        <Textarea
          value={form.description}
          onChange={(e) =>
            setForm((prev) => ({ ...prev, description: e.target.value }))
          }
          placeholder="Slow-cooked tender mutton with aromatic basmati rice..."
          rows={3}
          className="text-xs min-h-[76px]"
        />
      </div>

      <div className="space-y-2.5 pt-2 border-t border-slate-100">
        <div className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5">
          <div>
            <p className="text-xs font-semibold text-[#172554]">
              Allow Quantity Override
            </p>
            <p className="text-[10px] text-slate-500">
              Let planners customize plate count independently of guest count.
            </p>
          </div>
          <Switch
            checked={form.allowQuantityOverride}
            onCheckedChange={(checked) =>
              setForm((prev) => ({
                ...prev,
                allowQuantityOverride: checked,
              }))
            }
          />
        </div>

        {isEditing && (
          <div className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5">
            <div>
              <p className="text-xs font-semibold text-[#172554]">
                Active Status
              </p>
              <p className="text-[10px] text-slate-500">
                Available in catering menus when enabled.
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
