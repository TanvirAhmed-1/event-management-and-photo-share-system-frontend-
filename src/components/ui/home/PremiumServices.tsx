"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Sparkles,
  Check,
  ScanFace,
  Zap,
  ShieldCheck,
  Crown,
  Camera,
  UtensilsCrossed,
  Lightbulb,
  HardDrive,
  Palette,
  Building2,
  HeartHandshake,
  Music,
  Layers,
  Tag,
} from "lucide-react";
import {
  useGetAllServicesQuery,
  useGetAllCategoriesQuery,
} from "@/redux/features/serviceCatalog/serviceCatalogApi";
import Container from "@/components/shared/Container";

export default function PremiumServices() {
  const { data: response, isLoading } = useGetAllServicesQuery();
  const { data: catResponse } = useGetAllCategoriesQuery();

  const services = (response?.data || []).filter((s: any) => s.isActive !== false);
  const categories = catResponse?.data || [];

  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedPricingModel, setSelectedPricingModel] = useState<string>("ALL");
  const [selectedTierByService, setSelectedTierByService] = useState<Record<string, number>>({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const getFallbackImage = (catSlug?: string) => {
    const s = (catSlug || "").toLowerCase();
    if (s.includes("food") || s.includes("cater")) return "/images/services/live-coffee-tea-bar.jpg";
    if (s.includes("light") || s.includes("sound")) return "/images/services/led-wall-livestream.jpg";
    if (s.includes("storage") || s.includes("cloud")) return "/images/services/digital-rsvp-hub.jpg";
    if (s.includes("beauty") || s.includes("makeup")) return "/images/services/groom-sherwani-styling.jpg";
    if (s.includes("entertain")) return "/images/services/kids-carnival-magic.jpg";
    if (s.includes("decor") || s.includes("stage")) return "/images/categories/engagement.jpg";
    if (s.includes("venue")) return "/images/categories/corporate.jpg";
    return "/images/categories/wedding.jpg";
  };

  const formatPricing = (price: number | string, model: string, unitLabel?: string | null) => {
    const num = Number(price || 0);
    const formatted = `৳${num.toLocaleString()}`;
    switch (model) {
      case "PER_PERSON":
        return `${formatted}/person`;
      case "PER_HOUR":
        return `${formatted}/hr`;
      case "PER_DAY":
        return `${formatted}/day`;
      default:
        return unitLabel ? `${formatted} (${unitLabel})` : formatted;
    }
  };

  const getPricingModelBadge = (model: string) => {
    switch (model) {
      case "PER_PERSON":
        return { label: "Per Person Rate", color: "bg-amber-50 text-amber-700 border-amber-200" };
      case "PER_HOUR":
        return { label: "Hourly Rate", color: "bg-sky-50 text-sky-700 border-sky-200" };
      case "PER_DAY":
        return { label: "Per Day Rate", color: "bg-emerald-50 text-emerald-700 border-emerald-200" };
      default:
        return { label: "Fixed Package", color: "bg-purple-50 text-[#7C3AED] border-purple-200" };
    }
  };

  const getCategoryIcon = (slug: string) => {
    const s = (slug || "").toLowerCase();
    if (s.includes("food") || s.includes("cater")) return UtensilsCrossed;
    if (s.includes("light") || s.includes("sound")) return Lightbulb;
    if (s.includes("storage") || s.includes("cloud")) return HardDrive;
    if (s.includes("photo") || s.includes("video")) return Camera;
    if (s.includes("decor") || s.includes("stage")) return Palette;
    if (s.includes("venue")) return Building2;
    if (s.includes("beauty") || s.includes("makeup")) return HeartHandshake;
    if (s.includes("entertain") || s.includes("music")) return Music;
    return Layers;
  };

  const filteredServices = useMemo(() => {
    return services.filter((s: any) => {
      const catSlug = s.category?.slug || "uncategorized";
      const matchCat = selectedCategory === "all" || catSlug === selectedCategory;
      const matchPriceModel =
        selectedPricingModel === "ALL" || s.pricingModel === selectedPricingModel;
      return matchCat && matchPriceModel;
    });
  }, [services, selectedCategory, selectedPricingModel]);

  const groupedByCategory = useMemo(() => {
    const map = new Map<
      string,
      {
        id: string;
        name: string;
        slug: string;
        displayOrder: number;
        items: any[];
      }
    >();

    for (const srv of filteredServices) {
      const catSlug = srv.category?.slug || "general";
      const catName = srv.category?.name || "Curated Services";
      const catId = srv.category?.id || "general";
      const order = srv.category?.displayOrder ?? 99;

      if (!map.has(catSlug)) {
        map.set(catSlug, {
          id: catId,
          name: catName,
          slug: catSlug,
          displayOrder: order,
          items: [],
        });
      }
      map.get(catSlug)!.items.push(srv);
    }

    return Array.from(map.values()).sort((a, b) => a.displayOrder - b.displayOrder);
  }, [filteredServices]);

  const pricingModels = [
    { key: "ALL", label: "All Price Bases" },
    { key: "FIXED", label: "Fixed Package" },
    { key: "PER_PERSON", label: "Per Guest (Food & Buffet)" },
    { key: "PER_DAY", label: "Per Day (Light, Sound & Cinema)" },
    { key: "PER_HOUR", label: "Per Hour (Kiosk, Booth & DJ)" },
  ];

  const renderServiceCard = (item: any, idx: number) => {
    const rawImg = Array.isArray(item.images)
      ? item.images.find((u: unknown) => typeof u === "string" && u.trim().length > 0)
      : typeof item.images === "string"
        ? item.images.split(/[\s,]+/).find((u: string) => u.trim().length > 0)
        : item.coverImage;
    const fallbackSrc = getFallbackImage(item.category?.slug);
    const primarySrc =
      typeof rawImg === "string" && rawImg.trim().length > 0 ? rawImg.trim() : fallbackSrc;
    const imageSrc = failedImages[item.id] ? fallbackSrc : primarySrc;

    const categoryName = item.category?.name || "Curated Service";
    const pkgs: any[] = Array.isArray(item.packages) ? item.packages : [];
    const activeTierIdx = selectedTierByService[item.id] ?? 0;
    const activePkg = pkgs[activeTierIdx] || null;

    const effectivePrice = activePkg ? activePkg.price : item.basePrice;
    const effectiveModel = activePkg ? activePkg.pricingModel : item.pricingModel;
    const priceLabel = formatPricing(effectivePrice, effectiveModel, item.unitLabel);
    const modelBadge = getPricingModelBadge(effectiveModel);

    const minTierPrice =
      pkgs.length > 0
        ? Math.min(...pkgs.map((p: any) => Number(p.price || 0)))
        : Number(item.basePrice || 0);
    const maxTierPrice =
      pkgs.length > 0
        ? Math.max(...pkgs.map((p: any) => Number(p.price || 0)))
        : Number(item.basePrice || 0);

    return (
      <div
        key={item.id}
        className="group flex flex-col bg-white rounded-2xl overflow-hidden border border-slate-200/85 shadow-xs hover:shadow-lg hover:border-purple-200 transition-all duration-300 hover:-translate-y-0.5"
        style={{ animationDelay: `${idx * 50}ms` }}
      >
        {/* Image & Floating Badges */}
        <div className="relative w-full aspect-[16/10] bg-slate-100 overflow-hidden">
          <Image
            src={imageSrc}
            alt={item.name}
            fill
            unoptimized
            onError={() =>
              setFailedImages((prev) => (prev[item.id] ? prev : { ...prev, [item.id]: true }))
            }
            className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent pointer-events-none" />

          <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-black/65 backdrop-blur-md text-white text-[10px] font-bold max-w-[160px] truncate">
            {categoryName}
          </span>

          <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1.5">
            <span
              className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold border backdrop-blur-md ${modelBadge.color}`}
            >
              {modelBadge.label}
            </span>
            {pkgs.length > 1 && (
              <span className="px-2 py-0.5 rounded-md bg-black/70 text-white text-[10px] font-bold backdrop-blur-md truncate">
                ৳{minTierPrice.toLocaleString()} – ৳{maxTierPrice.toLocaleString()}
              </span>
            )}
          </div>
        </div>

        {/* Card Content */}
        <div className="p-4 flex flex-col justify-between flex-grow space-y-2.5">
          <div>
            <div className="flex items-start justify-between gap-1.5">
              <h3 className="text-sm sm:text-[15px] font-extrabold text-[#172554] group-hover:text-[#7C3AED] transition-colors line-clamp-1">
                {item.name}
              </h3>
              {item.aiPhotoShareMode === "INCLUDED" || item.aiPhotoShareMode === "ADDON" ? (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-purple-50 text-[#7C3AED] text-[9px] font-extrabold border border-purple-200 shrink-0">
                  <Sparkles className="w-2.5 h-2.5" />
                  <span>AI Ready</span>
                </span>
              ) : null}
            </div>

            <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
              {item.description ||
                "Verified professional event service with flexible package tiers."}
            </p>

            {/* Interactive Price Tier Selector */}
            {pkgs.length > 0 && (
              <div className="mt-2.5 pt-2.5 border-t border-slate-100 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                    Package Tier ({pkgs.length})
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-1">
                  {pkgs.slice(0, 3).map((pkg: any, pIdx: number) => {
                    const isSelected = activeTierIdx === pIdx;
                    const tierShortLabels = ["Starter", "Premium", "Royal"];
                    const tierLabel = tierShortLabels[pIdx] || `Tier ${pIdx + 1}`;
                    return (
                      <button
                        key={pkg.id || pIdx}
                        type="button"
                        onClick={() =>
                          setSelectedTierByService((prev) => ({
                            ...prev,
                            [item.id]: pIdx,
                          }))
                        }
                        className={`px-1.5 py-1.5 rounded-lg border text-left transition-all cursor-pointer ${
                          isSelected
                            ? "bg-purple-50/90 border-[#7C3AED] text-[#172554] ring-1 ring-[#7C3AED]/30 shadow-2xs"
                            : "bg-slate-50/80 border-slate-200/80 text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        <div className="text-[9px] font-bold text-slate-400 truncate">
                          {tierLabel}
                        </div>
                        <div
                          className={`text-[11px] font-extrabold truncate ${
                            isSelected ? "text-[#7C3AED]" : "text-[#172554]"
                          }`}
                        >
                          ৳{Number(pkg.price || 0).toLocaleString()}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {activePkg && (
                  <div className="p-2 rounded-lg bg-slate-50/90 border border-slate-100 space-y-1">
                    <div className="text-[11px] font-extrabold text-[#172554] truncate">
                      {activePkg.name}
                    </div>
                    {Array.isArray(activePkg.features) && activePkg.features.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {activePkg.features.slice(0, 2).map((feat: string, fIdx: number) => (
                          <span
                            key={fIdx}
                            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white border border-slate-200/80 text-[10px] font-semibold text-slate-600 max-w-full truncate"
                          >
                            <Check className="w-2.5 h-2.5 text-emerald-600 shrink-0" />
                            <span className="truncate">{feat}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Card Footer: Selected Price + Book Action */}
          <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="block text-[9px] font-bold uppercase text-slate-400">
                {activePkg ? "Selected Tier" : "Starting Price"}
              </span>
              <p className="text-xs sm:text-sm font-black text-[#7C3AED] truncate">{priceLabel}</p>
            </div>

            <Link
              href={`/services?cat=${encodeURIComponent(item.category?.slug || "all")}&q=${encodeURIComponent(item.name)}`}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold transition shadow-xs shrink-0 whitespace-nowrap"
            >
              <span>Book Service</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section className="w-full pt-12 lg:pt-14 bg-[#F8FAFC]">
      <Container className="pb-12 lg:pb-14">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100/80 text-[#7C3AED] text-[11px] font-extrabold mb-2.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Category-Wise Marketplace &amp; Flexible Pricing</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#172554] tracking-tight">
              Our Premium Services
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
              Explore food &amp; catering buffets, architectural lighting, AI cloud photo storage, photography, stages, and venues — each with multiple price tiers.
            </p>
          </div>

          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#7C3AED] text-xs sm:text-sm font-bold text-[#7C3AED] hover:text-[#6D28D9] shadow-2xs group shrink-0 transition"
          >
            <span>Explore Full Service Catalog ({services.length})</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Category Filter Tabs */}
        <div className="space-y-2.5 mb-6">
          <div className="flex items-center gap-2 overflow-x-auto pb-1.5 no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-extrabold transition whitespace-nowrap cursor-pointer ${
                selectedCategory === "all"
                  ? "bg-[#172554] text-white shadow-md shadow-[#172554]/15"
                  : "bg-white text-slate-700 hover:bg-purple-50 hover:text-[#7C3AED] border border-slate-200/90"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>All Categories ({services.length})</span>
            </button>

            {categories.map((cat: any) => {
              const Icon = getCategoryIcon(cat.slug);
              const count = services.filter((s: any) => s.category?.slug === cat.slug).length;
              const isActive = selectedCategory === cat.slug;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.slug)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                    isActive
                      ? "bg-[#7C3AED] text-white shadow-md shadow-[#7C3AED]/25"
                      : "bg-white text-slate-700 hover:bg-purple-50 hover:text-[#7C3AED] border border-slate-200/90"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{cat.name}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                      isActive ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Price Base Filter Bar */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider mr-1">
              <Tag className="w-3 h-3 text-[#7C3AED]" />
              Price Base:
            </span>
            {pricingModels.map((pm) => {
              const isActive = selectedPricingModel === pm.key;
              return (
                <button
                  key={pm.key}
                  type="button"
                  onClick={() => setSelectedPricingModel(pm.key)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition cursor-pointer ${
                    isActive
                      ? "bg-purple-100 text-[#7C3AED] border border-[#7C3AED]/40"
                      : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
                  }`}
                >
                  {pm.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Category-Wise Service Sections */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((idx) => (
              <div
                key={idx}
                className="flex flex-col bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs"
              >
                <div className="relative w-full aspect-[16/10] bg-slate-200 animate-pulse" />
                <div className="p-4 space-y-2.5">
                  <div className="w-3/4 h-4 rounded-md bg-slate-200 animate-pulse" />
                  <div className="w-1/2 h-3 rounded-md bg-slate-200/70 animate-pulse" />
                  <div className="grid grid-cols-3 gap-1.5 pt-1.5">
                    <div className="h-9 rounded-lg bg-slate-100 animate-pulse" />
                    <div className="h-9 rounded-lg bg-slate-100 animate-pulse" />
                    <div className="h-9 rounded-lg bg-slate-100 animate-pulse" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : groupedByCategory.length === 0 ? (
          <div className="text-center py-10 rounded-2xl bg-white border border-dashed border-slate-200 p-6">
            <Sparkles className="w-9 h-9 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-700">
              No services found for this filter combination
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("all");
                setSelectedPricingModel("ALL");
              }}
              className="mt-3 px-4 py-2 rounded-xl bg-purple-50 text-[#7C3AED] text-xs font-bold hover:bg-purple-100 transition"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {groupedByCategory.map((group) => {
              const GroupIcon = getCategoryIcon(group.slug);
              return (
                <div key={group.slug} className="space-y-3">
                  {/* Category Group Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/80">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-purple-100/80 border border-purple-200 text-[#7C3AED] flex items-center justify-center shadow-2xs">
                        <GroupIcon className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base sm:text-lg font-extrabold text-[#172554]">
                            {group.name}
                          </h3>
                          <span className="px-2 py-0.5 rounded-full bg-slate-200/70 text-[#172554] text-[10px] font-extrabold">
                            {group.items.length} Services
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          Compare starter, premium &amp; royal price tiers for {group.name.toLowerCase()}
                        </p>
                      </div>
                    </div>

                    <Link
                      href={`/services?cat=${encodeURIComponent(group.slug)}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#7C3AED] hover:text-[#6D28D9]"
                    >
                      <span>View All {group.name}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  {/* Services Cards in this Category */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {group.items.map((item: any, idx: number) =>
                      renderServiceCard(item, idx)
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </Container>

      {/* Bottom Full-Width AI Spotlight Banner */}
      <div className="w-full bg-[#172554] text-white border-y border-white/10 py-10 lg:py-12">
        <Container>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl space-y-2.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#F5B942] text-[11px] font-bold border border-white/15">
                <Crown className="w-3.5 h-3.5" />
                <span>AI Face-Match Photo Cloud + Custom Event Builder</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white leading-tight">
                Combine Any Service Tier into Your Custom Event Package
              </h3>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                Pick your preferred Food &amp; Catering per-plate menu, Lighting &amp; Sound rig, and AI Photo Storage vault in our interactive event builder with instant live budget calculation.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-100">
                <span className="inline-flex items-center gap-1.5">
                  <ScanFace className="w-4 h-4 text-[#F5B942]" />
                  <span>2-Second AI Guest Selfie Match</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-[#F5B942]" />
                  <span>3 Price Tiers Per Service</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#F5B942]" />
                  <span>Edit Your Booking Anytime</span>
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/events/new"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs sm:text-sm font-bold shadow-lg shadow-[#7C3AED]/30 transition-all whitespace-nowrap"
              >
                <span>Build Custom Event</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/services"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs sm:text-sm font-bold transition-all whitespace-nowrap"
              >
                <span>Browse All Services</span>
              </Link>
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
}
