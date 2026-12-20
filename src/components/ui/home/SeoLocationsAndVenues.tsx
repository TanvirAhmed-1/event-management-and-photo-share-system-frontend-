"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  MapPin,
  Building2,
  ArrowRight,
  CheckCircle2,
  QrCode,
  Calendar,
} from "lucide-react";
import Container from "@/components/shared/Container";
import { useGetPlatformSettingsQuery } from "@/redux/features/settings/settingsApi";
import { useGetPublicGalleriesQuery } from "@/redux/features/event/eventApi";

export default function SeoLocationsAndVenues() {
  const { data: settingsRes, isLoading: settingsLoading } =
    useGetPlatformSettingsQuery();
  const { data: eventsRes, isLoading: eventsLoading } =
    useGetPublicGalleriesQuery(undefined);

  const cities: string[] = useMemo(() => {
    return Array.isArray(settingsRes?.data?.serviceCities)
      ? settingsRes.data.serviceCities
      : [];
  }, [settingsRes]);

  const events = useMemo(() => eventsRes?.data || [], [eventsRes]);

  const [activeCity, setActiveCity] = useState<string>("");

  useEffect(() => {
    if (cities.length > 0 && (!activeCity || !cities.includes(activeCity))) {
      setActiveCity(cities[0]);
    }
  }, [cities, activeCity]);

  const cityEvents = useMemo(() => {
    if (!activeCity) return [];
    const q = activeCity.toLowerCase();
    return events.filter(
      (ev: any) =>
        (ev.venue || "").toLowerCase().includes(q) ||
        (ev.title || "").toLowerCase().includes(q)
    );
  }, [events, activeCity]);

  const uniqueVenues = useMemo(() => {
    const source = cityEvents.length > 0 ? cityEvents : events;
    return Array.from(
      new Set(
        source
          .map((ev: any) => (ev.venue || "").trim())
          .filter(Boolean)
      )
    ).slice(0, 4) as string[];
  }, [cityEvents, events]);

  const cityEventTypes = useMemo(() => {
    const source = cityEvents.length > 0 ? cityEvents : events;
    return Array.from(
      new Set(
        source
          .map((ev: any) => ev.eventType?.name)
          .filter(Boolean)
      )
    ).slice(0, 4) as string[];
  }, [cityEvents, events]);

  const isLoading = settingsLoading || eventsLoading;

  if (!isLoading && cities.length === 0) {
    return null;
  }

  return (
    <section className="w-full py-12 lg:py-14 bg-white border-y border-slate-200/80">
      <Container className="space-y-6">
        {/* Section Header + Dynamic City Tabs from Admin Settings */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 text-[#7C3AED] text-[11px] font-bold border border-purple-200/80 mb-2">
              <MapPin className="w-3.5 h-3.5" />
              <span>Service Locations ({cities.length})</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#172554] tracking-tight">
              Event Management Across{" "}
              <span className="text-[#7C3AED]">Bangladesh</span>
            </h2>
          </div>

          {isLoading ? (
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="w-24 h-10 rounded-xl bg-slate-100 animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              {cities.map((city) => {
                const isActive = activeCity === city;
                return (
                  <button
                    key={city}
                    type="button"
                    onClick={() => setActiveCity(city)}
                    className={`inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                      isActive
                        ? "bg-[#7C3AED] text-white shadow-sm shadow-[#7C3AED]/20"
                        : "bg-slate-50 text-slate-700 hover:bg-purple-50 hover:text-[#7C3AED] border border-slate-200"
                    }`}
                  >
                    <MapPin
                      className={`w-3.5 h-3.5 ${
                        isActive ? "text-[#F5B942]" : "text-[#7C3AED]"
                      }`}
                    />
                    <span>{city}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Full-Width Compact Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          {/* Left Dynamic City Info (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-[#172554] text-white text-[10px] font-extrabold uppercase tracking-wider">
                Active Service Hub
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 border border-purple-200 text-xs font-semibold text-[#172554]">
                <Calendar className="w-3.5 h-3.5 text-[#7C3AED]" />
                {cityEvents.length} Live Event{cityEvents.length === 1 ? "" : "s"} in{" "}
                {activeCity || "Region"}
              </span>
            </div>

            <div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-[#172554] tracking-tight">
                {`${activeCity || "Bangladesh"} Events & Venues`}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-xl mt-1.5">
                Book verified photography, stage decor, gourmet catering, and instant AI selfie photo delivery for celebrations in{" "}
                <strong className="text-[#172554]">{activeCity || "your city"}</strong>.
              </p>
            </div>

            {/* Dynamic Event Categories Found in DB */}
            {cityEventTypes.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {cityEventTypes.map((typeName) => (
                  <span
                    key={typeName}
                    className="inline-flex items-center px-3 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold text-[#172554]"
                  >
                    {typeName}
                  </span>
                ))}
              </div>
            )}

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <Link
                href={`/events?city=${encodeURIComponent(activeCity)}`}
                className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs sm:text-sm font-extrabold shadow-sm shadow-[#7C3AED]/20 transition whitespace-nowrap"
              >
                <span>Explore {activeCity} Events</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/services"
                className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-xl bg-white hover:bg-purple-50 border border-slate-200 text-[#172554] text-xs sm:text-sm font-bold transition whitespace-nowrap"
              >
                <span>Browse Services</span>
              </Link>
            </div>
          </div>

          {/* Right Dynamic Partner Venues Card (5 cols) */}
          <div className="lg:col-span-5 bg-[#F8FAFC] rounded-2xl p-5 border border-slate-200/85 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-200/80">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-purple-50 text-[#7C3AED] flex items-center justify-center">
                  <Building2 className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#172554]">
                  {cityEvents.length > 0
                    ? `Venues in ${activeCity}`
                    : "Active Event Venues"}
                </h4>
              </div>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                AI QR Ready
              </span>
            </div>

            {isLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-9 rounded-lg bg-slate-200/70 animate-pulse"
                  />
                ))}
              </div>
            ) : uniqueVenues.length === 0 ? (
              <div className="py-5 text-center text-xs text-slate-500">
                No venues listed yet for {activeCity}.
              </div>
            ) : (
              <div className="space-y-2">
                {uniqueVenues.map((venue) => (
                  <div
                    key={venue}
                    className="px-3.5 py-2.5 rounded-xl bg-white hover:bg-purple-50/50 border border-slate-200/75 transition flex items-center justify-between text-xs sm:text-sm font-semibold text-[#172554]"
                  >
                    <span className="truncate">{venue}</span>
                    <CheckCircle2 className="w-4 h-4 text-[#7C3AED] shrink-0 ml-2" />
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-purple-50/80 border border-purple-100 text-[11px] font-medium text-slate-600">
              <QrCode className="w-4 h-4 text-[#7C3AED] shrink-0" />
              <span>
                On-site QR standees included for instant guest selfie photo lookup.
              </span>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
