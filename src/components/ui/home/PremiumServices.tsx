"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Star,
  ArrowRight,
  Sparkles,
<<<<<<< Updated upstream
=======
  Check,
>>>>>>> Stashed changes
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

const SERVICE_FALLBACK_IMAGES: Record<string, string> = {
  photography: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=600&auto=format&fit=crop",
  decoration: "https://images.unsplash.com/photo-1478146896981-b80fe463b330?q=80&w=600&auto=format&fit=crop",
  catering: "https://images.unsplash.com/photo-1555244162-803834f70033?q=80&w=600&auto=format&fit=crop",
  videography: "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?q=80&w=600&auto=format&fit=crop",
  sound: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=600&auto=format&fit=crop",
  venue: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?q=80&w=600&auto=format&fit=crop",
};

export default function PremiumServices() {
  const { data: response, isLoading } = useGetAllServicesQuery();
<<<<<<< Updated upstream
  const services = (response?.data || []).filter((s: any) => s.isActive !== false);

  const getFallbackImage = (slug: string) => {
    const key = Object.keys(SERVICE_FALLBACK_IMAGES).find((k) => slug?.includes(k));
    return key ? SERVICE_FALLBACK_IMAGES[key] : SERVICE_FALLBACK_IMAGES.photography;
  };

  const formatPricing = (price: number | string, model: string) => {
=======
  const { data: catResponse } = useGetAllCategoriesQuery();

  const services = response?.data || [];
  const categories = catResponse?.data || [];

  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedPricingModel, setSelectedPricingModel] = useState<string>("ALL");
  // Track selected package tier index per service ID
  const [selectedTierByService, setSelectedTierByService] = useState<Record<string, number>>({});

  // Helper to format price + pricing model
  const formatPricing = (price: number | string, model: string, unitLabel?: string | null) => {
>>>>>>> Stashed changes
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

  // Filter services by pricing model & category
  const filteredServices = useMemo(() => {
    return services.filter((s: any) => {
      const catSlug = s.category?.slug || "uncategorized";
      const matchCat = selectedCategory === "all" || catSlug === selectedCategory;
      const matchPriceModel =
        selectedPricingModel === "ALL" || s.pricingModel === selectedPricingModel;
      return matchCat && matchPriceModel;
    });
  }, [services, selectedCategory, selectedPricingModel]);

  // Group filtered services by category for category-wise presentation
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
    const imageSrc =
      (Array.isArray(item.images) && item.images.length > 0
        ? item.images[0]
        : typeof item.images === "string"
          ? item.images.split(" ")[0]
          : item.coverImage) ||
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=600&auto=format&fit=crop";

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
        className="group flex flex-col bg-white rounded-3xl overflow-hidden border border-slate-200/85 shadow-xs hover:shadow-xl hover:border-purple-200 transition-all duration-300 hover:-translate-y-1"
        style={{ animationDelay: `${idx * 50}ms` }}
      >
        {/* Image & Floating Badges */}
        <div className="relative w-full aspect-[16/10] bg-slate-100 overflow-hidden">
          <Image
            src={imageSrc}
            alt={item.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 768px) 100vw, 360px"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />

          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md text-white text-[10px] font-bold max-w-[160px] truncate">
            {categoryName}
          </span>

          <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/95 backdrop-blur-xs text-[10px] font-extrabold text-[#172554] shadow-xs">
            <Star className="w-3 h-3 text-[#F5B942] fill-[#F5B942]" />
            <span>4.9</span>
          </div>

          {/* Bottom overlay: Price range + Model badge */}
          <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2">
            <span
              className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold border backdrop-blur-md ${modelBadge.color}`}
            >
              {modelBadge.label}
            </span>
            {pkgs.length > 1 && (
              <span className="px-2 py-0.5 rounded-md bg-black/70 text-white text-[10px] font-bold backdrop-blur-md">
                ৳{minTierPrice.toLocaleString()} – ৳{maxTierPrice.toLocaleString()}
              </span>
            )}
          </div>
        </div>

        {/* Card Content */}
        <div className="p-4 sm:p-5 flex flex-col justify-between flex-grow space-y-3.5">
          <div>
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-sm sm:text-base font-extrabold text-[#172554] group-hover:text-[#7C3AED] transition-colors line-clamp-1">
                {item.name}
              </h3>
              {item.aiPhotoShareMode === "INCLUDED" || item.aiPhotoShareMode === "ADDON" ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-50 text-[#7C3AED] text-[9px] font-extrabold border border-purple-200 shrink-0">
                  <Sparkles className="w-2.5 h-2.5" />
                  <span>AI Ready</span>
                </span>
              ) : null}
            </div>

            <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
              {item.description ||
                "Verified professional event service with flexible package tiers."}
            </p>

            {/* Interactive Price Tier Selector (Different Price Bases / Tiers) */}
            {pkgs.length > 0 && (
              <div className="mt-3 pt-3 border-t border-slate-100 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                    Select Package Tier ({pkgs.length} Options)
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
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
                        className={`px-2 py-1.5 rounded-xl border text-left transition-all ${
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

                {/* Selected Tier Title & Features Preview */}
                {activePkg && (
                  <div className="p-2.5 rounded-xl bg-slate-50/90 border border-slate-100 space-y-1.5">
                    <div className="text-[11px] font-extrabold text-[#172554] truncate">
                      {activePkg.name}
                    </div>
                    {Array.isArray(activePkg.features) && activePkg.features.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {activePkg.features.slice(0, 2).map((feat: string, fIdx: number) => (
                          <span
                            key={fIdx}
                            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white border border-slate-200/80 text-[9px] font-semibold text-slate-600 max-w-full truncate"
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
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
            <div>
              <span className="block text-[9px] font-bold uppercase text-slate-400">
                {activePkg ? "Selected Tier Price" : "Starting Price"}
              </span>
              <p className="text-sm font-black text-[#7C3AED]">{priceLabel}</p>
            </div>

            <Link
              href={`/services?cat=${encodeURIComponent(item.category?.slug || "all")}&q=${encodeURIComponent(item.name)}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold transition shadow-xs"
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
    <section className="w-full py-12 bg-[#F8FAFC]">
      <Container>
<<<<<<< Updated upstream
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
=======
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
>>>>>>> Stashed changes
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

<<<<<<< Updated upstream
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Services Cards Grid (8 cols) */}
          <div className="lg:col-span-8">
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5">
                {[1, 2, 3, 4, 5, 6].map((idx) => (
                  <div
                    key={idx}
                    className="h-56 rounded-3xl bg-white border border-slate-200/80 animate-pulse"
                  />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5">
                {services.slice(0, 6).map((item: any) => {
                  const imgUrl = item.images?.[0] || getFallbackImage(item.slug);
                  const priceLabel = formatPricing(item.basePrice, item.pricingModel);

                  return (
                    <Link
                      key={item.id}
                      href={`/events/new?service=${item.id}`}
                      className="group flex flex-col bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-xs hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                    >
                      <div className="relative w-full aspect-[4/3] bg-slate-100 overflow-hidden">
                        <Image
                          src={imgUrl}
                          alt={item.name}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                          sizes="(max-width: 768px) 50vw, 250px"
                        />
                        <div className="absolute top-2.5 right-2.5 flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/95 backdrop-blur-xs text-[10px] font-bold text-slate-800 shadow-xs">
                          <Star className="w-3 h-3 text-[#F5B942] fill-[#F5B942]" />
                          <span>4.9</span>
                        </div>
                      </div>

                      <div className="p-4 flex flex-col justify-between flex-grow">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-extrabold text-[#172554] group-hover:text-[#7C3AED] transition-colors truncate">
                              {item.name}
                            </h3>
                            <span className="text-[10px] text-slate-400 font-medium shrink-0">
                              Active
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                            {item.description || "Premium professional service with on-time delivery guarantee."}
                          </p>
                          {item.aiPhotoShareMode === "ADDON" && (
                            <div className="mt-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-purple-50 text-[#7C3AED] text-[10px] font-bold border border-purple-100">
                              <Sparkles className="w-2.5 h-2.5" />
                              <span>AI Photo Share Ready</span>
                            </div>
                          )}
                        </div>

                        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                          <p className="text-xs font-extrabold text-[#172554]">{priceLabel}</p>
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#7C3AED] group-hover:translate-x-1 transition-transform">
                            <span>Book</span>
                            <ArrowRight className="w-3 h-3" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Column: Dark-Violet AI Spotlight Bento Card (4 cols) */}
          <div className="lg:col-span-4 flex flex-col justify-between p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-[#172554] via-[#1E1B4B] to-[#4C1D95] text-white relative overflow-hidden shadow-2xl border border-white/10">
            <div className="absolute -top-16 -right-16 w-56 h-56 bg-[#7C3AED]/40 rounded-full blur-3xl pointer-events-none" />
=======
        {/* Category Filter Tabs */}
        <div className="space-y-3 mb-8">
          <div className="flex items-center gap-2 overflow-x-auto pb-1.5 no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-extrabold transition whitespace-nowrap ${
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
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition whitespace-nowrap ${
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
                  className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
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
>>>>>>> Stashed changes

        {/* Category-Wise Service Sections */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className="flex flex-col bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-xs"
              >
                <div className="relative w-full aspect-[16/10] bg-slate-200 animate-pulse" />
                <div className="p-5 space-y-3">
                  <div className="w-3/4 h-4 rounded-md bg-slate-200 animate-pulse" />
                  <div className="w-1/2 h-3 rounded-md bg-slate-200/70 animate-pulse" />
                  <div className="grid grid-cols-3 gap-2 pt-2">
                    <div className="h-10 rounded-xl bg-slate-100 animate-pulse" />
                    <div className="h-10 rounded-xl bg-slate-100 animate-pulse" />
                    <div className="h-10 rounded-xl bg-slate-100 animate-pulse" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : groupedByCategory.length === 0 ? (
          <div className="text-center py-14 rounded-3xl bg-white border border-dashed border-slate-200 p-8">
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
          <div className="space-y-10">
            {groupedByCategory.map((group) => {
              const GroupIcon = getCategoryIcon(group.slug);
              return (
                <div key={group.slug} className="space-y-4">
                  {/* Category Group Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200/80">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-purple-100/80 border border-purple-200 text-[#7C3AED] flex items-center justify-center shadow-2xs">
                        <GroupIcon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-lg sm:text-xl font-extrabold text-[#172554]">
                            {group.name}
                          </h3>
                          <span className="px-2.5 py-0.5 rounded-full bg-slate-200/70 text-[#172554] text-[11px] font-extrabold">
                            {group.items.length} Services
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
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
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {group.items.map((item: any, idx: number) =>
                      renderServiceCard(item, idx)
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Bottom Horizontal AI Spotlight Banner */}
        <div className="mt-12 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-[#172554] via-[#1E1B4B] to-[#4C1D95] text-white relative overflow-hidden shadow-xl border border-white/10">
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-[#7C3AED]/35 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl space-y-2.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-[#F5B942] text-[11px] font-bold border border-white/15">
                <Crown className="w-3.5 h-3.5" />
                <span>AI Face-Match Photo Cloud + Custom Event Builder</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white leading-tight">
                Combine Any Service Tier into Your Custom Event Package
              </h3>
              <p className="text-xs sm:text-sm text-purple-200/90 leading-relaxed">
                Pick your preferred Food &amp; Catering per-plate menu, Lighting &amp; Sound rig, and AI Photo Storage vault in our interactive event builder with instant live budget calculation.
              </p>
<<<<<<< Updated upstream

              <div className="mt-6 space-y-3">
                <div className="flex items-center gap-3 text-xs text-white/90">
                  <div className="w-6 h-6 rounded-lg bg-[#7C3AED]/30 border border-[#7C3AED]/50 flex items-center justify-center shrink-0">
                    <ScanFace className="w-3.5 h-3.5 text-[#F5B942]" />
                  </div>
                  <span>Instant guest face identification</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-white/90">
                  <div className="w-6 h-6 rounded-lg bg-[#7C3AED]/30 border border-[#7C3AED]/50 flex items-center justify-center shrink-0">
                    <Zap className="w-3.5 h-3.5 text-[#F5B942]" />
                  </div>
                  <span>Streaming high-speed ZIP downloads</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-white/90">
                  <div className="w-6 h-6 rounded-lg bg-[#7C3AED]/30 border border-[#7C3AED]/50 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#F5B942]" />
                  </div>
                  <span>End-to-end encrypted guest privacy</span>
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-8 pt-5 border-t border-white/15 flex flex-col gap-4">
              <Link
                href="/guest"
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-2xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold shadow-lg shadow-[#7C3AED]/30 hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                <span>Explore AI Photo Share</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <div className="text-center text-[11px] text-purple-200">
                Over 120,000+ guest photos matched
              </div>
=======
              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-white/90">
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
                href="/services"
                className="inline-flex items-center justify-center gap-2 py-3 px-6 rounded-2xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs sm:text-sm font-bold shadow-lg shadow-[#7C3AED]/30 transition-all"
              >
                <span>Browse All Services</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center gap-2 py-3 px-5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs sm:text-sm font-bold transition-all"
              >
                <span>Build Custom Event</span>
              </Link>
>>>>>>> Stashed changes
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
