"use client";

import React from "react";
import { EventType } from "@/redux/features/eventType/eventTypeApi";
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
import { Switch } from "@/components/ui/switch";
import CloudinaryImageUpload from "@/components/shared/CloudinaryImageUpload";
import ImageOptionSelector from "@/components/ui/admin/shared/ImageOptionSelector";
import { EVENT_TYPE_PRESETS, EventTypeFormState } from "./eventTypePresets";

interface EventTypeFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingItem: EventType | null;
  form: EventTypeFormState;
  setForm: React.Dispatch<React.SetStateAction<EventTypeFormState>>;
  onSubmit: (e: React.FormEvent) => void;
  isSubmitting: boolean;
}

export default function EventTypeFormSheet({
  open,
  onOpenChange,
  editingItem,
  form,
  setForm,
  onSubmit,
  isSubmitting,
}: EventTypeFormSheetProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onClose={() => onOpenChange(false)}
        className="max-w-xl max-h-[85vh] flex flex-col overflow-hidden p-0"
      >
        <DialogHeader className="px-5 pt-4 pb-3 mb-0 border-b border-slate-100 shrink-0">
          <DialogTitle>
            {editingItem
              ? `Edit Event Type: ${editingItem.name}`
              : "Create New Event Type"}
          </DialogTitle>
          <DialogDescription>
            Configure celebration category details, upload a cover photo,
            set guest limits, and manage planner selection permissions.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="flex-1 min-h-0 max-h-[calc(85vh-7.75rem)]">
          <form
            id="admin-event-type-form"
            onSubmit={onSubmit}
            className="p-4 sm:p-5 space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Name *</Label>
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
                  placeholder="e.g. Mehendi Night"
                  required
                  className="text-xs h-9"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Slug *</Label>
                <Input
                  type="text"
                  value={form.slug}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, slug: e.target.value }))
                  }
                  placeholder="e.g. mehendi-night"
                  required
                  className="text-xs h-9 font-mono"
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label className="text-xs">Cover Photo</Label>
              <CloudinaryImageUpload
                value={form.imageUrl}
                onChange={(url) =>
                  setForm((prev) => ({ ...prev, imageUrl: url }))
                }
              />
              <ImageOptionSelector
                value={form.imageUrl}
                onChange={(url) =>
                  setForm((prev) => ({ ...prev, imageUrl: url }))
                }
                presets={EVENT_TYPE_PRESETS}
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Description</Label>
              <Textarea
                value={form.description}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, description: e.target.value }))
                }
                placeholder="Detailed summary of this celebration category..."
                rows={3}
                className="text-xs min-h-[76px]"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
              <div className="space-y-1">
                <Label className="text-[11px]">Min Guests</Label>
                <Input
                  type="number"
                  min="1"
                  value={form.minGuests}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, minGuests: e.target.value }))
                  }
                  className="text-xs h-8"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-[11px]">Max Guests</Label>
                <Input
                  type="number"
                  min="1"
                  value={form.maxGuests}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, maxGuests: e.target.value }))
                  }
                  placeholder="∞"
                  className="text-xs h-8"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-[11px]">Default Guests</Label>
                <Input
                  type="number"
                  min="1"
                  value={form.defaultGuests}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, defaultGuests: e.target.value }))
                  }
                  placeholder="Optional"
                  className="text-xs h-8"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-[11px]">Display Order</Label>
                <Input
                  type="number"
                  value={form.displayOrder}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, displayOrder: e.target.value }))
                  }
                  className="text-xs h-8"
                />
              </div>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5">
                <div>
                  <p className="text-xs font-semibold text-[#172554]">
                    Allow Service Selection
                  </p>
                  <p className="text-[10px] text-slate-500">
                    Let planners attach catalog services to this event type.
                  </p>
                </div>
                <Switch
                  checked={form.allowServiceSelection}
                  onCheckedChange={(checked) =>
                    setForm((prev) => ({
                      ...prev,
                      allowServiceSelection: checked,
                    }))
                  }
                />
              </div>

              <div className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5">
                <div>
                  <p className="text-xs font-semibold text-[#172554]">
                    Allow Food &amp; Catering Selection
                  </p>
                  <p className="text-[10px] text-slate-500">
                    Let planners add menu items &amp; catering packages.
                  </p>
                </div>
                <Switch
                  checked={form.allowFoodSelection}
                  onCheckedChange={(checked) =>
                    setForm((prev) => ({ ...prev, allowFoodSelection: checked }))
                  }
                />
              </div>

              {editingItem && (
                <div className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5">
                  <div>
                    <p className="text-xs font-semibold text-[#172554]">
                      Active Status
                    </p>
                    <p className="text-[10px] text-slate-500">
                      Visible across storefront &amp; planner forms when enabled.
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
            form="admin-event-type-form"
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white disabled:opacity-50 transition"
          >
            {isSubmitting
              ? "Saving..."
              : editingItem
              ? "Update Event Type"
              : "Create Event Type"}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
