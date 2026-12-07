"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useGetAllEventPackagesQuery } from "@/redux/features/eventPackage/eventPackageApi";
import { useGetAllEventTypesQuery } from "@/redux/features/eventType/eventTypeApi";
import {
  Check,
  Sparkles,
  ArrowRight,
  Users,
  Crown,
  Sliders,
  Wrench,
  Utensils,
  Heart,
  Cake,
  Briefcase,
  Gem,
  Star,
  Layers,
  Calculator,
  Scale,
  X,
} from "lucide-react";
import CreateEventSheet from "@/components/shared/CreateEventSheet";
import PackageCompareModal from "@/components/shared/PackageCompareModal";
import toast from "react-hot-toast";

export default function PackagesPage() {
  const router = useRouter();
  const { data: eventPackagesRes, isLoading: pkgsLoading } =
    useGetAllEventPackagesQuery();
  const { data: eventTypesRes } = useGetAllEventTypesQuery();

  const eventPackages = useMemo(
    () => eventPackagesRes?.data || [],
    [eventPackagesRes]
  );
  const eventTypes = useMemo(() => eventTypesRes?.data || [], [eventTypesRes]);

  const [selectedTypeSlug, setSelectedTypeSlug] = useState("all");
  const [calculatorGuests, setCalculatorGuests] = useState<number>(200);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizardMode, setWizardMode] = useState<"PACKAGE" | "CUSTOM">("PACKAGE");
  const [wizardPackageId, setWizardPackageId] = useState<string | undefined>(
    undefined
  );
  const [wizardEventTypeSlug, setWizardEventTypeSlug] = useState<
    string | undefined
  >(undefined);

  const getEventIcon = (slug: string) => {
    switch (slug) {
      case "wedding":
        return Heart;
      case "birthday":
        return Cake;
      case "get-together":
        return Users;
      case "corporate-event":
        return Briefcase;
      case "engagement":
        return Gem;
      case "anniversary":
        return Star;
      default:
        return Sparkles;
    }
  };

  const filteredPackages = useMemo(() => {
    if (selectedTypeSlug === "all") return eventPackages;
    return eventPackages.filter(
      (pkg: any) => pkg.eventType?.slug === selectedTypeSlug
    );
  }, [eventPackages, selectedTypeSlug]);

  // Group filtered packages by EventType category
  const groupedPackages = useMemo(() => {
    const map = new Map<
      string,
      {
        id: string;
        name: string;
        slug: string;
        description: string;
        displayOrder: number;
        items: any[];
      }
    >();

    for (const pkg of filteredPackages) {
      const slug = pkg.eventType?.slug || "general";
      const name = pkg.eventType?.name || "Celebration";
      const id = pkg.eventType?.id || "general";
      const etMatch = eventTypes.find((et: any) => et.slug === slug);
      const order = etMatch?.displayOrder ?? 99;
      const desc =
        etMatch?.description ||
        `All-inclusive ${name.toLowerCase()} packages with verified stage, media, and catering.`;

      if (!map.has(slug)) {
        map.set(slug, {
          id,
          name,
          slug,
          description: desc,
          displayOrder: order,
          items: [],
        });
      }
      map.get(slug)!.items.push(pkg);
    }

    return Array.from(map.values()).sort((a, b) => a.displayOrder - b.displayOrder);
  }, [filteredPackages, eventTypes]);

  const openBookPackage = (pkgId: string, typeSlug?: string) => {
    setWizardMode("PACKAGE");
    setWizardPackageId(pkgId);
    setWizardEventTypeSlug(typeSlug);
    setWizardOpen(true);
  };

  const openCustomBuilder = (typeSlug?: string) => {
    setWizardMode("CUSTOM");
    setWizardPackageId(undefined);
    setWizardEventTypeSlug(
      typeSlug || (selectedTypeSlug !== "all" ? selectedTypeSlug : undefined)
    );
    setWizardOpen(true);
  };

  const toggleComparePackage = (pkgId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(pkgId)) {
        return prev.filter((id) => id !== pkgId);
      }
      if (prev.length >= 3) {
        toast.error("You can compare up to 3 packages side-by-side.");
        return prev;
      }
      return [...prev, pkgId];
    });
  };

  const comparedPackages = useMemo(
    () => eventPackages.filter((pkg: any) => compareIds.includes(pkg.id)),
    [eventPackages, compareIds]
  );

  const askAiAboutPackage = (pkg: any, estTotal: number) => {
    window.dispatchEvent(
      new CustomEvent("eventora:open-ai", {
        detail: {
          prompt: `Tell me about "${pkg.name}" (${pkg.eventType?.name || "Event"}) for ${calculatorGuests} guests (est. ৳${estTotal.toLocaleString()}). What services & food are included, and can you also suggest a custom alternative around this budget?`,
        },
      })
    );
  };

  return (
    <div className="w-full py-10 lg:py-16 bg-[#F8FAFC] min-h-[80vh]">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Section 1: Header & Custom Package Builder CTA */}
        <div className="space-y-6">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-purple-50 text-[#7C3AED] text-xs font-bold border border-purple-200 mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Category-Wise Event Packages &amp; Custom Builder</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#172554] tracking-tight">
              Category-Based Celebration Packages
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-2">
              Browse curated packages grouped by Event Category (Wedding, Birthday, Get Together, Corporate, Engagement &amp; Anniversary) or custom-build your own package from individual services.
            </p>
          </div>

          {/* Custom Package Builder Banner */}
          <div className="rounded-2xl bg-[#172554] text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-xl border border-white/10">
            <div className="space-y-1.5 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-[#F5B942] text-[11px] font-extrabold">
                <Sliders className="w-3.5 h-3.5" />
                <span>100% Flexible Custom Event Builder</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold">
                Want to Choose Your Own Services &amp; Catering Menu?
              </h2>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                Select your Event Type and hand-pick Stage Decor, Photography, 4K Drone
                Cinematography, Fairy &amp; DMX Lighting, AI Photo Storage, and per-plate
                Catering Dishes with live BDT pricing.
              </p>
            </div>

            <button
              type="button"
              onClick={() => openCustomBuilder()}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 rounded-xl bg-[#F5B942] hover:bg-[#eab308] text-[#172554] text-xs sm:text-sm font-extrabold shadow-lg transition shrink-0 cursor-pointer whitespace-nowrap"
            >
              <Sliders className="w-4 h-4" />
              <span>Build Custom Package</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Category Filter Tabs + Guest Budget Calculator Bar */}
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/85 shadow-xs space-y-4">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              <button
                type="button"
                onClick={() => setSelectedTypeSlug("all")}
                className={`inline-flex items-center gap-2 min-h-[40px] px-4 rounded-xl text-xs font-extrabold transition whitespace-nowrap cursor-pointer ${
                  selectedTypeSlug === "all"
                    ? "bg-[#172554] text-white shadow-sm"
                    : "bg-slate-50 border border-slate-200 text-slate-700 hover:bg-purple-50 hover:text-[#7C3AED]"
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>All Categories ({eventPackages.length})</span>
              </button>
              {eventTypes.map((et: any) => {
                const Icon = getEventIcon(et.slug);
                const count = eventPackages.filter(
                  (p: any) => p.eventType?.slug === et.slug
                ).length;
                const isActive = selectedTypeSlug === et.slug;
                return (
                  <button
                    key={et.id}
                    type="button"
                    onClick={() => setSelectedTypeSlug(et.slug)}
                    className={`inline-flex items-center gap-2 min-h-[40px] px-4 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                      isActive
                        ? "bg-[#7C3AED] text-white shadow-sm shadow-[#7C3AED]/20"
                        : "bg-slate-50 border border-slate-200 text-slate-700 hover:bg-purple-50 hover:text-[#7C3AED]"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{et.name}</span>
                    <span
                      className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-white text-slate-600"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Interactive Guest Count Budget Calculator */}
            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#172554]">
                <Calculator className="w-4 h-4 text-[#7C3AED]" />
                <span>Live Package Price Estimator for Guest Count:</span>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                {[60, 100, 150, 200, 300, 450, 600, 1000].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setCalculatorGuests(g)}
                    className={`min-h-[36px] px-3 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                      calculatorGuests === g
                        ? "bg-[#7C3AED] text-white shadow-2xs"
                        : "bg-slate-100 text-slate-700 hover:bg-purple-50 hover:text-[#7C3AED]"
                    }`}
                  >
                    {g} Guests
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Category-Wise Event Packages Sections */}
        {pkgsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div
                key={i}
                className="bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs"
              >
                <div className="w-full aspect-[16/10] bg-slate-200 animate-pulse" />
                <div className="p-4 space-y-3">
                  <div className="w-2/3 h-5 bg-slate-200 rounded animate-pulse" />
                  <div className="w-full h-3 bg-slate-100 rounded animate-pulse" />
                  <div className="w-full h-10 bg-slate-200 rounded-xl animate-pulse mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-14">
            {groupedPackages.map((group) => {
              const GroupIcon = getEventIcon(group.slug);
              return (
                <div key={group.slug} className="space-y-5">
                  {/* Category Header */}
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-200">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-purple-100 border border-purple-200 text-[#7C3AED] flex items-center justify-center shadow-2xs">
                        <GroupIcon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2.5">
                          <h2 className="text-xl sm:text-2xl font-extrabold text-[#172554]">
                            {group.name} Packages
                          </h2>
                          <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-[#7C3AED] border border-purple-200 text-xs font-extrabold">
                            {group.items.length} Packages
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {group.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => openCustomBuilder(group.slug)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-purple-200 hover:border-[#7C3AED] text-xs font-extrabold text-[#7C3AED] transition"
                      >
                        <Sliders className="w-3.5 h-3.5" />
                        <span>Custom {group.name}</span>
                      </button>

                      <Link
                        href={`/events/${group.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-extrabold text-[#172554] hover:text-[#7C3AED]"
                      >
                        <span>Explore {group.name} Hub</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>

                  {/* Category Packages Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {group.items.map((pkg: any) => {
                      const img =
                        pkg.coverImage ||
                        pkg.eventType?.imageUrl ||
                        "/images/categories/wedding.jpg";
                      const basePrice = Number(pkg.basePrice || 0);
                      const includedGuests = Number(pkg.includedGuests || 100);
                      const pricePerPerson = Number(pkg.pricePerPerson || 0);
                      const extraGuests = Math.max(
                        0,
                        calculatorGuests - includedGuests
                      );
                      const estimatedTotal =
                        basePrice + extraGuests * pricePerPerson;

                      return (
                        <div
                          key={pkg.id}
                          className={`group flex flex-col justify-between bg-white rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-1 ${
                            pkg.badge === "Most Popular" ||
                            pkg.badge === "3-Day Master Combo"
                              ? "ring-2 ring-[#7C3AED] shadow-xl shadow-[#7C3AED]/10 border border-purple-200"
                              : "border border-slate-200/85 shadow-xs hover:shadow-xl"
                          }`}
                        >
                          <div>
                            <div className="relative w-full aspect-[16/10] bg-slate-100 overflow-hidden">
                              <Image
                                src={img}
                                alt={pkg.name}
                                fill
                                className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

                              <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/95 text-[#7C3AED] text-[10px] font-extrabold shadow-sm">
                                {pkg.eventType?.name || "Event"}
                              </span>

                              {pkg.badge && (
                                <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 max-w-[54%] px-2 py-0.5 rounded-full bg-[#F5B942] text-[#172554] text-[10px] font-extrabold shadow-md">
                                  <Crown className="w-3 h-3 shrink-0" />
                                  <span className="truncate">{pkg.badge}</span>
                                </span>
                              )}

                              <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-black/70 text-white text-[10px] font-bold backdrop-blur-xs">
                                <Users className="w-3 h-3 text-[#F5B942]" />
                                <span>{includedGuests} Guests Included</span>
                              </span>
                            </div>

                            <div className="p-4 space-y-3">
                              <div>
                                <h3 className="text-base font-extrabold text-[#172554] group-hover:text-[#7C3AED] transition-colors line-clamp-1">
                                  {pkg.name}
                                </h3>
                                {pkg.subtitle && (
                                  <p className="text-xs font-semibold text-[#7C3AED] mt-0.5 line-clamp-1">
                                    {pkg.subtitle}
                                  </p>
                                )}
                                {pkg.description && (
                                  <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                                    {pkg.description}
                                  </p>
                                )}
                              </div>

                              {/* Base Price + Live Guest Estimate */}
                              <div className="p-2.5 rounded-xl bg-purple-50/70 border border-purple-100 space-y-1.5">
                                <div className="flex items-baseline justify-between gap-2">
                                  <div>
                                    <span className="text-[9px] font-bold uppercase text-slate-400 block">
                                      Base ({includedGuests} Guests)
                                    </span>
                                    <span className="text-sm font-extrabold text-[#172554]">
                                      ৳{basePrice.toLocaleString()}
                                    </span>
                                  </div>
                                  <div className="text-right">
                                    <span className="text-[9px] font-bold uppercase text-[#7C3AED] block">
                                      Est. ({calculatorGuests} Guests)
                                    </span>
                                    <span className="text-base font-black text-[#7C3AED]">
                                      ৳{estimatedTotal.toLocaleString()}
                                    </span>
                                  </div>
                                </div>

                                <div className="pt-1.5 border-t border-purple-200/60 flex flex-wrap items-center justify-between gap-1 text-[10px] font-semibold text-slate-600">
                                  <span>+৳{pricePerPerson.toLocaleString()}/extra</span>
                                  <div className="flex items-center gap-2">
                                    <span className="inline-flex items-center gap-1 text-[#7C3AED]">
                                      <Wrench className="w-3 h-3" />
                                      {pkg.includedServices?.length ||
                                        pkg.includedServiceIds?.length ||
                                        0}{" "}
                                      Services
                                    </span>
                                    <span className="inline-flex items-center gap-1 text-amber-700">
                                      <Utensils className="w-3 h-3" />
                                      {pkg.includedFoodItems?.length ||
                                        pkg.includedFoodItemIds?.length ||
                                        0}{" "}
                                      Dishes
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <ul className="space-y-1.5 text-xs text-slate-600">
                                {(pkg.features || []).slice(0, 4).map((feat: string, i: number) => (
                                  <li key={i} className="flex items-start gap-2">
                                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                                    <span className="line-clamp-1">{feat}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          <div className="px-4 pb-4 pt-2.5 border-t border-slate-100 space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => toggleComparePackage(pkg.id)}
                                className={`flex-1 py-1.5 px-2 rounded-lg border text-[11px] font-bold transition flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer ${
                                  compareIds.includes(pkg.id)
                                    ? "bg-[#172554] border-[#172554] text-white"
                                    : "bg-slate-50 border-slate-200 text-slate-600 hover:border-[#7C3AED] hover:text-[#7C3AED]"
                                }`}
                              >
                                <Scale className="w-3 h-3 shrink-0" />
                                <span>
                                  {compareIds.includes(pkg.id) ? "Comparing ✓" : "Compare"}
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => askAiAboutPackage(pkg, estimatedTotal)}
                                className="flex-1 py-1.5 px-2 rounded-lg border border-purple-200 bg-purple-50/70 hover:bg-purple-100 text-[#6D28D9] text-[11px] font-bold transition flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer"
                              >
                                <Sparkles className="w-3 h-3 shrink-0" />
                                <span>Ask AI</span>
                              </button>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={() => openCustomBuilder(pkg.eventType?.slug)}
                                className="py-2 px-2.5 rounded-xl border border-slate-200 hover:border-[#7C3AED] text-slate-700 hover:text-[#7C3AED] text-[11px] font-bold transition flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer"
                              >
                                <Sliders className="w-3 h-3 shrink-0" />
                                <span>Customize</span>
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  openBookPackage(pkg.id, pkg.eventType?.slug)
                                }
                                className="py-2 px-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[11px] font-bold transition shadow-xs flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer"
                              >
                                <span>Book Now</span>
                                <ArrowRight className="w-3 h-3 shrink-0" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Sticky Side-by-Side Comparison Bar */}
      {compareIds.length > 0 && (
        <div className="fixed bottom-20 lg:bottom-5 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-2xl rounded-2xl bg-[#172554]/95 backdrop-blur-md text-white px-4 py-3 shadow-2xl border border-purple-400/30 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#7C3AED] flex items-center justify-center shrink-0">
              <Scale className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-extrabold truncate">
                {comparedPackages.map((p: any) => p.name).join(" vs ")}
              </p>
              <p className="text-[10px] text-purple-200">
                {compareIds.length}/3 packages selected ({calculatorGuests} guests)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-purple-100 text-xs font-bold transition cursor-pointer"
              title="Clear comparison"
            >
              <X className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              className="px-4 py-2 rounded-xl bg-[#F5B942] hover:bg-[#eab308] text-[#172554] text-xs font-extrabold shadow transition cursor-pointer"
            >
              Compare Side-by-Side ({compareIds.length}/3)
            </button>
          </div>
        </div>
      )}

      <PackageCompareModal
        open={compareOpen}
        onOpenChange={setCompareOpen}
        packages={comparedPackages}
        guestCount={calculatorGuests}
        onRemove={(id) =>
          setCompareIds((prev) => {
            const next = prev.filter((item) => item !== id);
            if (next.length === 0) setCompareOpen(false);
            return next;
          })
        }
        onBook={(pkgId, typeSlug) => openBookPackage(pkgId, typeSlug)}
      />

      {/* Interactive Dual-Mode Event Booking Wizard */}
      <CreateEventSheet
        open={wizardOpen}
        onOpenChange={setWizardOpen}
        initialMode={wizardMode}
        initialPackageId={wizardPackageId}
        initialEventTypeSlug={wizardEventTypeSlug}
        onCreated={(eventId) => {
          if (eventId) {
            router.push(`/dashboard/events/${eventId}`);
          } else {
            router.push("/dashboard");
          }
        }}
      />
    </div>
  );
}
