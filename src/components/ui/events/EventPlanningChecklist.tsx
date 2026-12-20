"use client";

import React, { useState } from "react";
import { CheckCircle2, Circle, Lock, ShieldCheck, Clock, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { useUpdateGalleryPinMutation } from "@/redux/features/event/eventApi";
import { useUpdateEventGuestSettingsMutation } from "@/redux/features/guest/guestApi";

interface EventPlanningChecklistProps {
  event: any;
  onUpdated?: () => void;
}

export default function EventPlanningChecklist({
  event,
  onUpdated,
}: EventPlanningChecklistProps) {
  const [updatePin, { isLoading: savingPin }] = useUpdateGalleryPinMutation();
  const [updateGuestSettings, { isLoading: savingSettings }] =
    useUpdateEventGuestSettingsMutation();
  const [pinInput, setPinInput] = useState(event?.galleryPin || "");

  if (!event) return null;

  const hasVenue = Boolean(event.venue && event.eventDate);
  const hasServices =
    (event.serviceSelections?.length || 0) > 0 || event.bookingMode === "PACKAGE";
  const hasCatering =
    (event.foodSelections?.length || 0) > 0 || event.bookingMode === "PACKAGE";
  const paid = Number(event.budget?.paid || 0);
  const total = Number(event.budget?.grandTotal || 0);
  const isAdvancePaid = total > 0 ? paid >= Math.round(total * 0.3) - 1 : event.status === "CONFIRMED";
  const hasPhotos = (event.photos?.length || event._count?.photos || 0) > 0;

  const checklist = [
    { label: "Venue & Date Set", done: hasVenue },
    { label: "Services / Decor", done: hasServices },
    { label: "Food & Catering", done: hasCatering },
    { label: "30% Advance Paid", done: isAdvancePaid },
    { label: "AI Gallery Ready", done: hasPhotos },
  ];

  const completedCount = checklist.filter((c) => c.done).length;

  const handleSavePin = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = pinInput.trim();
    if (clean && !/^\d{4,6}$/.test(clean)) {
      toast.error("Gallery PIN must be 4 to 6 digits.");
      return;
    }
    try {
      await updatePin({ eventId: event.id, pin: clean || null }).unwrap();
      toast.success(clean ? "Gallery privacy PIN saved!" : "Gallery PIN removed (public access).");
      onUpdated?.();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to update Gallery PIN.");
    }
  };

  // Show 48h hold countdown if unpaid BOOKING_IN_PROGRESS
  const showHoldWarning = event.status === "BOOKING_IN_PROGRESS" && paid === 0;
  const createdMs = event.createdAt ? new Date(event.createdAt).getTime() : Date.now();
  const expiryMs = event.holdExpiresAt
    ? new Date(event.holdExpiresAt).getTime()
    : createdMs + 48 * 60 * 60 * 1000;
  const hoursLeft = Math.max(0, Math.round((expiryMs - Date.now()) / (60 * 60 * 1000)));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left: Event Planning Checklist (7 cols) */}
      <div className="lg:col-span-7 p-5 rounded-2xl bg-white border border-slate-200/85 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-[#172554]">
              Event Planning Checklist
            </h3>
            <p className="text-[11px] text-slate-500">
              {completedCount} of {checklist.length} milestones completed
            </p>
          </div>
          {showHoldWarning && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold">
              <Clock className="w-3 h-3" />
              <span>Date held for ~{hoursLeft}h</span>
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {checklist.map((item) => (
            <div
              key={item.label}
              className={`p-2.5 rounded-xl border text-center flex flex-col items-center gap-1.5 ${
                item.done
                  ? "bg-emerald-50/70 border-emerald-200 text-emerald-800"
                  : "bg-slate-50 border-slate-200/70 text-slate-500"
              }`}
            >
              {item.done ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              ) : (
                <Circle className="w-4 h-4 text-slate-300" />
              )}
              <span className="text-[11px] font-bold leading-tight">{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right: Gallery Privacy PIN Control (5 cols) */}
      <div className="lg:col-span-5 p-5 rounded-2xl bg-white border border-slate-200/85 shadow-xs space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Lock className="w-4 h-4 text-[#7C3AED]" />
            <h3 className="text-sm font-extrabold text-[#172554]">
              AI Gallery Privacy PIN
            </h3>
          </div>
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
              event.galleryPin
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            {event.galleryPin ? "PIN Protected" : "Open via QR"}
          </span>
        </div>

        <p className="text-[11px] text-slate-500 leading-relaxed">
          Set an optional 4–6 digit PIN so only guests with your PIN can scan selfies in this event gallery.
        </p>

        <form onSubmit={handleSavePin} className="flex items-center gap-2">
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ""))}
            placeholder="e.g. 2026 (empty = no PIN)"
            className="flex-1 h-9 rounded-xl border border-slate-200 px-3 text-xs font-mono text-[#172554] focus:outline-none focus:border-[#7C3AED]"
          />
          <button
            type="submit"
            disabled={savingPin}
            className="inline-flex items-center gap-1 px-3.5 h-9 rounded-xl bg-[#172554] hover:bg-[#7C3AED] text-white text-xs font-bold transition cursor-pointer disabled:opacity-60"
          >
            {savingPin ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ShieldCheck className="w-3.5 h-3.5" />}
            <span>Save</span>
          </button>
        </form>

        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] font-semibold text-slate-600">
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              disabled={savingSettings}
              checked={event.rsvpEnabled !== false}
              onChange={async (e) => {
                try {
                  await updateGuestSettings({
                    eventId: event.id,
                    rsvpEnabled: e.target.checked,
                  }).unwrap();
                  toast.success(
                    e.target.checked ? "Public RSVP opened!" : "Public RSVP closed."
                  );
                  onUpdated?.();
                } catch {
                  toast.error("Could not update RSVP setting.");
                }
              }}
              className="accent-[#7C3AED] w-3.5 h-3.5"
            />
            <span>Public RSVP Open</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              disabled={savingSettings}
              checked={Boolean(event.isGalleryPublic)}
              onChange={async (e) => {
                try {
                  await updateGuestSettings({
                    eventId: event.id,
                    isGalleryPublic: e.target.checked,
                  }).unwrap();
                  toast.success(
                    e.target.checked
                      ? "Event listed in public showcase directory."
                      : "Event hidden from public directory (private)."
                  );
                  onUpdated?.();
                } catch {
                  toast.error("Could not update directory privacy.");
                }
              }}
              className="accent-[#7C3AED] w-3.5 h-3.5"
            />
            <span>List in Public Gallery Directory</span>
          </label>
        </div>
      </div>
    </div>
  );
}
