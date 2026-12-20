"use client";

import React, { useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  QrCode,
  Search,
  CheckCircle2,
  RotateCcw,
  Crown,
  Users,
  Hash,
} from "lucide-react";
import {
  useGetEventGuestsQuery,
  useCheckInGuestMutation,
  type EventGuest,
} from "@/redux/features/guest/guestApi";
import { formatGuestGroup, getRsvpBadgeClass } from "./guestUtils";

interface EventGateCheckInProps {
  eventId: string;
}

export default function EventGateCheckIn({ eventId }: EventGateCheckInProps) {
  const [scanInput, setScanInput] = useState("");
  const [filterMode, setFilterMode] = useState<"WAITING" | "CHECKED_IN" | "VIP" | "ALL">("WAITING");
  const { data: res, isLoading } = useGetEventGuestsQuery({ eventId });
  const [checkInGuest, { isLoading: checkingIn }] = useCheckInGuestMutation();

  const summary = res?.data?.summary;
  const allGuests = useMemo(() => res?.data?.guests || [], [res]);

  const expectedCount =
    (summary?.confirmedHeadcount || 0) || (summary?.totalInvitedHeadcount || 0);
  const checkedInCount = summary?.checkedInHeadcount || 0;
  const progressPct =
    expectedCount > 0 ? Math.min(100, Math.round((checkedInCount / expectedCount) * 100)) : 0;

  const filtered = useMemo(() => {
    const q = scanInput.trim().toLowerCase();
    return allGuests.filter((g) => {
      if (filterMode === "WAITING" && g.checkedInAt) return false;
      if (filterMode === "CHECKED_IN" && !g.checkedInAt) return false;
      if (filterMode === "VIP" && !g.isVip) return false;
      if (!q) return true;
      return `${g.name} ${g.phone || ""} ${g.passCode} ${g.tableNumber || ""}`
        .toLowerCase()
        .includes(q);
    });
  }, [allGuests, filterMode, scanInput]);

  const handleScanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = scanInput.trim();
    if (!raw) return;

    const looksLikePass =
      raw.toUpperCase().startsWith("EV-") ||
      raw.toUpperCase().startsWith("EVENTORA-PASS:");

    if (looksLikePass) {
      try {
        const r = await checkInGuest({ eventId, passCode: raw }).unwrap();
        toast.success(r.message);
        setScanInput("");
      } catch (err: unknown) {
        toast.error(
          (err as { data?: { message?: string } })?.data?.message || "Pass code not found."
        );
      }
      return;
    }

    if (filtered.length === 1 && !filtered[0].checkedInAt) {
      await handleToggleCheckIn(filtered[0]);
      setScanInput("");
    }
  };

  const handleToggleCheckIn = async (guest: EventGuest) => {
    try {
      const undo = Boolean(guest.checkedInAt);
      const r = await checkInGuest({
        eventId,
        guestId: guest.id,
        checkedInCount: guest.partySize,
        undo,
      }).unwrap();
      toast.success(r.message);
    } catch {
      toast.error("Could not update check-in status.");
    }
  };

  return (
    <div className="space-y-5">
      {/* Live Attendance Progress Card */}
      <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-[#172554] via-[#1E1B4B] to-[#4C1D95] text-white space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#F5B942]">
              Event-Day Gate Check-In
            </span>
            <h3 className="text-xl sm:text-2xl font-extrabold tabular-nums mt-0.5">
              {checkedInCount} / {expectedCount} Guests Arrived
            </h3>
          </div>
          <span className="px-3.5 py-1.5 rounded-full bg-white/15 border border-white/20 text-sm font-extrabold tabular-nums">
            {progressPct}%
          </span>
        </div>

        <div className="w-full h-2.5 rounded-full bg-white/15 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#F5B942] to-emerald-400 transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Fast QR / Pass Code Input */}
        <form onSubmit={handleScanSubmit} className="flex flex-col sm:flex-row gap-2.5 pt-1">
          <div className="relative flex-1">
            <QrCode className="w-4 h-4 text-[#7C3AED] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={scanInput}
              onChange={(e) => setScanInput(e.target.value)}
              placeholder="Scan QR payload, type EV-XXXXXX pass code, or search name/phone..."
              className="w-full h-12 pl-10 pr-4 rounded-2xl bg-white text-[#172554] placeholder:text-slate-400 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#F5B942]"
            />
          </div>
          <button
            type="submit"
            disabled={checkingIn || !scanInput.trim()}
            className="min-h-[48px] px-6 rounded-2xl bg-[#F5B942] hover:bg-[#eab308] text-[#172554] text-sm font-extrabold whitespace-nowrap cursor-pointer disabled:opacity-50"
          >
            Check In Pass
          </button>
        </form>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: "WAITING" as const, label: "Waiting" },
          { id: "CHECKED_IN" as const, label: "Checked In" },
          { id: "VIP" as const, label: "VIP Only" },
          { id: "ALL" as const, label: "All Guests" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterMode(tab.id)}
            className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
              filterMode === tab.id
                ? "bg-[#172554] text-white"
                : "bg-white border border-slate-200 text-slate-600 hover:border-purple-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Guest Check-In Cards */}
      {isLoading ? (
        <div className="py-10 text-center text-xs text-slate-400">Loading gate list...</div>
      ) : filtered.length === 0 ? (
        <div className="p-10 text-center bg-white rounded-2xl border border-slate-200/85 space-y-1.5">
          <Search className="w-7 h-7 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-[#172554]">No matching guests</p>
          <p className="text-xs text-slate-500">Try another filter or clear the search box.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map((g) => {
            const isIn = Boolean(g.checkedInAt);
            return (
              <div
                key={g.id}
                className={`p-4 rounded-2xl border flex items-center justify-between gap-3 transition ${
                  isIn
                    ? "bg-emerald-50/60 border-emerald-200"
                    : "bg-white border-slate-200/85 hover:border-purple-200"
                }`}
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {g.isVip && <Crown className="w-3.5 h-3.5 text-[#F5B942] shrink-0" />}
                    <p className="text-sm font-extrabold text-[#172554] truncate">{g.name}</p>
                    <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${getRsvpBadgeClass(g.rsvpStatus)}`}>
                      {g.rsvpStatus}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 font-semibold">
                    <span className="inline-flex items-center gap-1 font-mono text-[#7C3AED]">
                      {g.passCode}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3 h-3" /> {g.partySize}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Hash className="w-3 h-3" /> {g.tableNumber || "Open"}
                    </span>
                    <span>{formatGuestGroup(g.group)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={checkingIn}
                  onClick={() => handleToggleCheckIn(g)}
                  className={`min-h-[42px] px-4 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition ${
                    isIn
                      ? "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                      : "bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs"
                  }`}
                >
                  {isIn ? (
                    <>
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Undo</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Check In</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
