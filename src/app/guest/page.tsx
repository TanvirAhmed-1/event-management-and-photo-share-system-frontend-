"use client";

import React, { useState } from "react";
import { useGetPublicGalleriesQuery } from "@/redux/features/event/eventApi";
import { Camera, Sparkles, ArrowRight, Calendar, MapPin, Lock } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Input } from "@/components/ui/input";

export default function GuestPortalPage() {
  const router = useRouter();
  const { data: eventsRes, isLoading } = useGetPublicGalleriesQuery(undefined);
  const [eventCode, setEventCode] = useState("");

  const events = eventsRes?.data || [];

  const handleGoToEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventCode.trim()) {
      toast.error("Please enter an Event ID or Code");
      return;
    }
    router.push(`/guest/${eventCode.trim()}`);
  };

  return (
    <div className="w-full py-12 lg:py-20 bg-[#F8FAFC]">
      <div className="mx-auto max-w-[1000px] px-4 sm:px-6 space-y-10">
        {/* Header Hero */}
        <div className="text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-purple-50 text-[#7C3AED] text-xs font-bold border border-purple-200 mb-4 shadow-xs">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Facial Recognition Photo Portal</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#172554] tracking-tight">
            Find Your Event Photos Instantly
          </h1>
          <p className="text-slate-600 text-sm sm:text-base mt-2 leading-relaxed">
            Upload or snap a quick selfie. Our AI scans thousands of event photos and instantly shows every picture you appear in!
          </p>

          {/* Enter Event Code Form */}
          <form onSubmit={handleGoToEvent} className="mt-8 flex items-center max-w-md mx-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-lg focus-within:border-[#7C3AED] focus-within:ring-2 focus-within:ring-[#7C3AED]/10">
            <Input
              type="text"
              value={eventCode}
              onChange={(e) => setEventCode(e.target.value)}
              placeholder="Enter Event Code (e.g. EVT-2026-000001) or ID..."
              className="border-0 bg-transparent px-4 py-2 h-10 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus-visible:ring-0 shadow-none"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold shrink-0 transition shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <span>Open Gallery</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          <p className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
            <Lock className="w-3.5 h-3.5 text-emerald-600" />
            <span>Private weddings &amp; events are hidden from the public directory — access via Host QR or Event Code.</span>
          </p>
        </div>

        {/* Optional Public Showcase Galleries (only shown when hosts opt in) */}
        {(isLoading || events.length > 0) && (
        <div>
          <h2 className="text-lg font-bold text-[#172554] mb-4 text-center sm:text-left">
            Public Showcase Galleries
          </h2>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
              {[1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-4 motion-preset-fade motion-loop-pulse"
                  style={{ animationDelay: `${idx * 100}ms` }}
                >
                  <div className="flex items-center justify-between">
                    <div className="w-16 h-5 rounded-full bg-slate-200 animate-pulse" />
                    <div className="w-5 h-5 rounded bg-slate-200 animate-pulse" />
                  </div>
                  <div className="w-3/4 h-4 rounded bg-slate-200 animate-pulse" />
                  <div className="w-1/2 h-3 rounded bg-slate-100 animate-pulse" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
              {events.map((ev: any) => (
                <Link
                  key={ev.id}
                  href={`/guest/${ev.eventNo || ev.id}`}
                  className="group flex flex-col justify-between p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:shadow-lg transition-all hover:-translate-y-0.5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-[#7C3AED] text-[10px] font-bold">
                        {ev.photoCount ?? 0} photos
                      </span>
                      <div className="flex items-center gap-1.5">
                        {ev.requiresPin && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold">
                            <Lock className="w-2.5 h-2.5" />
                            <span>PIN</span>
                          </span>
                        )}
                        <Camera className="w-4 h-4 text-slate-400 group-hover:text-[#7C3AED] transition-colors" />
                      </div>
                    </div>

                    <h3 className="text-sm font-bold text-[#172554] group-hover:text-[#7C3AED] transition-colors mt-3 line-clamp-1">
                      {ev.title}
                    </h3>

                    <div className="mt-2 space-y-1 text-[11px] text-slate-500">
                      {ev.eventDate && (
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3 h-3 text-[#7C3AED]" />
                          <span>{new Date(ev.eventDate).toLocaleDateString()}</span>
                        </div>
                      )}
                      {ev.venue && (
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3 h-3 text-[#7C3AED]" />
                          <span className="truncate">{ev.venue}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#7C3AED]">
                    <span>Search My Photos</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
        )}
      </div>
    </div>
  );
}

