"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import CloudinaryImageUpload from "@/components/shared/CloudinaryImageUpload";
import { EventType } from "@/redux/features/eventType/eventTypeApi";
import { EventPackageFormState } from "./packageUtils";

interface EventPackageCoreFieldsProps {
  pkgForm: EventPackageFormState;
  setPkgForm: React.Dispatch<React.SetStateAction<EventPackageFormState>>;
  eventTypes: EventType[];
}

export default function EventPackageCoreFields({
  pkgForm,
  setPkgForm,
  eventTypes,
}: EventPackageCoreFieldsProps) {
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label className="text-xs">Package Name *</Label>
          <Input
            type="text"
            value={pkgForm.name}
            onChange={(e) =>
              setPkgForm((p) => ({ ...p, name: e.target.value }))
            }
            placeholder="e.g. Royal Grand Wedding Gala"
            required
            className="h-9 text-xs"
          />
        </div>

        <div className="space-y-1">
          <Label className="text-xs">Event Type *</Label>
          <Select
            value={pkgForm.eventTypeId}
            onValueChange={(v) =>
              setPkgForm((p) => ({ ...p, eventTypeId: v }))
            }
          >
            <SelectTrigger className="h-9 text-xs">
              <SelectValue placeholder="Select Event Type..." />
            </SelectTrigger>
            <SelectContent>
              {eventTypes.map((et) => (
                <SelectItem key={et.id} value={et.id}>
                  {et.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label className="text-xs">Subtitle</Label>
          <Input
            type="text"
            value={pkgForm.subtitle}
            onChange={(e) =>
              setPkgForm((p) => ({ ...p, subtitle: e.target.value }))
            }
            placeholder="Complete luxury stage, photo & feast"
            className="h-9 text-xs"
          />
        </div>

        <div className="space-y-1">
          <Label className="text-xs">Highlight Badge</Label>
          <Input
            type="text"
            value={pkgForm.badge}
            onChange={(e) =>
              setPkgForm((p) => ({ ...p, badge: e.target.value }))
            }
            placeholder="Most Popular / Best Value"
            className="h-9 text-xs"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="space-y-1">
          <Label className="text-[11px]">Base Price (৳) *</Label>
          <Input
            type="number"
            min="0"
            value={pkgForm.basePrice}
            onChange={(e) =>
              setPkgForm((p) => ({ ...p, basePrice: e.target.value }))
            }
            required
            className="h-8 text-xs"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-[11px]">Included Guests</Label>
          <Input
            type="number"
            min="0"
            value={pkgForm.includedGuests}
            onChange={(e) =>
              setPkgForm((p) => ({ ...p, includedGuests: e.target.value }))
            }
            className="h-8 text-xs"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-[11px]">Extra Guest (৳)</Label>
          <Input
            type="number"
            min="0"
            value={pkgForm.pricePerPerson}
            onChange={(e) =>
              setPkgForm((p) => ({ ...p, pricePerPerson: e.target.value }))
            }
            className="h-8 text-xs"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-[11px]">Max Guests</Label>
          <Input
            type="number"
            min="1"
            value={pkgForm.maxGuests}
            onChange={(e) =>
              setPkgForm((p) => ({ ...p, maxGuests: e.target.value }))
            }
            placeholder="500"
            className="h-8 text-xs"
          />
        </div>
      </div>

      <div className="space-y-1">
        <Label className="text-xs">Cover Photo</Label>
        <CloudinaryImageUpload
          value={pkgForm.coverImage}
          onChange={(url) =>
            setPkgForm((p) => ({ ...p, coverImage: url }))
          }
        />
      </div>
    </>
  );
}
