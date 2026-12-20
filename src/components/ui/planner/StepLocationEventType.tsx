"use client";

import React, { useState } from "react";
import { MapPin, Navigation, Sparkles, ArrowRight, Check } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EventWizardState } from "./types";
import toast from "react-hot-toast";

interface StepLocationEventTypeProps {
  state: EventWizardState;
  setState: React.Dispatch<React.SetStateAction<EventWizardState>>;
  eventTypes: any[];
  onNext: () => void;
  onApplyPreset?: (preset: "wedding" | "birthday" | "corporate") => void;
}

const CITIES = ["Dhaka", "Chittagong", "Sylhet", "Rajshahi", "Cox's Bazar", "Khulna"];
const DHAKA_AREAS = ["Gulshan", "Banani", "Mirpur", "Dhanmondi", "Uttara", "Bashundhara"];

export default function StepLocationEventType({
  state,
  setState,
  eventTypes,
  onNext,
  onApplyPreset,
}: StepLocationEventTypeProps) {
  const [detecting, setDetecting] = useState(false);

  const cityOptions = state.city && !CITIES.includes(state.city)
    ? [state.city, ...CITIES]
    : CITIES;

  const handleDetectGPS = () => {
    if (!navigator.geolocation) {
      toast.error("GPS geolocation is not supported by your browser.");
      return;
    }
    setDetecting(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await res.json();
          const detectedCity = data?.address?.city || data?.address?.state_district || "Dhaka";
          const detectedArea = data?.address?.suburb || data?.address?.neighbourhood || "Gulshan";
          setState((prev) => ({
            ...prev,
            city: detectedCity.includes("Dhaka") ? "Dhaka" : detectedCity,
            area: detectedArea,
          }));
          toast.success(`Location detected: ${detectedArea}, ${detectedCity}`);
        } catch {
          setState((prev) => ({ ...prev, city: "Dhaka", area: "Gulshan" }));
          toast.success("Location set to Gulshan, Dhaka");
        } finally {
          setDetecting(false);
        }
      },
      () => {
        toast.error("Unable to access GPS. Please select your city manually.");
        setDetecting(false);
      }
    );
  };

  return (
    <div className="space-y-6">
      {/* Location Card */}
      <div className="bg-white rounded-2xl border border-slate-200/85 p-5 sm:p-7 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-[#172554] flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#7C3AED]" />
              <span>1. Select Event Location</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Choose your city and area or auto-detect via GPS.
            </p>
          </div>

          <button
            type="button"
            onClick={handleDetectGPS}
            disabled={detecting}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl bg-purple-50 hover:bg-purple-100 text-[#7C3AED] text-xs font-bold border border-purple-200 transition cursor-pointer whitespace-nowrap"
          >
            <Navigation className={`w-3.5 h-3.5 ${detecting ? "animate-spin" : ""}`} />
            <span>{detecting ? "Detecting GPS..." : "Auto-Detect via GPS"}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#172554] mb-1.5">City *</label>
            <Select
              value={state.city || "Dhaka"}
              onValueChange={(val) => setState((prev) => ({ ...prev, city: val }))}
            >
              <SelectTrigger className="w-full h-11 text-sm font-semibold px-3.5 rounded-xl border-slate-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] text-[#172554]">
                <SelectValue placeholder="Select a city" />
              </SelectTrigger>
              <SelectContent>
                {cityOptions.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#172554] mb-1.5">Area / Zone</label>
            <input
              type="text"
              list="area-suggestions"
              value={state.area}
              onChange={(e) => setState((prev) => ({ ...prev, area: e.target.value }))}
              placeholder="e.g. Mirpur, Gulshan, Banani"
              className="w-full h-11 text-sm font-semibold px-3.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#7C3AED] transition"
            />
            <datalist id="area-suggestions">
              {DHAKA_AREAS.map((a) => (
                <option key={a} value={a} />
              ))}
            </datalist>
          </div>
        </div>

        {state.city === "Dhaka" && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[11px] font-semibold text-slate-400 mr-1">Popular Areas:</span>
            {DHAKA_AREAS.map((areaName) => (
              <button
                key={areaName}
                type="button"
                onClick={() => setState((prev) => ({ ...prev, area: areaName }))}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                  state.area === areaName
                    ? "bg-[#172554] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-purple-50 hover:text-[#7C3AED]"
                }`}
              >
                {areaName}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Event Type Selection */}
      <div className="bg-white rounded-2xl border border-slate-200/85 p-5 sm:p-7 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-[#172554] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#F5B942]" />
              <span>2. Choose Event Category</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Select the occasion you are planning or load a pre-made template.
            </p>
          </div>

          {onApplyPreset && (
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-400 whitespace-nowrap">Quick Template:</span>
              <button
                type="button"
                onClick={() => onApplyPreset("wedding")}
                className="px-2.5 py-1 rounded-full bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-[11px] font-bold transition cursor-pointer whitespace-nowrap"
              >
                Elegant Wedding
              </button>
              <button
                type="button"
                onClick={() => onApplyPreset("birthday")}
                className="px-2.5 py-1 rounded-full bg-purple-50 hover:bg-purple-100 text-[#7C3AED] border border-purple-200 text-[11px] font-bold transition cursor-pointer whitespace-nowrap"
              >
                Birthday Pack
              </button>
              <button
                type="button"
                onClick={() => onApplyPreset("corporate")}
                className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-[#172554] border border-slate-200 text-[11px] font-bold transition cursor-pointer whitespace-nowrap"
              >
                Corporate Event
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {eventTypes.map((et: any) => {
            const isSelected = state.eventTypeId === et.id;
            return (
              <button
                key={et.id}
                type="button"
                onClick={() =>
                  setState((prev) => ({
                    ...prev,
                    eventTypeId: et.id,
                    eventTypeName: et.name,
                    title: prev.title || `${et.name} Celebration`,
                  }))
                }
                className={`relative group text-left rounded-2xl overflow-hidden border transition-all cursor-pointer flex flex-col ${
                  isSelected
                    ? "border-[#7C3AED] ring-2 ring-[#7C3AED] shadow-md shadow-[#7C3AED]/10"
                    : "border-slate-200/90 hover:border-purple-300 hover:shadow-sm"
                }`}
              >
                <div className="relative aspect-[16/10] w-full bg-slate-100 overflow-hidden">
                  <img
                    src={
                      et.imageUrl ||
                      "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=600&auto=format&fit=crop"
                    }
                    alt={et.name}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent pointer-events-none" />
                  {isSelected && (
                    <div className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-[#7C3AED] text-white flex items-center justify-center shadow-md">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>
                <div className="p-3.5 bg-white flex-1">
                  <div className="text-sm font-extrabold text-[#172554] group-hover:text-[#7C3AED] transition-colors">
                    {et.name}
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-2 leading-snug mt-1">
                    {et.description || "Custom & curated options"}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            type="button"
            onClick={() => {
              if (!state.eventTypeId) {
                toast.error("Please select an event category first!");
                return;
              }
              onNext();
            }}
            className="inline-flex items-center gap-2 min-h-[46px] px-6 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-sm font-extrabold shadow-md shadow-[#7C3AED]/20 transition cursor-pointer whitespace-nowrap"
          >
            <span>Continue to Event Builder</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
