"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  UtensilsCrossed,
  ShieldCheck,
  PartyPopper,
  ArrowRight,
  ScanFace,
  QrCode,
  Camera,
  Download,
  Play,
  Pause,
  Volume2,
  VolumeX,
} from "lucide-react";
import Container from "@/components/shared/Container";

export default function AiPhotoAndWorkflow() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !videoRef.current.muted;
    setIsMuted(videoRef.current.muted);
  };

  const aiSteps = [
    {
      num: "1",
      title: "Scan Event QR or Enter Event ID",
      desc: "Open your wedding or party gallery link right from your phone browser.",
      icon: QrCode,
    },
    {
      num: "2",
      title: "Take or Upload a Quick Selfie",
      desc: "Our 512-D AI scans thousands of event photos in 0.18s without storing your selfie.",
      icon: Camera,
    },
    {
      num: "3",
      title: "Download All Your HD Photos",
      desc: "Instantly view every photo you appear in and download them in full resolution.",
      icon: Download,
    },
  ];

  const steps = [
    {
      num: "01",
      title: "Plan & Book Event",
      desc: "Select your date, city, venue, and verified photographers or decorators in minutes.",
      icon: CalendarDays,
    },
    {
      num: "02",
      title: "Customize Catering",
      desc: "Build your royal Kacchi, buffet, or corporate menu with transparent per-plate pricing.",
      icon: UtensilsCrossed,
    },
    {
      num: "03",
      title: "Upload Event Gallery",
      desc: "Photographers upload event photos to our high-speed cloud—indexed automatically by AI.",
      icon: ShieldCheck,
    },
    {
      num: "04",
      title: "Instant Selfie Download",
      desc: "Guests scan a selfie via QR code and download every photo they appear in within 0.18s.",
      icon: PartyPopper,
    },
  ];

  return (
    <section className="w-full">
      {/* PART 1: Royal-Navy AI Photo Finder with Live Demo Video */}
      <div className="w-full py-12 lg:py-16 bg-[#172554] text-white border-y border-white/10">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Column: Clear Step-by-Step Explanation (6 cols) */}
            <div className="lg:col-span-6 space-y-5">
              <div>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight">
                  Find Every Event Photo{" "}
                  <span className="text-[#F5B942]">with One Selfie</span>
                </h2>
                <p className="text-slate-200 text-xs sm:text-sm mt-2 max-w-lg leading-relaxed">
                  Watch how guests find and download their wedding &amp; party photos in seconds—no app download needed.
                </p>
              </div>

              {/* 3 Clear Steps */}
              <div className="space-y-2.5 max-w-lg">
                {aiSteps.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.num}
                      className="flex items-start gap-3.5 p-3.5 rounded-xl bg-white/8 border border-white/12 hover:bg-white/12 transition"
                    >
                      <div className="w-9 h-9 rounded-lg bg-[#F5B942] text-[#172554] flex items-center justify-center shrink-0 mt-0.5">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-extrabold text-white leading-snug">
                          {item.num}. {item.title}
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed mt-0.5">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/guest"
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs sm:text-sm font-extrabold shadow-lg shadow-[#7C3AED]/30 transition whitespace-nowrap"
                >
                  <ScanFace className="w-4 h-4 shrink-0" />
                  <span>Try AI Photo Finder</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>

                <Link
                  href="/events/new"
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs sm:text-sm font-bold transition whitespace-nowrap"
                >
                  <span>Book Event with AI Gallery</span>
                </Link>
              </div>
            </div>

            {/* Right Column: Clean Live Demo Video Frame (/demo1.mp4) (6 cols) */}
            <div className="lg:col-span-6 flex justify-center lg:justify-end">
              <div className="relative w-full max-w-[560px] aspect-video rounded-2xl overflow-hidden border border-white/20 bg-[#0F172A] shadow-2xl">
                <div className="absolute top-3 left-3 z-20 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/15 text-[11px] font-bold text-white">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Live AI Demo</span>
                </div>

                <video
                  ref={videoRef}
                  src="/demo1.mp4"
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover block"
                />

                <div className="absolute bottom-3 right-3 z-20 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={isPlaying ? "Pause demo video" : "Play demo video"}
                    className="w-10 h-10 rounded-full bg-black/65 hover:bg-[#7C3AED] backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition cursor-pointer"
                  >
                    {isPlaying ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4 ml-0.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={isMuted ? "Unmute demo video" : "Mute demo video"}
                    className="w-10 h-10 rounded-full bg-black/65 hover:bg-[#7C3AED] backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition cursor-pointer"
                  >
                    {isMuted ? (
                      <VolumeX className="w-4 h-4" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </div>

      {/* PART 2: Light-Mode 4-Step Workflow ("How Eventora Works") */}
      <div className="w-full py-12 lg:py-14 bg-white">
        <Container className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-[#172554] tracking-tight">
                How Eventora <span className="text-[#7C3AED]">Works</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Four connected steps from planning your celebration to instant guest photo delivery.
              </p>
            </div>

            <Link
              href="/guide"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#7C3AED] hover:text-[#6D28D9] group whitespace-nowrap"
            >
              <span>View Full Platform Guide</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {steps.map((st, idx) => {
              const Icon = st.icon;
              return (
                <div
                  key={st.num}
                  className="group relative rounded-2xl bg-[#F8FAFC] hover:bg-white p-5 border border-slate-200/85 hover:border-purple-200 shadow-2xs hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-11 h-11 rounded-xl bg-[#172554] group-hover:bg-[#7C3AED] text-white flex items-center justify-center shadow-sm transition-colors">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border bg-purple-50 text-[#7C3AED] border-purple-200/80 tabular-nums">
                        STEP {st.num}
                      </span>
                    </div>

                    <h4 className="text-base font-extrabold text-[#172554] group-hover:text-[#7C3AED] transition-colors">
                      {st.title}
                    </h4>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                      {st.desc}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-200/70 flex items-center justify-between text-[11px] font-bold text-slate-500 group-hover:text-[#7C3AED] transition-colors">
                    <span>{idx < 3 ? "Next Step" : "Ready to Download"}</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              );
            })}
          </div>
        </Container>
      </div>
    </section>
  );
}
