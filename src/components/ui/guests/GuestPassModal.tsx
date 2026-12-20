"use client";

import React from "react";
import { QRCodeSVG } from "qrcode.react";
import toast from "react-hot-toast";
import {
  Calendar,
  MapPin,
  Users,
  Crown,
  Printer,
  Copy,
  Utensils,
  Hash,
} from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import type { EventGuest, GuestEventMeta } from "@/redux/features/guest/guestApi";
import { buildGuestInviteUrl, formatGuestGroup } from "./guestUtils";

interface GuestPassModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  event: GuestEventMeta | null;
  guest: EventGuest | null;
}

export default function GuestPassModal({
  open,
  onOpenChange,
  event,
  guest,
}: GuestPassModalProps) {
  if (!event || !guest) return null;

  const qrPayload = `EVENTORA-PASS:${event.id}:${guest.passCode}`;
  const passLink = buildGuestInviteUrl(event.eventNo || event.id, guest.inviteToken);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(passLink);
      toast.success("Personal RSVP & Entry Pass link copied!");
    } catch {
      toast.error("Could not copy link.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-0 rounded-3xl overflow-hidden">
        <div className="eventora-print-area bg-white">
          <div className="bg-gradient-to-br from-[#172554] via-[#1E1B4B] to-[#6D28D9] text-white px-6 py-5 text-center space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[#F5B942] text-[10px] font-extrabold uppercase tracking-wider">
              {guest.isVip && <Crown className="w-3 h-3" />}
              <span>{guest.isVip ? "VIP Entry Pass" : "Event Entry Pass"}</span>
            </div>
            <h3 className="text-lg font-extrabold tracking-tight leading-snug">
              {event.title}
            </h3>
            <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] text-purple-200">
              {event.eventDate && (
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-[#F5B942]" />
                  {new Date(event.eventDate).toLocaleDateString()}
                </span>
              )}
              {event.venue && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-[#F5B942]" />
                  {event.venue}
                </span>
              )}
            </div>
          </div>

          <div className="p-6 flex flex-col items-center text-center space-y-4">
            <div className="p-3.5 rounded-3xl bg-white border-2 border-purple-200 shadow-md">
              <QRCodeSVG
                value={qrPayload}
                size={180}
                level="H"
                fgColor="#172554"
                bgColor="#FFFFFF"
              />
            </div>

            <div className="space-y-0.5">
              <p className="text-lg font-extrabold text-[#172554]">{guest.name}</p>
              <p className="text-xs font-mono font-extrabold text-[#7C3AED] tracking-wider">
                {guest.passCode}
              </p>
            </div>

            <div className="w-full grid grid-cols-3 gap-2 text-[11px]">
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                <Users className="w-3.5 h-3.5 text-[#7C3AED] mx-auto mb-1" />
                <span className="font-extrabold text-[#172554] block">
                  {guest.partySize}
                </span>
                <span className="text-slate-500">Guests</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                <Hash className="w-3.5 h-3.5 text-[#7C3AED] mx-auto mb-1" />
                <span className="font-extrabold text-[#172554] block truncate">
                  {guest.tableNumber || "Open"}
                </span>
                <span className="text-slate-500">Table</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                <Utensils className="w-3.5 h-3.5 text-amber-600 mx-auto mb-1" />
                <span className="font-extrabold text-[#172554] block truncate">
                  {guest.mealPreference || "Standard"}
                </span>
                <span className="text-slate-500">Meal</span>
              </div>
            </div>

            <span className="text-[11px] font-semibold text-slate-500">
              Group: {formatGuestGroup(guest.group)} · Show this QR at the venue gate
            </span>
          </div>
        </div>

        <div className="no-print px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={handleCopyLink}
            className="flex-1 min-h-[40px] px-3 rounded-xl border border-purple-200 bg-purple-50 hover:bg-purple-100 text-[#7C3AED] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Copy Link</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="flex-1 min-h-[40px] px-3 rounded-xl bg-[#172554] hover:bg-[#7C3AED] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Pass</span>
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
