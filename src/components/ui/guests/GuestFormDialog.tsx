"use client";

import React, { useState } from "react";
import toast from "react-hot-toast";
import { Loader2, Crown } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  useCreateEventGuestMutation,
  useUpdateEventGuestMutation,
  type EventGuest,
  type GuestGroup,
  type GuestRsvpStatus,
} from "@/redux/features/guest/guestApi";
import {
  GUEST_GROUP_OPTIONS,
  GUEST_STATUS_OPTIONS,
  MEAL_PRESETS,
} from "./guestUtils";

interface GuestFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  eventId: string;
  editingGuest?: EventGuest | null;
}

function GuestFormBody({
  eventId,
  editingGuest,
  onClose,
}: {
  eventId: string;
  editingGuest?: EventGuest | null;
  onClose: () => void;
}) {
  const [createGuest, { isLoading: creating }] = useCreateEventGuestMutation();
  const [updateGuest, { isLoading: updating }] = useUpdateEventGuestMutation();
  const isBusy = creating || updating;

  const [name, setName] = useState(editingGuest?.name || "");
  const [phone, setPhone] = useState(editingGuest?.phone || "");
  const [email, setEmail] = useState(editingGuest?.email || "");
  const [group, setGroup] = useState<GuestGroup>(editingGuest?.group || "FRIENDS");
  const [isVip, setIsVip] = useState(Boolean(editingGuest?.isVip));
  const [partySize, setPartySize] = useState(
    Math.max(1, Number(editingGuest?.partySize || 1))
  );
  const [rsvpStatus, setRsvpStatus] = useState<GuestRsvpStatus>(
    editingGuest?.rsvpStatus || "INVITED"
  );
  const [mealPreference, setMealPreference] = useState(
    editingGuest?.mealPreference || "Standard"
  );
  const [tableNumber, setTableNumber] = useState(editingGuest?.tableNumber || "");
  const [notes, setNotes] = useState(editingGuest?.notes || "");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Guest name is required.");
      return;
    }

    const body = {
      name: name.trim(),
      phone: phone.trim() || null,
      email: email.trim() || null,
      group,
      isVip: isVip || group === "VIP",
      partySize: Math.max(1, Math.min(50, Number(partySize || 1))),
      rsvpStatus,
      mealPreference: mealPreference.trim() || null,
      tableNumber: tableNumber.trim() || null,
      notes: notes.trim() || null,
    };

    try {
      if (editingGuest) {
        await updateGuest({ guestId: editingGuest.id, eventId, body }).unwrap();
        toast.success("Guest updated!");
      } else {
        await createGuest({ eventId, body }).unwrap();
        toast.success("Guest added with unique RSVP link & QR pass!");
      }
      onClose();
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        "Could not save guest.";
      toast.error(msg);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="sm:col-span-2 space-y-1">
          <label className="text-xs font-bold text-[#172554]">Full Name *</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Tanvir Ahmed & Family"
            className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] focus:outline-none text-sm"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-[#172554]">Phone / WhatsApp</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="01711-000000"
            className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] focus:outline-none text-sm"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-[#172554]">Email (Optional)</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="guest@example.com"
            className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] focus:outline-none text-sm"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-[#172554]">Side / Group</label>
          <select
            value={group}
            onChange={(e) => {
              const next = e.target.value as GuestGroup;
              setGroup(next);
              if (next === "VIP") setIsVip(true);
            }}
            className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] focus:outline-none text-sm"
          >
            {GUEST_GROUP_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-[#172554]">Party Size (incl. +1)</label>
          <input
            type="number"
            min={1}
            max={50}
            value={partySize}
            onChange={(e) => setPartySize(Number(e.target.value))}
            className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] focus:outline-none text-sm"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-[#172554]">RSVP Status</label>
          <select
            value={rsvpStatus}
            onChange={(e) => setRsvpStatus(e.target.value as GuestRsvpStatus)}
            className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] focus:outline-none text-sm"
          >
            {GUEST_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-[#172554]">Meal Preference</label>
          <input
            type="text"
            list="eventora-meal-presets"
            value={mealPreference}
            onChange={(e) => setMealPreference(e.target.value)}
            placeholder="Standard"
            className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] focus:outline-none text-sm"
          />
          <datalist id="eventora-meal-presets">
            {MEAL_PRESETS.map((m) => (
              <option key={m} value={m} />
            ))}
          </datalist>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-[#172554]">Table No. / Seating</label>
          <input
            type="text"
            value={tableNumber}
            onChange={(e) => setTableNumber(e.target.value)}
            placeholder="e.g. Table 4 / VIP-1"
            className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] focus:outline-none text-sm"
          />
        </div>

        <div className="flex items-end pb-1">
          <label className="w-full h-11 px-3.5 rounded-xl border border-amber-200 bg-amber-50/70 flex items-center gap-2 cursor-pointer text-xs font-bold text-amber-900">
            <input
              type="checkbox"
              checked={isVip || group === "VIP"}
              onChange={(e) => setIsVip(e.target.checked)}
              className="accent-amber-600 w-4 h-4"
            />
            <Crown className="w-3.5 h-3.5 text-[#F5B942]" />
            <span>Mark as VIP Guest</span>
          </label>
        </div>

        <div className="sm:col-span-2 space-y-1">
          <label className="text-xs font-bold text-[#172554]">Notes (Optional)</label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Allergy, wheelchair seat, arrival time..."
            className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] focus:outline-none text-xs"
          />
        </div>
      </div>

      <DialogFooter className="gap-2">
        <button
          type="button"
          onClick={onClose}
          className="min-h-[42px] px-4 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isBusy}
          className="min-h-[42px] px-5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          {isBusy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          <span>{editingGuest ? "Save Changes" : "Add Guest"}</span>
        </button>
      </DialogFooter>
    </form>
  );
}

export default function GuestFormDialog({
  open,
  onOpenChange,
  eventId,
  editingGuest,
}: GuestFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg rounded-3xl">
        <DialogHeader>
          <DialogTitle className="text-lg font-extrabold text-[#172554]">
            {editingGuest ? "Edit Guest Details" : "Add Guest to Event"}
          </DialogTitle>
          <DialogDescription>
            Every guest automatically gets a personal RSVP invite link and unique Gate Check-In QR pass.
          </DialogDescription>
        </DialogHeader>

        {open && (
          <GuestFormBody
            key={editingGuest?.id || "new"}
            eventId={eventId}
            editingGuest={editingGuest}
            onClose={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
