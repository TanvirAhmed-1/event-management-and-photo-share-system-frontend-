"use client";

import React from "react";
import {
  MapPin,
  Plus,
  X,
  CalendarCheck,
  AlertTriangle,
  ShieldCheck,
  Sparkles,
  Save,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

interface CapacitySettingsTabProps {
  maxEventsPerDay: number;
  setMaxEventsPerDay: (val: number) => void;
  allowSameDateRequests: boolean;
  setAllowSameDateRequests: (val: boolean) => void;
  warnAdminOnSameDate: boolean;
  setWarnAdminOnSameDate: (val: boolean) => void;
  serviceCities: string[];
  newCity: string;
  setNewCity: (val: string) => void;
  onAddCity: () => void;
  onRemoveCity: (city: string) => void;
  isSaving: boolean;
  onSave: (e: React.FormEvent) => void;
}

export default function CapacitySettingsTab({
  maxEventsPerDay,
  setMaxEventsPerDay,
  allowSameDateRequests,
  setAllowSameDateRequests,
  warnAdminOnSameDate,
  setWarnAdminOnSameDate,
  serviceCities,
  newCity,
  setNewCity,
  onAddCity,
  onRemoveCity,
  isSaving,
  onSave,
}: CapacitySettingsTabProps) {
  return (
    <form onSubmit={onSave} className="space-y-6">
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-5">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-2xl bg-purple-50 border border-purple-200 text-[#7C3AED] flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5" />
          </div>
          <div className="flex-1 space-y-4">
            <div>
              <h2 className="text-base font-extrabold text-[#172554]">
                Dynamic Service Cities (Homepage &amp; Events Filter)
              </h2>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Add or remove cities dynamically. These cities appear in the Hero search dropdown and Events Explorer filter.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {serviceCities.map((city) => (
                <span
                  key={city}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-purple-50 border border-purple-200 text-[#172554] text-xs font-bold"
                >
                  <MapPin className="w-3 h-3 text-[#7C3AED]" />
                  <span>{city}</span>
                  <button
                    type="button"
                    onClick={() => onRemoveCity(city)}
                    className="ml-0.5 text-slate-400 hover:text-rose-600 transition cursor-pointer"
                    title={`Remove ${city}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>

            <div className="flex items-center gap-2.5 max-w-md">
              <Input
                type="text"
                value={newCity}
                onChange={(e) => setNewCity(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    onAddCity();
                  }
                }}
                placeholder="Add new city (e.g. Gazipur, Comilla, Barisal)..."
                className="h-10 text-xs"
              />
              <button
                type="button"
                onClick={onAddCity}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-[#7C3AED] text-white text-xs font-bold shrink-0 transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add City</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-5">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-2xl bg-purple-50 border border-purple-200 text-[#7C3AED] flex items-center justify-center shrink-0">
            <CalendarCheck className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <h2 className="text-base font-extrabold text-[#172554]">
              Maximum Events Accepted Per Day
            </h2>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              When confirmed bookings reach this limit on a single date, conflict protection triggers automatically.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Input
                type="number"
                min={1}
                max={50}
                value={maxEventsPerDay}
                onChange={(e) => setMaxEventsPerDay(Math.max(1, Number(e.target.value)))}
                className="w-28 text-center font-extrabold text-base text-[#172554] h-11"
              />
              <span className="text-xs font-semibold text-slate-600">
                event(s) / day before a date is flagged as <strong>Full</strong>
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs divide-y divide-slate-100 space-y-5">
        <div className="flex items-start justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#172554]">
                Allow Same-Date Booking Requests
              </h2>
              <p className="text-xs text-slate-500 mt-1 max-w-xl leading-relaxed">
                When ON, clients can still submit bookings on full dates as pending requests. Turn OFF to hard-block full dates.
              </p>
            </div>
          </div>
          <Switch checked={allowSameDateRequests} onCheckedChange={setAllowSameDateRequests} />
        </div>

        <div className="pt-5 flex items-start justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#172554]">
                Warn Admin &amp; Require Same-Date Override
              </h2>
              <p className="text-xs text-slate-500 mt-1 max-w-xl leading-relaxed">
                Flags same-date conflicts in Platform Events and asks confirmation before approving extra bookings on full dates.
              </p>
            </div>
          </div>
          <Switch checked={warnAdminOnSameDate} onCheckedChange={setWarnAdminOnSameDate} />
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Changes apply immediately to public date calendars.</span>
        </div>
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex items-center gap-2 min-h-[44px] px-6 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-extrabold shadow-md shadow-[#7C3AED]/20 transition cursor-pointer disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{isSaving ? "Saving..." : "Save Cities & Capacity"}</span>
        </button>
      </div>
    </form>
  );
}
