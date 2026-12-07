"use client";

import React from "react";
import { FoodItem } from "@/redux/features/food/foodApi";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import CloudinaryImageUpload from "@/components/shared/CloudinaryImageUpload";
import ImageOptionSelector from "@/components/ui/admin/shared/ImageOptionSelector";
import FoodCategorySelector from "./FoodCategorySelector";
import FoodDietaryFields from "./FoodDietaryFields";
import { FOOD_PRESETS, FoodFormState } from "./foodCatalogUtils";

interface FoodItemFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingItem: FoodItem | null;
  form: FoodFormState;
  setForm: React.Dispatch<React.SetStateAction<FoodFormState>>;
  categories: { id: string; name: string }[];
  onCategoryCreated: () => Promise<unknown>;
  showNewCategory: boolean;
  setShowNewCategory: React.Dispatch<React.SetStateAction<boolean>>;
  onSubmit: (e: React.FormEvent) => void;
  isSubmitting: boolean;
}

export default function FoodItemFormSheet({
  open,
  onOpenChange,
  editingItem,
  form,
  setForm,
  categories,
  onCategoryCreated,
  showNewCategory,
  setShowNewCategory,
  onSubmit,
  isSubmitting,
}: FoodItemFormSheetProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onClose={() => onOpenChange(false)}
        className="max-w-2xl max-h-[88vh] flex flex-col overflow-hidden p-0"
      >
        <DialogHeader className="px-6 pt-5 pb-3.5 mb-0 border-b border-slate-100 shrink-0 pr-12 bg-white">
          <DialogTitle className="text-lg">
            {editingItem
              ? `Edit Food Item: ${editingItem.name}`
              : "Add Dish / Food Item"}
          </DialogTitle>
          <DialogDescription>
            Configure dish details, upload photos, per-person pricing, order
            limits, and dietary labels.
          </DialogDescription>
        </DialogHeader>

        <form
          id="admin-food-form"
          onSubmit={onSubmit}
          className="flex-1 min-h-0 overflow-y-auto px-6 py-5 space-y-4"
        >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Item Name *</Label>
                <Input
                  type="text"
                  value={form.name}
                  onChange={(e) => {
                    const val = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      name: val,
                      slug:
                        !editingItem && !prev.slug
                          ? val
                              .toLowerCase()
                              .replace(/[^a-z0-9]+/g, "-")
                              .replace(/(^-|-$)/g, "")
                          : prev.slug,
                    }));
                  }}
                  placeholder="e.g. Mutton Kacchi Biryani"
                  required
                  className="text-xs h-9"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Slug</Label>
                <Input
                  type="text"
                  value={form.slug}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, slug: e.target.value }))
                  }
                  placeholder="mutton-kacchi-biryani"
                  className="text-xs h-9 font-mono"
                />
              </div>
            </div>

            <FoodCategorySelector
              categoryId={form.categoryId}
              onCategoryChange={(v) =>
                setForm((prev) => ({ ...prev, categoryId: v }))
              }
              categories={categories}
              onCategoryCreated={onCategoryCreated}
              showNewCategory={showNewCategory}
              onToggleNewCategory={() => setShowNewCategory((v) => !v)}
              onCloseNewCategory={() => setShowNewCategory(false)}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Price / Person (৳) *</Label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.pricePerPerson}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      pricePerPerson: e.target.value,
                    }))
                  }
                  placeholder="120"
                  required
                  className="text-xs h-9"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Min Order Qty</Label>
                <Input
                  type="number"
                  min="1"
                  value={form.minOrderQuantity}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      minOrderQuantity: e.target.value,
                    }))
                  }
                  className="text-xs h-9"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Max Order Qty</Label>
                <Input
                  type="number"
                  min="1"
                  value={form.maxOrderQuantity}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      maxOrderQuantity: e.target.value,
                    }))
                  }
                  placeholder="∞"
                  className="text-xs h-9"
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label className="text-xs">Dish Photos</Label>
              <CloudinaryImageUpload
                multiple
                values={form.images}
                onChangeMany={(urls) =>
                  setForm((prev) => ({ ...prev, images: urls }))
                }
              />
              <ImageOptionSelector
                value={form.images[0] || ""}
                onChange={(url) =>
                  setForm((prev) => ({
                    ...prev,
                    images: url
                      ? [url, ...prev.images.slice(1)]
                      : prev.images.slice(1),
                  }))
                }
                presets={FOOD_PRESETS}
              />
            </div>

            <FoodDietaryFields
              form={form}
              setForm={setForm}
              isEditing={Boolean(editingItem)}
            />
        </form>

        <DialogFooter className="mt-0 px-6 py-3.5 bg-slate-50/90 border-t border-slate-100 shrink-0">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-200/60 transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            form="admin-food-form"
            type="submit"
            disabled={isSubmitting}
            className="px-5 py-2 text-xs font-extrabold rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white shadow-sm shadow-[#7C3AED]/25 disabled:opacity-50 transition cursor-pointer"
          >
            {isSubmitting
              ? "Saving..."
              : editingItem
              ? "Update Food Item"
              : "Add Food Item"}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
