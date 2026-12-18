"use client";

import React, { useMemo } from "react";
import Image from "next/image";
import {
  Star,
  Quote,
  BadgeCheck,
  Users,
  CalendarCheck,
  ScanFace,
  Award,
} from "lucide-react";
import { useGetAllReviewsQuery } from "@/redux/features/review/reviewApi";
import { useGetPublicStatsQuery } from "@/redux/features/settings/settingsApi";
import Container from "@/components/shared/Container";

export default function TestimonialsAndStats() {
  const { data: reviewsRes, isLoading } = useGetAllReviewsQuery();
  const { data: statsRes } = useGetPublicStatsQuery();
  const reviews = useMemo(() => reviewsRes?.data || [], [reviewsRes]);
  const liveStats = statsRes?.data;

  // Repeat reviews so the marquee track is always wide enough for seamless 50% loop
  const baseTrack = useMemo(() => {
    if (reviews.length === 0) return [];
    if (reviews.length === 1) return [reviews[0], reviews[0], reviews[0], reviews[0]];
    if (reviews.length === 2) return [...reviews, ...reviews];
    return reviews;
  }, [reviews]);

  const marqueeItems = useMemo(
    () => (baseTrack.length > 0 ? [...baseTrack, ...baseTrack] : []),
    [baseTrack]
  );

  const metrics = [
    {
      value: liveStats ? `${liveStats.totalPhotos.toLocaleString()}+` : "—",
      label: "AI Indexed Photos",
      icon: ScanFace,
      accent: "text-[#F5B942]",
    },
    {
      value: liveStats ? `${liveStats.totalEvents.toLocaleString()}+` : "—",
      label: "Booked Celebrations",
      icon: CalendarCheck,
      accent: "text-purple-200",
    },
    {
      value: liveStats ? `${liveStats.averageRating} / 5` : "5.0 / 5",
      label: "Verified Client Rating",
      icon: Users,
      accent: "text-emerald-300",
    },
    {
      value: liveStats ? `${liveStats.activeServices.toLocaleString()}+` : "—",
      label: "Active Event Services",
      icon: Award,
      accent: "text-[#F5B942]",
    },
  ];

  return (
    <section className="w-full bg-white border-t border-slate-100">
      {/* Full-Width 4-Metric Platform Impact Bar */}
      <div className="w-full py-10 lg:py-12 bg-[#172554] text-white">
        <Container>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {metrics.map((m) => {
              const Icon = m.icon;
              return (
                <div
                  key={m.label}
                  className="flex items-center gap-4 lg:justify-center"
                >
                  <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                    <Icon className={`w-6 h-6 ${m.accent}`} />
                  </div>
                  <div>
                    <div className={`text-2xl sm:text-3xl font-extrabold tracking-tight tabular-nums ${m.accent}`}>
                      {m.value}
                    </div>
                    <div className="text-xs font-semibold text-slate-200">
                      {m.label}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Container>
      </div>

      {/* Full-Width Continuous Autoplay Testimonials Band */}
      <div className="w-full py-12 lg:py-14 bg-[#F8FAFC] overflow-hidden">
        <Container className="space-y-6">
          {/* Testimonials Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#7C3AED]">
                Customer Stories
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#172554] tracking-tight mt-1">
                What Our Customers Say
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Real celebrations, real memories, and verified organizers across Bangladesh
              </p>
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
              {[1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="flex flex-col justify-between bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-3"
                >
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <div className="w-20 h-4 rounded-full bg-slate-200 animate-pulse" />
                      <div className="w-5 h-5 rounded bg-slate-200 animate-pulse" />
                    </div>
                    <div className="w-full h-3 rounded bg-slate-200 animate-pulse" />
                    <div className="w-4/5 h-3 rounded bg-slate-200 animate-pulse" />
                  </div>
                  <div className="pt-3 border-t border-slate-200/70 flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-slate-200 animate-pulse shrink-0" />
                    <div className="space-y-1 flex-1">
                      <div className="w-24 h-3.5 rounded bg-slate-200 animate-pulse" />
                      <div className="w-16 h-2.5 rounded bg-slate-100 animate-pulse" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : marqueeItems.length === 0 ? (
            <div className="p-8 text-center text-xs font-semibold text-slate-500 bg-white rounded-2xl border border-slate-200/80">
              No published customer reviews yet.
            </div>
          ) : (
            <div className="relative overflow-hidden py-2">
              {/* Subtle Left & Right Edge Fades */}
              <div
                className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-16 bg-gradient-to-r from-[#F8FAFC] to-transparent z-10"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-16 bg-gradient-to-l from-[#F8FAFC] to-transparent z-10"
                aria-hidden="true"
              />

              {/* Seamless Infinite Autoplay Track (Pauses on Hover) */}
              <div className="animate-eventora-marquee">
                {marqueeItems.map((rev, idx) => {
                  const avatar =
                    rev.imageUrl ||
                    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop";
                  return (
                    <div
                      key={`${rev.id}-${idx}`}
                      className="w-[300px] sm:w-[360px] lg:w-[400px] shrink-0 pr-5"
                    >
                      <div className="h-full flex flex-col justify-between bg-white rounded-2xl p-5 border border-slate-200/85 shadow-xs hover:shadow-lg transition-all duration-300">
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-3">
                            <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-[#7C3AED] border border-purple-200/80 text-[10px] font-bold">
                              Verified Client
                            </span>
                            <Quote className="w-4 h-4 text-[#7C3AED]/25 fill-[#7C3AED]/10" />
                          </div>

                          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3">
                            &ldquo;{rev.comment}&rdquo;
                          </p>
                        </div>

                        <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="relative w-9 h-9 rounded-full overflow-hidden shrink-0 ring-2 ring-purple-50 shadow-2xs">
                              <Image
                                src={avatar}
                                alt={rev.name}
                                fill
                                className="object-cover"
                                sizes="36px"
                              />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1">
                                <h4 className="text-xs font-extrabold text-[#172554] truncate">
                                  {rev.name}
                                </h4>
                                <BadgeCheck className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />
                              </div>
                              <p className="text-[11px] text-slate-500 font-medium truncate">
                                {rev.roleLabel || "Eventora Member"}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-0.5 shrink-0">
                            {[...Array(Math.min(5, Math.max(1, rev.rating || 5)))].map((_, i) => (
                              <Star
                                key={i}
                                className="w-3.5 h-3.5 text-[#F5B942] fill-[#F5B942]"
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </Container>
      </div>
    </section>
  );
}
