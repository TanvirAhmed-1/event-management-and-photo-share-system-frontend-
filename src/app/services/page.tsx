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
  X,
  Sliders,
  ScanFace,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import Container from "@/components/shared/Container";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

function ServicesExplorer() {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get("cat") || "all";
  const initialQuery = searchParams.get("q") || "";

  const { data: servicesRes, isLoading } = useGetAllServicesQuery();
  const { data: categoriesRes } = useGetAllCategoriesQuery();
  const { data: foodRes } = useGetAllFoodItemsQuery();

  const [selectedCat, setSelectedCat] = useState(initialCat);
  const [selectedPricingModel, setSelectedPricingModel] = useState("ALL");
  const [sortBy, setSortBy] = useState<"FEATURED" | "PRICE_ASC" | "PRICE_DESC" | "NAME_ASC">(
    "FEATURED"
  );
  const [onlyAiReady, setOnlyAiReady] = useState(false);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedTierByService, setSelectedTierByService] = useState<Record<string, number>>({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const catParam = searchParams.get("cat");
    const qParam = searchParams.get("q");
    if (catParam) setSelectedCat(catParam);
    if (qParam !== null) setSearchQuery(qParam);
  }, [searchParams]);

  const services = useMemo(
    () => (servicesRes?.data || []).filter((s: any) => s.isActive !== false),
    [servicesRes]
  );
  const categories = categoriesRes?.data || [];
  const foodItems = foodRes?.data || [];

  const totalTiers = useMemo(
    () =>
      services.reduce(
        (sum: number, s: any) => sum + (Array.isArray(s.packages) ? s.packages.length : 0),
        0
      ),
    [services]
  );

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
        return { label: "Per Guest", color: "bg-amber-50 text-amber-800 border-amber-200" };
      case "PER_HOUR":
        return { label: "Hourly Rate", color: "bg-sky-50 text-sky-800 border-sky-200" };
      case "PER_DAY":
        return { label: "Per Day", color: "bg-emerald-50 text-emerald-800 border-emerald-200" };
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

  const getStartingPrice = (srv: any) => {
    const pkgs: any[] = Array.isArray(srv.packages) ? srv.packages : [];
    if (pkgs.length > 0) {
      return Math.min(...pkgs.map((p: any) => Number(p.price || 0)));
    }
    return Number(srv.basePrice || 0);
  };

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = services.filter((s: any) => {
      const catSlug = s.category?.slug || "";
      const matchesCat =
        !selectedCat ||
        selectedCat === "all" ||
        catSlug === selectedCat ||
        s.slug === selectedCat;
      const matchesModel =
        selectedPricingModel === "ALL" || s.pricingModel === selectedPricingModel;
      const isAi =
        s.aiPhotoShareMode === "INCLUDED" || s.aiPhotoShareMode === "ADDON";
      const matchesAi = !onlyAiReady || isAi;
      const matchesSearch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        (s.description || "").toLowerCase().includes(q) ||
        (s.category?.name || "").toLowerCase().includes(q);
      return matchesCat && matchesModel && matchesAi && matchesSearch;
    });

    if (sortBy === "PRICE_ASC") {
      return [...list].sort((a, b) => getStartingPrice(a) - getStartingPrice(b));
    }
    if (sortBy === "PRICE_DESC") {
      return [...list].sort((a, b) => getStartingPrice(b) - getStartingPrice(a));
    }
    if (sortBy === "NAME_ASC") {
      return [...list].sort((a, b) => String(a.name).localeCompare(String(b.name)));
    }
    return list;
  }, [services, selectedCat, selectedPricingModel, onlyAiReady, searchQuery, sortBy]);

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
    { key: "PER_PERSON", label: "Per Guest" },
    { key: "PER_DAY", label: "Per Day" },
    { key: "PER_HOUR", label: "Per Hour" },
  ];

  const hasActiveFilters =
    selectedCat !== "all" ||
    selectedPricingModel !== "ALL" ||
    onlyAiReady ||
    searchQuery.trim().length > 0 ||
    sortBy !== "FEATURED";

  const resetAllFilters = () => {
    setSelectedCat("all");
    setSelectedPricingModel("ALL");
    setOnlyAiReady(false);
    setSortBy("FEATURED");
    setSearchQuery("");
  };

  const activeCategoryName =
    categories.find((c: any) => c.slug === selectedCat)?.name || selectedCat;

  const renderServiceCard = (s: any) => {
    const rawImg = Array.isArray(s.images)
      ? s.images.find((u: unknown) => typeof u === "string" && u.trim().length > 0)
      : typeof s.images === "string"
      ? s.images.split(/[\s,]+/).find((u: string) => u.trim().length > 0)
      : s.coverImage;
    const fallbackImg = getFallbackImage(s.category?.slug);
    const primaryImg =
      typeof rawImg === "string" && rawImg.trim().length > 0 ? rawImg.trim() : fallbackImg;
    const img = failedImages[s.id] ? fallbackImg : primaryImg;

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
    const dailyStock = Number(s.dailyStock ?? 3);
    const isZeroStock = dailyStock <= 0;

    return (
      <div
        key={s.id}
        className="group flex flex-col bg-white rounded-2xl overflow-hidden border border-slate-200/85 shadow-xs hover:shadow-xl hover:border-purple-200 transition-all duration-300 hover:-translate-y-0.5"
      >
        <div className="relative w-full aspect-[4/3] bg-slate-100 overflow-hidden">
          <Image
            src={img}
            alt={s.name}
            fill
            unoptimized
            onError={() =>
              setFailedImages((prev) => (prev[s.id] ? prev : { ...prev, [s.id]: true }))
            }
            className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent pointer-events-none" />

          <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-white text-[10px] font-bold max-w-[150px] truncate">
            {s.category?.name || "Curated"}
          </span>

          {(s.aiPhotoShareMode === "INCLUDED" || s.aiPhotoShareMode === "ADDON") && (
            <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/95 text-[#7C3AED] text-[10px] font-extrabold shadow-xs">
              <Sparkles className="w-3 h-3" />
              <span>AI Ready</span>
            </span>
          )}

          <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between gap-1.5">
            <span
              className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold border backdrop-blur-md ${modelBadge.color}`}
            >
              {modelBadge.label}
            </span>
            {pkgs.length > 1 && (
              <span className="px-2 py-0.5 rounded-md bg-black/70 text-white text-[10px] font-bold backdrop-blur-md tabular-nums truncate">
                ৳{minTierPrice.toLocaleString()} – ৳{maxTierPrice.toLocaleString()}
              </span>
            )}
          </div>
        </div>

        <div className="p-3.5 sm:p-4 flex flex-col justify-between flex-grow space-y-2.5">
          <div>
            <h3 className="text-sm sm:text-[15px] font-extrabold text-[#172554] group-hover:text-[#7C3AED] transition-colors line-clamp-1">
              {s.name}
            </h3>

            {s.description && (
              <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-snug">
                {s.description}
              </p>
            )}

            {/* Tier Selector */}
            {pkgs.length > 0 && (
              <div className="mt-2.5 pt-2.5 border-t border-slate-100 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                    Price Tiers ({pkgs.length})
                  </span>
                </div>

                <div
                  className={`grid gap-1.5 ${
                    pkgs.length === 1
                      ? "grid-cols-1"
                      : pkgs.length === 2
                        ? "grid-cols-2"
                        : "grid-cols-3"
                  }`}
                >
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
                        className={`px-2 py-1.5 rounded-xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? "bg-purple-50/90 border-[#7C3AED] text-[#172554] ring-1 ring-[#7C3AED]/30 shadow-2xs"
                            : "bg-slate-50/80 border-slate-200/80 text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        <div className="text-[9px] font-bold text-slate-400 truncate">
                          {tierLabel}
                        </div>
                        <div
                          className={`text-[11px] font-extrabold truncate tabular-nums ${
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
                  <div className="p-2.5 rounded-xl bg-slate-50/90 border border-slate-100 space-y-1">
                    <div className="text-xs font-extrabold text-[#172554] truncate">
                      {activePkg.name}
                    </div>
                    {Array.isArray(activePkg.features) && activePkg.features.length > 0 && (
                      <ul className="space-y-0.5 pt-0.5">
                        {activePkg.features.slice(0, 3).map((feat: string, fIdx: number) => (
                          <li
                            key={fIdx}
                            className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600"
                          >
                            <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                            <span className="line-clamp-1">{feat}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="text-[9px] text-slate-400 font-bold uppercase block">
                {activePkg ? "Selected Tier" : "Starting"}
              </span>
              <span className="text-sm sm:text-base font-black text-[#7C3AED] tabular-nums truncate block">
                {priceLabel}
              </span>
              <span
                className={`inline-block mt-0.5 text-[10px] font-bold tabular-nums ${
                  isZeroStock ? "text-rose-600" : "text-emerald-700"
                }`}
              >
                {isZeroStock ? "Out of Stock" : `${dailyStock} slots/day available`}
              </span>
            </div>

            {isZeroStock ? (
              <button
                type="button"
                disabled
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-100 text-rose-700 text-xs font-bold cursor-not-allowed whitespace-nowrap shrink-0"
              >
                <span>Out of Stock</span>
              </button>
            ) : (
              <Link
                href="/events/new"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold transition shadow-xs whitespace-nowrap shrink-0"
              >
                <span>Book Tier</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full bg-[#F8FAFC] min-h-[80vh] pb-16">
      {/* Senior Split Page Header */}
      <div className="w-full bg-white border-b border-slate-200/80 py-7 lg:py-8">
        <Container className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-2xl">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#172554] tracking-tight">
              Services &amp; Transparent Price Tiers
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Browse category-wise photography, lighting, catering, venues, and AI cloud storage with Starter, Premium, and Royal tiers.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-bold text-[#172554] tabular-nums">
              <span>{services.length} Services</span>
              <span className="text-slate-300">&bull;</span>
              <span>{totalTiers} Tiers</span>
              <span className="text-slate-300">&bull;</span>
              <span>{categories.length} Categories</span>
            </div>

            <Link
              href="/events/new"
              className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs sm:text-sm font-extrabold shadow-md shadow-[#7C3AED]/20 transition whitespace-nowrap"
            >
              <Sliders className="w-4 h-4" />
              <span>Build Custom Event</span>
            </Link>
          </div>
        </Container>
      </div>

      <Container className="pt-7 lg:pt-8 space-y-8">
        {/* User-Friendly Filter & Search Workbench */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/85 shadow-xs space-y-4">
          {/* Row 1: Search + Shadcn Select Filters + AI Ready Toggle */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search photography, lighting, Kacchi, venue..."
                className="pl-10 pr-9 h-11 text-sm rounded-xl bg-slate-50 border-slate-200 focus:bg-white"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search query"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full hover:bg-slate-200/70 text-slate-500 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="md:col-span-3">
              <Select value={selectedPricingModel} onValueChange={setSelectedPricingModel}>
                <SelectTrigger className="w-full h-11 rounded-xl bg-slate-50 border-slate-200 text-sm font-semibold text-[#172554]">
                  <SelectValue placeholder="All Price Bases" />
                </SelectTrigger>
                <SelectContent>
                  {pricingModels.map((pm) => (
                    <SelectItem key={pm.key} value={pm.key}>
                      {pm.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="md:col-span-2">
              <Select
                value={sortBy}
                onValueChange={(v) => setSortBy(v as typeof sortBy)}
              >
                <SelectTrigger className="w-full h-11 rounded-xl bg-slate-50 border-slate-200 text-sm font-semibold text-[#172554]">
                  <SelectValue placeholder="Sort: Featured" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="FEATURED">Sort: Featured</SelectItem>
                  <SelectItem value="PRICE_ASC">Price: Low to High</SelectItem>
                  <SelectItem value="PRICE_DESC">Price: High to Low</SelectItem>
                  <SelectItem value="NAME_ASC">Name: A to Z</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="md:col-span-2">
              <button
                type="button"
                onClick={() => setOnlyAiReady((prev) => !prev)}
                className={`w-full h-11 px-3 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  onlyAiReady
                    ? "bg-purple-50 border-[#7C3AED] text-[#7C3AED] ring-1 ring-[#7C3AED]/20"
                    : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-purple-50/50"
                }`}
              >
                <ScanFace className="w-4 h-4 shrink-0" />
                <span>AI Photo Ready</span>
              </button>
            </div>
          </div>

          {/* Row 2: Wrapped Category Pills (Zero Horizontal Clipping) */}
          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setSelectedCat("all")}
              className={`inline-flex items-center gap-2 min-h-[38px] px-3.5 rounded-xl text-xs font-extrabold transition whitespace-nowrap cursor-pointer ${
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
                  className={`inline-flex items-center gap-2 min-h-[38px] px-3.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                    isActive
                      ? "bg-[#7C3AED] text-white shadow-sm shadow-[#7C3AED]/20"
                      : "bg-slate-50 text-slate-700 hover:bg-purple-50 hover:text-[#7C3AED] border border-slate-200"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{cat.name}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold tabular-nums ${
                      isActive ? "bg-white/20 text-white" : "bg-white text-slate-600"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Row 3: Live Results & Removable Active Filter Chips */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
            <div className="font-semibold text-slate-500 tabular-nums">
              Showing <strong className="text-[#172554]">{filtered.length}</strong> of{" "}
              <strong className="text-[#172554]">{services.length}</strong> services
            </div>

            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-1.5">
                {selectedCat !== "all" && (
                  <button
                    type="button"
                    onClick={() => setSelectedCat("all")}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-50 text-[#7C3AED] border border-purple-200 font-bold cursor-pointer"
                  >
                    <span>Category: {activeCategoryName}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
                {selectedPricingModel !== "ALL" && (
                  <button
                    type="button"
                    onClick={() => setSelectedPricingModel("ALL")}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-50 text-[#7C3AED] border border-purple-200 font-bold cursor-pointer"
                  >
                    <span>
                      {pricingModels.find((p) => p.key === selectedPricingModel)?.label}
                    </span>
                    <X className="w-3 h-3" />
                  </button>
                )}
                {onlyAiReady && (
                  <button
                    type="button"
                    onClick={() => setOnlyAiReady(false)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-50 text-[#7C3AED] border border-purple-200 font-bold cursor-pointer"
                  >
                    <span>AI Photo Ready</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
                {searchQuery.trim() && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200 font-bold cursor-pointer"
                  >
                    <span>&ldquo;{searchQuery.trim()}&rdquo;</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="px-2.5 py-1 rounded-full text-rose-600 hover:bg-rose-50 font-extrabold cursor-pointer"
                >
                  Reset all
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 4-Column Category-Wise Services Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((idx) => (
              <div
                key={idx}
                className="flex flex-col bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs"
              >
                <div className="w-full aspect-[4/3] bg-slate-200 animate-pulse" />
                <div className="p-4 space-y-3">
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
          <div className="text-center py-14 bg-white rounded-2xl border border-dashed border-slate-200 p-8 max-w-lg mx-auto space-y-3">
            <Wrench className="w-9 h-9 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-[#172554]">No services match your active filters</p>
            <p className="text-xs text-slate-500">
              Try clearing your search keyword or switching back to all categories.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="min-h-[40px] px-5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold transition cursor-pointer"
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
                      <div className="w-10 h-10 rounded-xl bg-purple-100 border border-purple-200 text-[#7C3AED] flex items-center justify-center shadow-2xs">
                        <GroupIcon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2.5">
                          <h2 className="text-xl font-extrabold text-[#172554]">
                            {group.name}
                          </h2>
                          <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-[#7C3AED] border border-purple-200 text-xs font-extrabold tabular-nums">
                            {group.items.length} Services
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Select Starter, Premium, or Royal on any card to compare deliverables
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {group.items.map((s: any) => renderServiceCard(s))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Per-Plate Individual Catering Dishes Section (4-Column Aligned) */}
        {(selectedCat === "all" || selectedCat === "food-catering") && foodItems.length > 0 && (
          <div className="pt-8 border-t border-slate-200 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 border border-amber-200 text-amber-700 flex items-center justify-center">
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
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7C3AED] hover:text-[#6D28D9] whitespace-nowrap"
              >
                <span>Open Full Food Catalog</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {foodItems.map((dish: any) => {
                const rawDishImg = Array.isArray(dish.images)
                  ? dish.images.find((u: unknown) => typeof u === "string" && u.trim().length > 0)
                  : typeof dish.images === "string"
                    ? dish.images.split(/[\s,]+/).find((u: string) => u.trim().length > 0)
                    : dish.coverImage;
                const fallbackDishImg = "/images/services/live-coffee-tea-bar.jpg";
                const primaryDishImg =
                  typeof rawDishImg === "string" && rawDishImg.trim().length > 0
                    ? rawDishImg.trim()
                    : fallbackDishImg;
                const dishKey = `dish-${dish.id}`;
                const dishImg = failedImages[dishKey] ? fallbackDishImg : primaryDishImg;

                return (
                  <div
                    key={dish.id}
                    className="group bg-white rounded-2xl overflow-hidden border border-slate-200/85 shadow-xs hover:shadow-xl hover:border-amber-200 transition-all duration-300 hover:-translate-y-0.5 flex flex-col justify-between"
                  >
                    <div className="relative w-full aspect-[4/3] bg-slate-100 overflow-hidden">
                      <Image
                        src={dishImg}
                        alt={dish.name}
                        fill
                        unoptimized
                        onError={() =>
                          setFailedImages((prev) =>
                            prev[dishKey] ? prev : { ...prev, [dishKey]: true }
                          )
                        }
                        className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent pointer-events-none" />
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-white text-[10px] font-bold max-w-[150px] truncate">
                        {dish.category?.name || "Catering"}
                      </span>
                      <span className="absolute bottom-2 left-2.5 px-2 py-0.5 rounded-md bg-amber-50/95 text-amber-800 border border-amber-200 text-[10px] font-extrabold backdrop-blur-md">
                        Per Plate
                      </span>
                    </div>
                    <div className="p-3.5 sm:p-4 space-y-2.5 flex-grow flex flex-col justify-between">
                      <div>
                        <h4 className="text-sm font-extrabold text-[#172554] group-hover:text-[#7C3AED] transition-colors line-clamp-1">
                          {dish.name}
                        </h4>
                        <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-snug">
                          {dish.description || "Freshly prepared halal event catering dish."}
                        </p>
                      </div>
                      <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <span className="text-[9px] font-bold uppercase text-slate-400 block">
                            Per Guest
                          </span>
                          <span className="text-sm font-black text-[#7C3AED] tabular-nums truncate block">
                            ৳{Number(dish.pricePerPerson || 0).toLocaleString()}/person
                          </span>
                        </div>
                        <Link
                          href="/events/new"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-[#7C3AED] border border-amber-200 hover:border-[#7C3AED] text-amber-800 hover:text-white text-[11px] font-extrabold transition whitespace-nowrap shrink-0"
                        >
                          <span>+ Add Dish</span>
                        </Link>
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
  );
}

export default function ServicesPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-xs text-slate-400">Loading services...</div>}>
      <ServicesExplorer />
    </Suspense>
  );
}
