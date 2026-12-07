"use client";

import React, { useState } from "react";
import { FolderPlus } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import CloudinaryImageUpload from "@/components/shared/CloudinaryImageUpload";
import ImageOptionSelector from "@/components/ui/admin/shared/ImageOptionSelector";
import {
  ServiceCategory,
  ServiceItem,
} from "@/redux/features/serviceCatalog/serviceCatalogApi";
import ServicePricingOptionsSection from "./ServicePricingOptionsSection";
import { SERVICE_PRESETS, ServiceFormState } from "./serviceUtils";

interface ServiceFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingService: ServiceItem | null;
  form: ServiceFormState;
  setForm: React.Dispatch<React.SetStateAction<ServiceFormState>>;
  categories: ServiceCategory[];
  storagePlans: any[];
  isSaving: boolean;
  isCreatingCategory: boolean;
  onCreateCategory: (name: string) => Promise<boolean>;
  onSubmit: (e: React.FormEvent) => void;
}

export default function ServiceFormSheet({
  open,
  onOpenChange,
  editingService,
  form,
  setForm,
  categories,
  storagePlans,
  isSaving,
  isCreatingCategory,
  onCreateCategory,
  onSubmit,
}: ServiceFormSheetProps) {
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");

  const handleQuickCategory = async () => {
    const created = await onCreateCategory(newCategoryName);
    if (created) {
      setNewCategoryName("");
      setShowNewCategory(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) setShowNewCategory(false);
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent
        onClose={() => onOpenChange(false)}
        className="max-w-2xl max-h-[85vh] flex flex-col overflow-hidden p-0"
      >
        <DialogHeader className="px-5 pt-4 pb-3 mb-0 border-b border-slate-100 shrink-0">
          <DialogTitle>
            {editingService
              ? `Edit Service: ${editingService.name}`
              : "Add Event Service"}
          </DialogTitle>
          <DialogDescription>
            Configure service details, upload photos, pricing model, limits,
            vendor &amp; AI Photo Share options.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="flex-1 min-h-0 max-h-[calc(85vh-7.75rem)]">
          <form
            id="admin-service-form"
            onSubmit={onSubmit}
            className="p-4 sm:p-5 space-y-3.5"
          >
            {/* Basic Info */}
            <div className="space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Basic Information
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Service Name *</Label>
                  <Input
                    type="text"
                    value={form.name}
                    onChange={(e) => {
                      const val = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        name: val,
                        slug:
                          !editingService && !prev.slug
                            ? val
                                .toLowerCase()
                                .replace(/[^a-z0-9]+/g, "-")
                                .replace(/(^-|-$)/g, "")
                            : prev.slug,
                      }));
                    }}
                    placeholder="e.g. Drone Videography"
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
                    placeholder="drone-videography"
                    className="text-xs h-9 font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs">Service Category</Label>
                  <button
                    type="button"
                    onClick={() => setShowNewCategory((v) => !v)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#7C3AED] hover:underline"
                  >
                    <FolderPlus className="w-3 h-3" />
                    <span>{showNewCategory ? "Cancel" : "+ New Category"}</span>
                  </button>
                </div>

                {showNewCategory && (
                  <div className="flex items-center gap-2 p-2.5 rounded-xl bg-violet-50/70 border border-violet-200">
                    <Input
                      type="text"
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      placeholder="New category name..."
                      className="h-8 text-xs bg-white"
                    />
                    <button
                      type="button"
                      onClick={handleQuickCategory}
                      disabled={isCreatingCategory}
                      className="px-3 h-8 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold shrink-0 disabled:opacity-50"
                    >
                      {isCreatingCategory ? "..." : "Create"}
                    </button>
                  </div>
                )}

                <Select
                  value={form.categoryId || "NONE"}
                  onValueChange={(v) =>
                    setForm((prev) => ({
                      ...prev,
                      categoryId: v === "NONE" ? "" : v,
                    }))
                  }
                >
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue placeholder="Select category..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NONE">Unassigned</SelectItem>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Description</Label>
                <Textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, description: e.target.value }))
                  }
                  placeholder="Deliverables, equipment specs, turnaround time..."
                  rows={3}
                  className="text-xs min-h-[72px]"
                />
              </div>

              <div className="space-y-3">
                <Label className="text-xs">Service Photos</Label>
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
                  presets={SERVICE_PRESETS}
                />
              </div>
            </div>

            <ServicePricingOptionsSection
              form={form}
              setForm={setForm}
              storagePlans={storagePlans}
              isEditing={Boolean(editingService)}
            />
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
            form="admin-service-form"
            type="submit"
            disabled={isSaving}
            className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white disabled:opacity-50 transition"
          >
            {isSaving
              ? "Saving..."
              : editingService
              ? "Update Service"
              : "Create Service"}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
