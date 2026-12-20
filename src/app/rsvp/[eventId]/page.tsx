"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import toast from "react-hot-toast";
import {
  Calendar,
  MapPin,
  CheckCircle2,
  HelpCircle,
  XCircle,
  Users,
  Crown,
  Printer,
  Camera,
  Loader2,
  Minus,
  Plus,
  Utensils,
  Hash,
} from "lucide-react";
import {
  useGetPublicEventGuestInfoQuery,
  useSubmitPublicRsvpMutation,
  type EventGuest,
  type GuestEventMeta,
} from "@/redux/features/guest/guestApi";
import { MEAL_PRESETS } from "@/components/ui/guests/guestUtils";

function RsvpFormSection({
  event,
  initialGuest,
  inviteToken,
  onSaved,
}: {
  event: GuestEventMeta;
  initialGuest: EventGuest | null;
  inviteToken: string | null;
  onSaved: (guest: EventGuest) => void;
}) {
  const [submitRsvp, { isLoading: submitting }] = useSubmitPublicRsvpMutation();
  const [name, setName] = useState(initialGuest?.name || "");
  const [phone, setPhone] = useState(initialGuest?.phone || "");
  const [email, setEmail] = useState(initialGuest?.email || "");
  const [rsvpStatus, setRsvpStatus] = useState<"CONFIRMED" | "MAYBE" | "DECLINED">(
    initialGuest && initialGuest.rsvpStatus !== "INVITED"
      ? initialGuest.rsvpStatus
      : "CONFIRMED"
  );
  const [partySize, setPartySize] = useState(
    Math.max(1, Number(initialGuest?.partySize || 1))
  );
  const [mealPreference, setMealPreference] = useState(
    initialGuest?.mealPreference || "Standard"
  );
  const [notes, setNotes] = useState(initialGuest?.notes || "");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || phone.trim().length < 5) {
      toast.error("Please enter your full name and valid phone number.");
      return;
    }

    try {
      const result = await submitRsvp({
        eventId: event.id,
        body: {
          inviteToken: inviteToken || initialGuest?.inviteToken || null,
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim() || null,
          rsvpStatus,
          partySize,
          mealPreference: mealPreference.trim() || null,
          notes: notes.trim() || null,
        },
      }).unwrap();
      if (result.data.guest) {
        onSaved(result.data.guest);
      }
      toast.success(result.message);
    } catch (err: unknown) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message ||
          "Could not submit RSVP."
      );
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-3 gap-2">
        {[
          { id: "CONFIRMED" as const, label: "Going", icon: CheckCircle2, active: "border-emerald-500 bg-emerald-50 text-emerald-800" },
          { id: "MAYBE" as const, label: "Maybe", icon: HelpCircle, active: "border-amber-500 bg-amber-50 text-amber-800" },
          { id: "DECLINED" as const, label: "Can't Go", icon: XCircle, active: "border-rose-500 bg-rose-50 text-rose-800" },
        ].map((opt) => {
          const Icon = opt.icon;
          const selected = rsvpStatus === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setRsvpStatus(opt.id)}
              className={`min-h-[54px] rounded-2xl border-2 flex flex-col items-center justify-center gap-1 text-xs font-extrabold cursor-pointer transition ${
                selected ? opt.active : "border-slate-200 bg-white text-slate-500 hover:border-purple-200"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>

      <div className="space-y-1">
        <label className="text-xs font-bold text-[#172554]">Your Full Name *</label>
        <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Nusrat Jahan" className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] focus:outline-none text-sm" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="text-xs font-bold text-[#172554]">Phone / WhatsApp *</label>
          <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01711-000000" className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] focus:outline-none text-sm" />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold text-[#172554]">Email (Optional)</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] focus:outline-none text-sm" />
        </div>
      </div>

      {rsvpStatus !== "DECLINED" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-bold text-[#172554]">Total Guests (incl. You)</label>
            <div className="flex items-center justify-between h-11 px-2 rounded-xl border border-slate-200 bg-slate-50">
              <button type="button" onClick={() => setPartySize((p) => Math.max(1, p - 1))} className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center cursor-pointer">
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="text-sm font-extrabold text-[#172554] tabular-nums">{partySize}</span>
              <button type="button" onClick={() => setPartySize((p) => Math.min(50, p + 1))} className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center cursor-pointer">
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-[#172554]">Meal Preference</label>
            <select value={mealPreference} onChange={(e) => setMealPreference(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50 text-sm">
              {MEAL_PRESETS.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      <div className="space-y-1">
        <label className="text-xs font-bold text-[#172554]">Note for Host (Optional)</label>
        <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Best wishes, dietary notes, or arrival time..." className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] focus:outline-none text-xs" />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full min-h-[48px] rounded-2xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-md shadow-[#7C3AED]/20 cursor-pointer disabled:opacity-50"
      >
        {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
        <span>{rsvpStatus === "CONFIRMED" ? "Confirm RSVP & Get QR Pass" : "Submit RSVP"}</span>
      </button>
    </form>
  );
}

function PublicRsvpContent() {
  const { eventId } = useParams() as { eventId: string };
  const searchParams = useSearchParams();
  const inviteToken = searchParams.get("t");
  const passCodeParam = searchParams.get("pass");

  const { data: res, isLoading, isError } = useGetPublicEventGuestInfoQuery({
    eventId,
    token: inviteToken,
    passCode: passCodeParam,
  });

  const event = res?.data?.event || null;
  const serverGuest = res?.data?.guest || null;
  const [savedGuest, setSavedGuest] = useState<EventGuest | null>(null);
  const [editMode, setEditMode] = useState<boolean | null>(null);

  const activeGuest = savedGuest || serverGuest;
  const hasResponded = Boolean(activeGuest && activeGuest.rsvpStatus !== "INVITED");
  const showPass =
    editMode === false ||
    (editMode === null &&
      hasResponded &&
      (Boolean(passCodeParam) || activeGuest?.rsvpStatus === "CONFIRMED"));

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center text-xs text-slate-400">
        Loading invitation...
      </div>
    );
  }

  if (isError || !event) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6 bg-[#F8FAFC]">
        <div className="max-w-md w-full bg-white p-8 rounded-3xl border border-slate-200 text-center space-y-3">
          <XCircle className="w-10 h-10 text-rose-500 mx-auto" />
          <h1 className="text-xl font-extrabold text-[#172554]">Invitation Not Found</h1>
          <p className="text-xs text-slate-500">
            This event link may be invalid, cancelled, or no longer accepting guest access.
          </p>
          <Link href="/" className="inline-flex px-5 py-2.5 rounded-full bg-[#7C3AED] text-white text-xs font-bold">
            Return Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full py-8 sm:py-14 bg-[#F8FAFC] min-h-[85vh]">
      <div className="mx-auto max-w-xl px-4 space-y-6">
        <div className="rounded-3xl overflow-hidden bg-white border border-slate-200/85 shadow-lg">
          <div className="relative bg-gradient-to-br from-[#172554] via-[#1E1B4B] to-[#6D28D9] text-white p-6 sm:p-8 text-center space-y-2.5">
            {event.coverImage && (
              <div
                className="absolute inset-0 bg-cover bg-center opacity-20"
                style={{ backgroundImage: `url(${event.coverImage})` }}
              />
            )}
            <div className="relative z-10 space-y-2">
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[#F5B942] text-[10px] font-extrabold uppercase tracking-wider">
                {event.eventTypeName || "Special Invitation"}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {event.title}
              </h1>
              <p className="text-xs text-purple-200">
                Hosted by <strong className="text-white">{event.hostName || "Event Host"}</strong>
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4 pt-2 text-xs text-purple-100">
                {event.eventDate && (
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#F5B942]" />
                    {new Date(event.eventDate).toLocaleDateString("en-US", {
                      weekday: "short",
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                    {event.eventTime ? ` · ${event.eventTime}` : ""}
                  </span>
                )}
                {event.venue && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#F5B942]" />
                    {event.venue}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-7">
            {!event.rsvpEnabled && !activeGuest ? (
              <div className="text-center py-6 space-y-2">
                <p className="text-sm font-bold text-[#172554]">RSVP is Closed</p>
                <p className="text-xs text-slate-500">
                  The host has closed new RSVP responses for this event.
                </p>
              </div>
            ) : showPass && activeGuest ? (
              <div className="eventora-print-area flex flex-col items-center text-center space-y-5">
                {activeGuest.rsvpStatus === "CONFIRMED" ? (
                  <>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-extrabold">
                      {activeGuest.isVip ? <Crown className="w-3.5 h-3.5 text-[#F5B942]" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                      <span>You&apos;re Going! Official QR Entry Pass</span>
                    </span>
                    <div className="p-4 rounded-3xl bg-white border-2 border-purple-200 shadow-md">
                      <QRCodeSVG
                        value={`EVENTORA-PASS:${event.id}:${activeGuest.passCode}`}
                        size={190}
                        level="H"
                        fgColor="#172554"
                        bgColor="#FFFFFF"
                      />
                    </div>
                    <div>
                      <p className="text-lg font-extrabold text-[#172554]">{activeGuest.name}</p>
                      <p className="text-sm font-mono font-extrabold text-[#7C3AED] tracking-wider">
                        {activeGuest.passCode}
                      </p>
                    </div>
                    <div className="w-full grid grid-cols-3 gap-2 text-xs">
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                        <Users className="w-4 h-4 text-[#7C3AED] mx-auto mb-1" />
                        <span className="font-extrabold text-[#172554] block">{activeGuest.partySize}</span>
                        <span className="text-[10px] text-slate-500">Guests</span>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                        <Hash className="w-4 h-4 text-[#7C3AED] mx-auto mb-1" />
                        <span className="font-extrabold text-[#172554] block truncate">{activeGuest.tableNumber || "Open"}</span>
                        <span className="text-[10px] text-slate-500">Table</span>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                        <Utensils className="w-4 h-4 text-amber-600 mx-auto mb-1" />
                        <span className="font-extrabold text-[#172554] block truncate">{activeGuest.mealPreference || "Standard"}</span>
                        <span className="text-[10px] text-slate-500">Meal</span>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="py-4 space-y-2">
                    {activeGuest.rsvpStatus === "MAYBE" ? (
                      <HelpCircle className="w-10 h-10 text-amber-500 mx-auto" />
                    ) : (
                      <XCircle className="w-10 h-10 text-slate-400 mx-auto" />
                    )}
                    <h2 className="text-lg font-extrabold text-[#172554]">
                      {activeGuest.rsvpStatus === "MAYBE" ? "Response Saved: Maybe" : "Thanks for Letting Us Know"}
                    </h2>
                    <p className="text-xs text-slate-500">
                      You can update your RSVP anytime before the event.
                    </p>
                  </div>
                )}

                <div className="no-print w-full flex flex-wrap gap-2.5 pt-2">
                  {activeGuest.rsvpStatus === "CONFIRMED" && (
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="flex-1 min-h-[44px] px-4 rounded-xl bg-[#172554] hover:bg-[#7C3AED] text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition"
                    >
                      <Printer className="w-4 h-4" /> Save / Print Pass
                    </button>
                  )}
                  <Link
                    href={`/guest/${event.eventNo || event.id}`}
                    className="flex-1 min-h-[44px] px-4 rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-200 text-[#7C3AED] text-xs font-extrabold inline-flex items-center justify-center gap-1.5"
                  >
                    <Camera className="w-4 h-4" /> AI Photo Finder
                  </Link>
                </div>

                {event.rsvpEnabled && (
                  <button
                    type="button"
                    onClick={() => setEditMode(true)}
                    className="no-print text-xs font-bold text-slate-500 hover:text-[#7C3AED] underline cursor-pointer"
                  >
                    Update RSVP Response
                  </button>
                )}
              </div>
            ) : (
              <RsvpFormSection
                key={activeGuest?.id || "new-rsvp"}
                event={event}
                initialGuest={activeGuest}
                inviteToken={inviteToken}
                onSaved={(guest) => {
                  setSavedGuest(guest);
                  setEditMode(false);
                }}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PublicRsvpPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[70vh] flex items-center justify-center text-xs text-slate-400">
          Loading RSVP...
        </div>
      }
    >
      <PublicRsvpContent />
    </Suspense>
  );
}
