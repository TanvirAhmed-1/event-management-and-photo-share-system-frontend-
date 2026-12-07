"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  Crown,
  Sliders,
  Sparkles,
  Users,
  Wrench,
  Utensils,
  Heart,
  Cake,
  Briefcase,
  Gem,
  Star,
  Layers,
} from "lucide-react";
import { useGetAllEventPackagesQuery } from "@/redux/features/eventPackage/eventPackageApi";
import { useGetAllEventTypesQuery } from "@/redux/features/eventType/eventTypeApi";
import Container from "@/components/shared/Container";
import CreateEventSheet from "@/components/shared/CreateEventSheet";

export default function CuratedPackages() {
  const router = useRouter();
  const { data: packagesRes, isLoading } = useGetAllEventPackagesQuery();
  const { data: eventTypesRes } = useGetAllEventTypesQuery();

  const packages = useMemo(() => packagesRes?.data || [], [packagesRes]);
  const eventTypes = useMemo(() => eventTypesRes?.data || [], [eventTypesRes]);

  const [selectedCategory, setSelectedCategory] = useState<string>("all");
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
    if (selectedCategory === "all") return packages;
    return packages.filter(
      (pkg: any) => pkg.eventType?.slug === selectedCategory
    );
  }, [packages, selectedCategory]);

  // Group filtered packages by Event Category
  const groupedPackages = useMemo(() => {
    const map = new Map<
      string,
      { name: string; slug: string; displayOrder: number; items: any[] }
    >();
    for (const pkg of filteredPackages) {
      const slug = pkg.eventType?.slug || "general";
      const name = pkg.eventType?.name || "Celebration";
      const etMatch = eventTypes.find((et: any) => et.slug === slug);
      const order = etMatch?.displayOrder ?? 99;
      if (!map.has(slug)) {
        map.set(slug, { name, slug, displayOrder: order, items: [] });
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
      typeSlug || (selectedCategory !== "all" ? selectedCategory : undefined)
    );
    setWizardOpen(true);
  };

  return (
    <section className="w-full py-12 bg-[#FAF8FF] border-y border-purple-100/80">
      <Container className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#7C3AED] text-[11px] font-bold border border-purple-200/80 shadow-2xs mb-2">
              <Sparkles className="w-3 h-3" />
              <span>Category-Based Ready Packages &amp; Custom Builder</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#172554] tracking-tight">
              Curated Celebration{" "}
              <span className="text-[#7C3AED]">Packages</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-xl">
              Explore all-inclusive packages grouped by event category, or build your own custom package from individual services and catering dishes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => openCustomBuilder()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white border border-purple-200 hover:border-[#7C3AED] text-[#7C3AED] text-xs font-extrabold shadow-2xs transition"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Build Custom Package</span>
            </button>

            <Link
              href="/packages"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#7C3AED] hover:text-[#6D28D9] group"
            >
              <span>View All Packages ({packages.length})</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-extrabold transition whitespace-nowrap ${
              selectedCategory === "all"
                ? "bg-[#172554] text-white shadow-sm"
                : "bg-white text-slate-700 hover:bg-purple-50 hover:text-[#7C3AED] border border-slate-200"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>All Categories ({packages.length})</span>
          </button>

          {eventTypes.map((et: any) => {
            const Icon = getEventIcon(et.slug);
            const count = packages.filter(
              (p: any) => p.eventType?.slug === et.slug
            ).length;
            const isActive = selectedCategory === et.slug;
            return (
              <button
                key={et.id}
                type="button"
                onClick={() => setSelectedCategory(et.slug)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition whitespace-nowrap ${
                  isActive
                    ? "bg-[#7C3AED] text-white shadow-sm shadow-[#7C3AED]/20"
                    : "bg-white text-slate-700 hover:bg-purple-50 hover:text-[#7C3AED] border border-slate-200"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{et.name}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Category-Wise Packages Sections */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs"
              >
                <div className="w-full aspect-[16/10] bg-slate-200 animate-pulse" />
                <div className="p-5 space-y-2.5">
                  <div className="w-1/2 h-4 bg-slate-200 rounded animate-pulse" />
                  <div className="w-full h-3 bg-slate-100 rounded animate-pulse" />
                  <div className="w-full h-9 bg-slate-200 rounded-xl animate-pulse mt-3" />
                </div>
              </div>
            ))}
          </div>
        ) : groupedPackages.length === 0 ? null : (
          <div className="space-y-10">
            {groupedPackages.map((group) => {
              const GroupIcon = getEventIcon(group.slug);
              return (
                <div key={group.slug} className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5 border-b border-purple-200/60">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-purple-100 text-[#7C3AED] flex items-center justify-center">
                        <GroupIcon className="w-4 h-4" />
                      </div>
                      <h3 className="text-lg font-extrabold text-[#172554]">
                        {group.name} Packages
                      </h3>
                      <span className="px-2.5 py-0.5 rounded-full bg-white border border-purple-200 text-[#7C3AED] text-[11px] font-extrabold">
                        {group.items.length} Packages
                      </span>
                    </div>

                    <Link
                      href={`/events/${group.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-extrabold text-[#7C3AED] hover:text-[#6D28D9]"
                    >
                      <span>View {group.name} Hub</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {group.items.map((pkg: any) => {
                      const img =
                        pkg.coverImage ||
                        pkg.eventType?.imageUrl ||
                        "/images/categories/wedding.jpg";

                      return (
                        <div
                          key={pkg.id}
                          className={`group flex flex-col justify-between bg-white rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-1 ${
                            pkg.badge === "Most Popular" ||
                            pkg.badge === "3-Day Master Combo"
                              ? "ring-2 ring-[#7C3AED] shadow-xl shadow-[#7C3AED]/10 border border-purple-200"
                              : "border border-slate-200/80 shadow-xs hover:shadow-xl"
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
                              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />

                              <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/95 text-[#7C3AED] text-[10px] font-extrabold">
                                {pkg.eventType?.name || "Event"}
                              </span>

                              {pkg.badge && (
                                <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 max-w-[54%] px-2 py-0.5 rounded-full bg-[#F5B942] text-[#172554] text-[10px] font-extrabold shadow-md">
                                  <Crown className="w-3 h-3 shrink-0" />
                                  <span className="truncate">{pkg.badge}</span>
                                </span>
                              )}

                              <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-black/70 text-white text-[10px] font-bold">
                                <Users className="w-3 h-3 text-[#F5B942]" />
                                <span>{pkg.includedGuests} Guests Included</span>
                              </span>
                            </div>

                            <div className="p-4 space-y-2.5">
                              <div>
                                <h4 className="text-base font-extrabold text-[#172554] group-hover:text-[#7C3AED] transition-colors line-clamp-1">
                                  {pkg.name}
                                </h4>
                                {pkg.subtitle && (
                                  <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                                    {pkg.subtitle}
                                  </p>
                                )}
                              </div>

                              <div className="flex items-baseline justify-between py-2 border-y border-slate-100">
                                <div>
                                  <span className="text-lg font-extrabold text-[#7C3AED]">
                                    ৳{Number(pkg.basePrice).toLocaleString()}
                                  </span>
                                  <span className="text-[10px] text-slate-400 block">
                                    +৳{Number(pkg.pricePerPerson).toLocaleString()}/extra
                                  </span>
                                </div>
                                <div className="text-right text-[10px] font-semibold text-slate-600 space-y-0.5">
                                  <div className="inline-flex items-center gap-1">
                                    <Wrench className="w-3 h-3 text-[#7C3AED]" />
                                    <span>
                                      {pkg.includedServiceIds?.length || 0} Services
                                    </span>
                                  </div>
                                  <div className="flex items-center justify-end gap-1 text-amber-700">
                                    <Utensils className="w-3 h-3" />
                                    <span>
                                      {pkg.includedFoodItemIds?.length || 0} Dishes
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <ul className="space-y-1 text-xs text-slate-600">
                                {(pkg.features || []).slice(0, 3).map((feat: string, i: number) => (
                                  <li key={i} className="flex items-center gap-1.5">
                                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                    <span className="truncate">{feat}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          <div className="px-4 pb-4 pt-2 border-t border-slate-100 grid grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              onClick={() => openCustomBuilder(pkg.eventType?.slug)}
                              className="py-2 px-2.5 rounded-xl border border-slate-200 hover:border-[#7C3AED] text-slate-700 hover:text-[#7C3AED] text-[11px] font-bold transition flex items-center justify-center gap-1"
                            >
                              <Sliders className="w-3 h-3" />
                              <span>Custom</span>
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                openBookPackage(pkg.id, pkg.eventType?.slug)
                              }
                              className="py-2 px-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[11px] font-bold transition shadow-xs flex items-center justify-center gap-1"
                            >
                              <span>Book Now</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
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
      </Container>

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
    </section>
  );
}
