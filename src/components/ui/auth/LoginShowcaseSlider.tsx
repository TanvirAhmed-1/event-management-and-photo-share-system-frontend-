"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import EventoraLogo from "@/components/shared/EventoraLogo";

interface LoginSlide {
  image: string;
  alt: string;
  badge: string;
  title: string;
  description: string;
  pill: string;
}

const SLIDES: LoginSlide[] = [
  {
    image: "/images/auth/login-slide-1.jpg",
    alt: "Royal Bangladeshi bride and groom under floral wedding chandelier stage",
    badge: "Royal Events & Weddings",
    title: "Plan Every Celebration Effortlessly",
    description:
      "Curated stages, catering, and verified event teams with transparent per-guest pricing.",
    pill: "64 Districts Served",
  },
  {
    image: "/images/auth/login-slide-2.jpg",
    alt: "Luxury evening wedding banquet hall with crystal chandeliers and royal navy floral tables",
    badge: "3-Stage bKash Milestones",
    title: "Reserve Your Date with Confidence",
    description:
      "Lock live service stock with a 30% booking advance and download instant verified invoices.",
    pill: "Instant Digital Invoices",
  },
  {
    image: "/images/auth/login-slide-3.jpg",
    alt: "Joyful wedding guests taking a candid selfie under golden fairy lights",
    badge: "AI Photo Finder Cloud",
    title: "Every Guest Finds Photos in 2 Seconds",
    description:
      "Scan the event QR, snap one quick selfie, and unlock every HD memory automatically.",
    pill: "Smart Facial Matching",
  },
];

export default function LoginShowcaseSlider() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [isPaused]);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % SLIDES.length);
  };

  const currentSlide = SLIDES[activeIndex];

  return (
    <div
      className="relative w-full h-[250px] sm:h-[300px] lg:h-full lg:min-h-[650px] overflow-hidden bg-[#070B19] select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Stacked Crossfade Editorial Images */}
      {SLIDES.map((slide, index) => {
        const isActive = index === activeIndex;
        return (
          <div
            key={slide.image}
            className={`absolute inset-0 transition-all duration-700 ease-out ${
              isActive
                ? "opacity-100 scale-100 z-0"
                : "opacity-0 scale-105 pointer-events-none z-0"
            }`}
          >
            <Image
              src={slide.image}
              alt={slide.alt}
              fill
              unoptimized
              sizes="(max-width: 1024px) 100vw, 50vw"
              priority={index === 0}
              className="object-cover object-top lg:object-center"
            />
          </div>
        );
      })}

      {/* Multi-stop Dark Gradient Scrim for Crisp Legibility */}
      <div
        className="absolute inset-0 z-10 bg-gradient-to-t from-[#070B19]/90 via-[#070B19]/15 to-[#070B19]/25 pointer-events-none"
        aria-hidden="true"
      />

      {/* Overlay Foreground Content */}
      <div className="relative z-20 h-full flex flex-col justify-between p-5 sm:p-7 lg:p-8">
        {/* Top Bar: Inverted Brand Logo + Feature Pill */}
        <div className="flex items-center justify-between gap-3">
          <EventoraLogo size="sm" inverted />

          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 px-3 py-1 text-[11px] font-semibold text-white/95 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-[#F5B942] shrink-0" />
            <span className="truncate">{currentSlide.pill}</span>
          </div>
        </div>

        {/* Bottom Editorial Caption + Interactive Controls */}
        <div className="p-0 lg:rounded-2xl lg:bg-[#070B19]/45 lg:backdrop-blur-md lg:border lg:border-white/10 lg:p-6 lg:shadow-xl">
          <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#F5B942]">
            {currentSlide.badge}
          </p>
          <h2 className="font-heading text-lg sm:text-xl lg:text-[26px] font-extrabold text-white tracking-tight leading-snug mt-1">
            {currentSlide.title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-200/90 mt-2 max-w-md leading-relaxed hidden lg:block">
            {currentSlide.description}
          </p>

          {/* Controls Bar: Progress Indicators & Prev/Next Arrows */}
          <div className="mt-4 sm:mt-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2" role="tablist" aria-label="Showcase slides">
              {SLIDES.map((slide, index) => {
                const isActive = index === activeIndex;
                return (
                  <button
                    key={slide.title}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    aria-label={`Go to slide ${index + 1}`}
                    aria-selected={isActive}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      isActive
                        ? "w-8 bg-[#F5B942]"
                        : "w-2.5 bg-white/35 hover:bg-white/65"
                    }`}
                  />
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous slide"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center transition cursor-pointer active:scale-95"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next slide"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center transition cursor-pointer active:scale-95"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
