"use client";

import React, { useState, useMemo, Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import {
  useGetAllServicesQuery,
  useGetAllCategoriesQuery,
} from "@/redux/features/serviceCatalog/serviceCatalogApi";
import { useGetAllFoodItemsQuery } from "@/redux/features/food/foodApi";
import {
  Search,
  Star,
  ArrowRight,
  Wrench,
  Sparkles,
  Check,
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
import Link from "next/link";
import Image from "next/image";
import { Input } from "@/components/ui/input";

function ServicesExplorer() {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get("cat") || "all";
  const initialQuery = searchParams.get("q") || "";

  const { data: servicesRes, isLoading } = useGetAllServicesQuery();
  const { data: categoriesRes } = useGetAllCategoriesQuery();
  const { data: foodRes } = useGetAllFoodItemsQuery();

  const [selectedCat, setSelectedCat] = useState(initialCat);
  const [selectedPricingModel, setSelectedPricingModel] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedTierByService, setSelectedTierByService] = useState<Record<string, number>>({});

  useEffect(() => {
    const catParam = searchParams.get("cat");
    const qParam = searchParams.get("q");
    if (catParam) setSelectedCat(catParam);
    if (qParam !== null) setSearchQuery(qParam);
  }, [searchParams]);

  const services = servicesRes?.data || [];
  const categories = categoriesRes?.data || [];
  const foodItems = foodRes?.data || [];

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

  const filtered = useMemo(() => {
    return services.filter((s: any) => {
      const catSlug = s.category?.slug || "";
      const matchesCat =
        !selectedCat ||
        selectedCat === "all" ||
        catSlug === selectedCat ||
        s.slug === selectedCat;
      const matchesModel =
        selectedPricingModel === "ALL" || s.pricingModel === selectedPricingModel;
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        (s.description || "").toLowerCase().includes(q) ||
        (s.category?.name || "").toLowerCase().includes(q);
      return matchesCat && matchesModel && matchesSearch;
    });
  }, [services, selectedCat, selectedPricingModel, searchQuery]);

  // Group filtered services category-wise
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

    for (const srv of filtered) {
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
  }, [filtered]);

  const pricingModels = [
    { key: "ALL", label: "All Price Bases" },
    { key: "FIXED", label: "Fixed Package" },
    { key: "PER_PERSON", label: "Per Guest (Food & Buffet)" },
    { key: "PER_DAY", label: "Per Day (Light, Sound & Cinema)" },
    { key: "PER_HOUR", label: "Per Hour (Kiosk, Booth & DJ)" },
  ];

  const renderServiceCard = (s: any, idx: number) => {
    const img =
      (Array.isArray(s.images) && s.images[0]) ||
      (typeof s.images === "string" ? s.images.split(" ")[0] : null) ||
      s.coverImage ||
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=600&auto=format&fit=crop";

    const pkgs: any[] = Array.isArray(s.packages) ? s.packages : [];
    const activeTierIdx = selectedTierByService[s.id] ?? 0;
    const activePkg = pkgs[activeTierIdx] || null;

    const effectivePrice = activePkg ? activePkg.price : s.basePrice;
    const effectiveModel = activePkg ? activePkg.pricingModel : s.pricingModel;
    const priceLabel = formatPricing(effectivePrice, effectiveModel, s.unitLabel);
    const modelBadge = getPricingModelBadge(effectiveModel);

    const minTierPrice =
      pkgs.length > 0
        ? Math.min(...pkgs.map((p: any) => Number(p.price || 0)))
        : Number(s.basePrice || 0);
    const maxTierPrice =
      pkgs.length > 0
        ? Math.max(...pkgs.map((p: any) => Number(p.price || 0)))
        : Number(s.basePrice || 0);

    return (
      <div
        key={s.id}
        className="group flex flex-col bg-white rounded-3xl overflow-hidden border border-slate-200/85 shadow-xs hover:shadow-xl hover:border-purple-200 transition-all duration-300 hover:-translate-y-1"
        style={{ animationDelay: `${idx * 50}ms` }}
      >
        <div className="relative w-full aspect-[16/10] bg-slate-100 overflow-hidden">
          <Image
            src={img}
            alt={s.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 768px) 100vw, 360px"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md text-white text-[10px] font-bold">
            {s.category?.name || "Curated"}
          </span>
          <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/95 text-[10px] font-extrabold text-[#172554] shadow-xs">
            <Star className="w-3 h-3 text-[#F5B942] fill-[#F5B942]" />
            <span>4.9</span>
          </div>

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

        <div className="p-5 flex flex-col justify-between flex-grow space-y-4">
          <div>
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-base font-extrabold text-[#172554] group-hover:text-[#7C3AED] transition-colors line-clamp-1">
                {s.name}
              </h3>
              {(s.aiPhotoShareMode === "INCLUDED" || s.aiPhotoShareMode === "ADDON") && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-50 text-[#7C3AED] text-[9px] font-extrabold border border-purple-200 shrink-0">
                  <Sparkles className="w-2.5 h-2.5" />
                  <span>AI Photo Ready</span>
                </span>
              )}
            </div>

            {s.description && (
              <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
                {s.description}
              </p>
            )}

            {/* Tier Selector */}
            {pkgs.length > 0 && (
              <div className="mt-3.5 pt-3 border-t border-slate-100 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                    Choose Price Tier ({pkgs.length} Tiers)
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
                            [s.id]: pIdx,
                          }))
                        }
                        className={`px-2.5 py-1.5 rounded-xl border text-left transition-all ${
                          isSelected
                            ? "bg-purple-50/90 border-[#7C3AED] text-[#172554] ring-1 ring-[#7C3AED]/30 shadow-2xs"
                            : "bg-slate-50/80 border-slate-200/80 text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        <div className="text-[9px] font-bold text-slate-400 truncate">
                          {tierLabel}
                        </div>
                        <div
                          className={`text-xs font-extrabold truncate ${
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
                  <div className="p-3 rounded-2xl bg-slate-50/90 border border-slate-100 space-y-1.5">
                    <div className="text-xs font-extrabold text-[#172554]">
                      {activePkg.name}
                    </div>
                    {activePkg.description && (
                      <p className="text-[11px] text-slate-500 line-clamp-1">
                        {activePkg.description}
                      </p>
                    )}
                    {Array.isArray(activePkg.features) && activePkg.features.length > 0 && (
                      <ul className="space-y-1 pt-1">
                        {activePkg.features.map((feat: string, fIdx: number) => (
                          <li
                            key={fIdx}
                            className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600"
                          >
                            <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                            <span className="truncate">{feat}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
            <div>
              <span className="text-[9px] text-slate-400 font-bold uppercase block">
                {activePkg ? "Selected Tier Rate" : "Starting"}
              </span>
              <span className="text-base font-black text-[#7C3AED]">
                {priceLabel}
              </span>
            </div>

            <Link
              href={`/dashboard?service=${s.id}`}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold transition shadow-xs"
            >
              <span>Book This Tier</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full py-10 lg:py-16 bg-[#F8FAFC] min-h-[80vh]">
      <div className="mx-auto max-w-[1340px] px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-purple-50 text-[#7C3AED] text-xs font-bold border border-purple-200 mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Category-Wise Eventora Service Marketplace</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#172554] tracking-tight">
            Our Premium Services &amp; Price Tiers
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed">
            Browse category-wise services including Royal Food &amp; Catering, Architectural &amp; Concert Lighting, AI Cloud Photo Storage, Photography, Stage Decoration, and VIP Hospitality — each with Starter, Premium, and Royal price tiers.
          </p>
        </div>

        {/* Search, Category Tabs & Price Base Filters */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="w-full md:max-w-md relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search food, lighting, photo storage, stage, venue..."
                className="pl-10 pr-4 h-10 text-xs rounded-2xl bg-slate-50 border-slate-200"
              />
            </div>

            {/* Price Base Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider mr-1">
                <Tag className="w-3 h-3 text-[#7C3AED]" />
                Price Base:
              </span>
              {pricingModels.map((pm) => (
                <button
                  key={pm.key}
                  type="button"
                  onClick={() => setSelectedPricingModel(pm.key)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition ${
                    selectedPricingModel === pm.key
                      ? "bg-purple-100 text-[#7C3AED] border border-[#7C3AED]/40"
                      : "bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200"
                  }`}
                >
                  {pm.label}
                </button>
              ))}
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pt-2 border-t border-slate-100 no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedCat("all")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-extrabold transition whitespace-nowrap ${
                selectedCat === "all"
                  ? "bg-[#172554] text-white shadow-sm"
                  : "bg-slate-50 text-slate-700 hover:bg-purple-50 hover:text-[#7C3AED] border border-slate-200"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>All Categories ({services.length})</span>
            </button>
            {categories.map((cat: any) => {
              const Icon = getCategoryIcon(cat.slug);
              const count = services.filter((s: any) => s.category?.slug === cat.slug).length;
              const isActive = selectedCat === cat.slug;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCat(cat.slug)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition whitespace-nowrap ${
                    isActive
                      ? "bg-[#7C3AED] text-white shadow-sm shadow-[#7C3AED]/20"
                      : "bg-slate-50 text-slate-700 hover:bg-purple-50 hover:text-[#7C3AED] border border-slate-200"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{cat.name}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                      isActive ? "bg-white/20 text-white" : "bg-white text-slate-600"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Category-Wise Services Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className="flex flex-col bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-xs"
              >
                <div className="w-full aspect-[16/10] bg-slate-200 animate-pulse" />
                <div className="p-5 space-y-3">
                  <div className="w-3/4 h-4 rounded bg-slate-200 animate-pulse" />
                  <div className="w-1/2 h-3 rounded bg-slate-100 animate-pulse" />
                  <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
                    <div className="w-20 h-4 rounded bg-slate-200 animate-pulse" />
                    <div className="w-24 h-8 rounded-xl bg-slate-200 animate-pulse" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : groupedByCategory.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-slate-200 p-8 max-w-lg mx-auto space-y-3">
            <Wrench className="w-9 h-9 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-[#172554]">No services match your filter</p>
            <button
              type="button"
              onClick={() => {
                setSelectedCat("all");
                setSelectedPricingModel("ALL");
                setSearchQuery("");
              }}
              className="px-4 py-2 rounded-xl bg-purple-50 text-[#7C3AED] text-xs font-bold hover:bg-purple-100 transition"
            >
              Show All Services
            </button>
          </div>
        ) : (
          <div className="space-y-12">
            {groupedByCategory.map((group) => {
              const GroupIcon = getCategoryIcon(group.slug);
              return (
                <div key={group.slug} className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-purple-100 border border-purple-200 text-[#7C3AED] flex items-center justify-center shadow-2xs">
                        <GroupIcon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2.5">
                          <h2 className="text-xl font-extrabold text-[#172554]">
                            {group.name}
                          </h2>
                          <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-[#7C3AED] border border-purple-200 text-xs font-extrabold">
                            {group.items.length} Services
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Select a price tier on any card below to inspect included deliverables
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {group.items.map((s: any, idx: number) =>
                      renderServiceCard(s, idx)
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Per-Plate Individual Catering Dishes Section */}
        {(selectedCat === "all" || selectedCat === "food-catering") && foodItems.length > 0 && (
          <div className="pt-8 border-t border-slate-200 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-amber-100 border border-amber-200 text-amber-700 flex items-center justify-center">
                  <UtensilsCrossed className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-[#172554]">
                    Custom Per-Plate Food &amp; Catering Menu ({foodItems.length} Dishes)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Mix and match individual dishes charged per guest alongside our buffet catering packages
                  </p>
                </div>
              </div>
              <Link
                href="/food"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7C3AED] hover:text-[#6D28D9]"
              >
                <span>Open Full Food Catalog</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {foodItems.map((dish: any) => {
                const dishImg =
                  (Array.isArray(dish.images) && dish.images[0]) ||
                  dish.coverImage ||
                  "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?q=80&w=600&auto=format&fit=crop";
                return (
                  <div
                    key={dish.id}
                    className="bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-2xs hover:shadow-md transition flex flex-col justify-between"
                  >
                    <div className="relative w-full aspect-[4/3] bg-slate-100">
                      <Image
                        src={dishImg}
                        alt={dish.name}
                        fill
                        className="object-cover"
                        sizes="240px"
                      />
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/65 text-white text-[9px] font-bold">
                        {dish.category?.name || "Catering"}
                      </span>
                    </div>
                    <div className="p-3.5 space-y-2 flex-grow flex flex-col justify-between">
                      <div>
                        <h4 className="text-xs font-extrabold text-[#172554] line-clamp-1">
                          {dish.name}
                        </h4>
                        <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">
                          {dish.description}
                        </p>
                      </div>
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-xs font-black text-[#7C3AED]">
                          ৳{Number(dish.pricePerPerson || 0).toLocaleString()}/guest
                        </span>
                        <Link
                          href="/dashboard"
                          className="text-[11px] font-bold text-[#172554] hover:text-[#7C3AED]"
                        >
                          + Add
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ServicesPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-xs text-slate-400">Loading services...</div>}>
      <ServicesExplorer />
    </Suspense>
  );
}
