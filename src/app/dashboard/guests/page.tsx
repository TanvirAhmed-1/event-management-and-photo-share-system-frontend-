"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Users, QrCode, Calendar, ExternalLink } from "lucide-react";
import { useGetAllEventsQuery } from "@/redux/features/event/eventApi";
import EventGuestManager from "@/components/ui/guests/EventGuestManager";
import EventGateCheckIn from "@/components/ui/guests/EventGateCheckIn";

export default function DashboardGuestsPage() {
  const { data: eventsRes, isLoading, refetch } = useGetAllEventsQuery(undefined);
  const events: Array<{
    id: string;
    title: string;
    eventNo?: string | null;
    eventDate?: string | null;
    status?: string;
  }> = eventsRes?.data || [];

  const [selectedEventId, setSelectedEventId] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"guests" | "checkin">("guests");

  const activeEventId = selectedEventId || events[0]?.id || "";
  const activeEvent = events.find((e) => e.id === activeEventId);

  return (
    <div className="max-w-[1200px] mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200/80">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 text-[#7C3AED] text-[11px] font-bold border border-purple-200 mb-2">
            <Users className="w-3.5 h-3.5" />
            <span>Guest Operations</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172554] tracking-tight">
            Guests, RSVP &amp; Gate Check-In
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Manage invite lists, WhatsApp RSVPs, meal counts, catering headcount sync, and event-day QR passes.
          </p>
        </div>

        {activeEvent && (
          <Link
            href={`/dashboard/events/${activeEvent.id}`}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white hover:bg-purple-50 border border-slate-200 text-[#172554] text-xs font-bold shadow-xs transition shrink-0"
          >
            <span>Open Event Gallery</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#7C3AED]" />
          </Link>
        )}
      </div>

      {isLoading ? (
        <div className="py-12 text-center text-xs text-slate-400">
          Loading your events...
        </div>
      ) : events.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center space-y-3">
          <Calendar className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-[#172554]">No Events Yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Create an event first to start adding guests, sending RSVP invites, and generating QR entry passes.
          </p>
          <Link
            href="/dashboard/events"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#7C3AED] text-white text-xs font-bold hover:bg-[#6D28D9] transition"
          >
            Go to My Events
          </Link>
        </div>
      ) : (
        <>
          {/* Event Selector + Mode Switcher */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-slate-200/85 shadow-xs">
            <div className="flex-1 min-w-0">
              <label className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1">
                Select Event
              </label>
              <select
                value={activeEventId}
                onChange={(e) => setSelectedEventId(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] focus:outline-none text-sm font-bold text-[#172554]"
              >
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.title}
                    {ev.eventDate ? ` — ${new Date(ev.eventDate).toLocaleDateString()}` : ""}
                    {ev.eventNo ? ` (${ev.eventNo})` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div className="inline-flex p-1 rounded-2xl bg-slate-100 self-start md:self-end shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab("guests")}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                  activeTab === "guests"
                    ? "bg-white text-[#7C3AED] shadow-xs"
                    : "text-slate-600 hover:text-[#172554]"
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Guest List &amp; RSVP</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("checkin")}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                  activeTab === "checkin"
                    ? "bg-white text-emerald-700 shadow-xs"
                    : "text-slate-600 hover:text-[#172554]"
                }`}
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>Gate Check-In</span>
              </button>
            </div>
          </div>

          {activeTab === "guests" ? (
            <EventGuestManager eventId={activeEventId} onEventUpdated={refetch} />
          ) : (
            <EventGateCheckIn eventId={activeEventId} />
          )}
        </>
      )}
    </div>
  );
}
