"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useGetAllEventTypesQuery } from "@/redux/features/eventType/eventTypeApi";
import { useGetAllEventPackagesQuery } from "@/redux/features/eventPackage/eventPackageApi";
import {
  useGetAllServicesQuery,
  useGetAllCategoriesQuery,
} from "@/redux/features/serviceCatalog/serviceCatalogApi";
import { useGetAllFoodItemsQuery } from "@/redux/features/food/foodApi";
import {
  Search,
  Calendar,
  Users,
  ArrowRight,
  Sparkles,
  Layers,
  Check,
  Crown,
  Sliders,
  Wrench,
  Utensils,
  Camera,
  UtensilsCrossed,
  Lightbulb,
  HardDrive,
  Palette,
  Building2,
  HeartHandshake,
  Music,
  Star,
  Calculator,
  Package,
} from "lucide-react";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import Container from "@/components/shared/Container";
import CreateEventSheet from "@/components/shared/CreateEventSheet";
import { useGetPlatformSettingsQuery } from "@/redux/features/settings/settingsApi";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function EventsExplorer({ initialTypeSlug }: { initialTypeSlug?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawType = initialTypeSlug || searchParams.get("type") || "all";
  const normalizedInitialType =
    rawType === "corporate"
      ? "corporate-event"
      : rawType === "others"
      ? "all"
      : rawType;
  const initialCity =
    searchParams.get("city") || searchParams.get("location") || "all";
  const initialDate = searchParams.get("date") || "";

  const { data: eventTypesRes, isLoading: typesLoading } =
    useGetAllEventTypesQuery();
  const { data: packagesRes, isLoading: packagesLoading } =
    useGetAllEventPackagesQuery();
  const { data: servicesRes, isLoading: servicesLoading } =
    useGetAllServicesQuery();
  const { data: categoriesRes } = useGetAllCategoriesQuery();
  const { data: foodRes } = useGetAllFoodItemsQuery();
  const { data: settingsRes } = useGetPlatformSettingsQuery();

  const cities: string[] = Array.isArray(settingsRes?.data?.serviceCities)
    ? settingsRes.data.serviceCities
    : [];

  const [selectedType, setSelectedType] = useState<string>(normalizedInitialType);
  const [selectedCity, setSelectedCity] = useState<string>(initialCity);
  const [selectedDate, setSelectedDate] = useState<string>(initialDate);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSlide, setActiveSlide] = useState<number>(0);
  const [activeSectionTab, setActiveSectionTab] = useState<
    "ALL" | "PACKAGES" | "SERVICES" | "CATERING"
  >("ALL");
  const [selectedServiceCat, setSelectedServiceCat] = useState<string>("all");
  const [selectedTierByService, setSelectedTierByService] = useState<
    Record<string, number>
  >({});
  const [calculatorGuests, setCalculatorGuests] = useState<number>(200);

  // Booking / Custom Builder Sheet state
  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizardMode, setWizardMode] = useState<"PACKAGE" | "CUSTOM">("PACKAGE");
  const [wizardPackageId, setWizardPackageId] = useState<string | undefined>(
    undefined
  );
  const [wizardEventTypeSlug, setWizardEventTypeSlug] = useState<
    string | undefined
  >(undefined);

  useEffect(() => {
    setSelectedType(normalizedInitialType);
    setActiveSlide(0);
  }, [normalizedInitialType]);

  useEffect(() => {
    setSelectedCity(initialCity);
  }, [initialCity]);

  useEffect(() => {
    setSelectedDate(initialDate);
  }, [initialDate]);

  const eventTypes = useMemo(() => eventTypesRes?.data || [], [eventTypesRes]);
  const allPackages = useMemo(() => packagesRes?.data || [], [packagesRes]);
  const allServices = useMemo(() => servicesRes?.data || [], [servicesRes]);
  const serviceCategories = useMemo(
    () => categoriesRes?.data || [],
    [categoriesRes]
  );
  const foodItems = useMemo(() => foodRes?.data || [], [foodRes]);

  const activeCategoryObj: any = useMemo(
    () => eventTypes.find((et: any) => et.slug === selectedType),
    [eventTypes, selectedType]
  );

  useEffect(() => {
    if (activeCategoryObj?.defaultGuests) {
      setCalculatorGuests(Number(activeCategoryObj.defaultGuests));
    } else if (selectedType === "wedding") {
      setCalculatorGuests(200);
    }
  }, [activeCategoryObj, selectedType]);

  // Filter Curated EventPackages by selected EventType slug
  const filteredPackages = useMemo(() => {
    return allPackages.filter((pkg: any) => {
      const pkgTypeSlug = pkg.eventType?.slug || "";
      const matchesType =
        !selectedType || selectedType === "all" || pkgTypeSlug === selectedType;
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        (pkg.name || "").toLowerCase().includes(q) ||
        (pkg.subtitle || "").toLowerCase().includes(q) ||
        (pkg.description || "").toLowerCase().includes(q) ||
        (pkg.badge || "").toLowerCase().includes(q);
      return matchesType && matchesSearch;
    });
  }, [allPackages, selectedType, searchQuery]);

  // Filter Services by search & service category
  const filteredServices = useMemo(() => {
    return allServices.filter((s: any) => {
      const catSlug = s.category?.slug || "";
      const matchesServiceCat =
        selectedServiceCat === "all" || catSlug === selectedServiceCat;
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        (s.name || "").toLowerCase().includes(q) ||
        (s.description || "").toLowerCase().includes(q) ||
        (s.category?.name || "").toLowerCase().includes(q);
      return matchesServiceCat && matchesSearch;
    });
  }, [allServices, selectedServiceCat, searchQuery]);

  // Group Services by Category
  const groupedServices = useMemo(() => {
    const map = new Map<
      string,
      { id: string; name: string; slug: string; displayOrder: number; items: any[] }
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

  const openBookPackage = (pkgId: string, typeSlug?: string) => {
    setWizardMode("PACKAGE");
    setWizardPackageId(pkgId);
    setWizardEventTypeSlug(
      typeSlug || (selectedType !== "all" ? selectedType : "wedding")
    );
    setWizardOpen(true);
  };

  const openCustomBuilder = (typeSlug?: string) => {
    setWizardMode("CUSTOM");
    setWizardPackageId(undefined);
    setWizardEventTypeSlug(
      typeSlug || (selectedType !== "all" ? selectedType : "wedding")
    );
    setWizardOpen(true);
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

  const formatPricing = (
    price: number | string,
    model: string,
    unitLabel?: string | null
  ) => {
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

  // Build category-aware hero content & background image slider
  const heroContent = useMemo(() => {
    const s = (selectedType || "all").toLowerCase();

    let localSlides = [
      "/images/hero/hero-seamless-1.jpg",
      "/images/categories/wedding.jpg",
      "/images/categories/birthday.jpg",
      "/images/categories/corporate.jpg",
      "/images/categories/concert.jpg",
    ];
    let badge = "All-in-One Event Marketplace • Ready Packages & Custom Builder";
    let title = "Explore Curated Events & Packages Across Bangladesh";
    let description =
      "Choose from ready-made celebration packages, customize individual services & catering tiers, and unlock instant AI guest photo galleries.";

    if (s.includes("wedding")) {
      localSlides = [
        "/images/categories/wedding.jpg",
        "/images/hero/hero-seamless-1.jpg",
        "/images/hero/hero-seamless-2.jpg",
      ];
      badge = "Wedding Celebrations • Nikah, Gaye Holud, Biye & Walima";
      title = "Luxury Weddings, Holud & Reception Galas";
      description =
        "Compare 6 all-inclusive Bangladeshi wedding packages (Nikah, Gaye Holud, Royal Wedding Gala, Walima, Mughal Palace & 3-Day Combo) or build your own custom wedding package.";
    } else if (s.includes("birthday")) {
      localSlides = [
        "/images/categories/birthday.jpg",
        "/images/hero/hero-eventora-2.jpg",
        "/images/categories/get-together.jpg",
      ];
      badge = "Birthday Parties • 3D Themes, Designer Cakes & Feast";
      title = "Themed Birthday Parties & Milestone Celebrations";
      description =
        activeCategoryObj?.description ||
        "Celebrate with designer cakes, 3D balloon arches, live entertainment, and instant AI selfie photo albums for every guest.";
    } else if (s.includes("get-together")) {
      localSlides = [
        "/images/categories/get-together.jpg",
        "/images/hero/hero-eventora-2.jpg",
        "/images/categories/birthday.jpg",
      ];
      badge = "Get Together • Family & Alumni Reunions";
      title = "Memorable Get-Togethers & Private Dinners";
      description =
        activeCategoryObj?.description ||
        "Host warm family reunions, alumni meetups, and outdoor BBQ festivities with curated catering and shared AI photo pools.";
    } else if (s.includes("corporate")) {
      localSlides = [
        "/images/categories/corporate.jpg",
        "/images/categories/concert.jpg",
        "/images/hero/hero-eventora-3.jpg",
      ];
      badge = "Corporate Events • Summits, Launches & Galas";
      title = "Executive Conferences, Launches & Corporate Galas";
      description =
        activeCategoryObj?.description ||
        "End-to-end corporate production, LED stage AV, executive hospitality, and instant branded AI photo delivery for attendees.";
    } else if (s.includes("engagement")) {
      localSlides = [
        "/images/hero/hero-seamless-2.jpg",
        "/images/categories/wedding.jpg",
        "/images/hero/hero-seamless-1.jpg",
      ];
      badge = "Engagement Ceremonies • Ring Exchange & Decor";
      title = "Romantic Engagement & Ring Exchange Ceremonies";
      description =
        activeCategoryObj?.description ||
        "Bespoke floral backdrops, candlelight ambiences, fine dining, and instant AI facial-recognition photo sharing.";
    } else if (s.includes("anniversary")) {
      localSlides = [
        "/images/hero/hero-seamless-1.jpg",
        "/images/hero/hero-seamless-2.jpg",
        "/images/categories/get-together.jpg",
      ];
      badge = "Anniversary Galas • Cherished Milestones";
      title = "Cherished Anniversary & Milestone Celebrations";
      description =
        activeCategoryObj?.description ||
        "Celebrate timeless love with vintage floral setups, acoustic music, gourmet dining, and AI memory albums.";
    } else if (activeCategoryObj) {
      badge = `${activeCategoryObj.name} • Verified Packages & Custom Builder`;
      title = `${activeCategoryObj.name} Packages, Services & Showcases`;
      description = activeCategoryObj.description || description;
    }

    const dynamicImages = [
      activeCategoryObj?.imageUrl,
      activeCategoryObj?.coverImage,
      ...filteredPackages.map((p: any) => p.coverImage),
    ].filter(Boolean) as string[];

    const slides = Array.from(new Set([...dynamicImages, ...localSlides])).slice(
      0,
      5
    );

    return {
      badge,
      title,
      description,
      slides,
    };
  }, [selectedType, activeCategoryObj, filteredPackages]);

  useEffect(() => {
    if (heroContent.slides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroContent.slides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [heroContent.slides.length]);

  const handleSelectCategory = (slug: string) => {
    setSelectedType(slug);
    setActiveSlide(0);
    if (initialTypeSlug) {
      if (slug === "all") {
        router.push("/events", { scroll: false });
      } else {
        router.push(`/events/${slug}`, { scroll: false });
      }
      return;
    }
    const params = new URLSearchParams(searchParams.toString());
    if (slug === "all") params.delete("type");
    else params.set("type", slug);
    const qs = params.toString();
    router.replace(`/events${qs ? `?${qs}` : ""}`, { scroll: false });
  };

  void typesLoading;
  void servicesLoading;

  const activeCategoryName =
    activeCategoryObj?.name || (selectedType === "all" ? "All Celebration" : "Wedding");
  const totalServiceTiers = allServices.reduce(
    (sum: number, s: any) => sum + (Array.isArray(s.packages) ? s.packages.length : 0),
    0
  );

  return (
    <div className="w-full bg-[#F8FAFC] min-h-[85vh] pb-16">
      {/* 1. Category-Aware Hero Banner */}
      <section className="relative w-full overflow-hidden bg-[#160D3A] text-white py-10 lg:py-14">
        <div className="absolute inset-0 z-0 select-none pointer-events-none">
          {heroContent.slides.map((src, idx) => (
            <div
              key={`${src}-${idx}`}
              className={`absolute inset-0 transition-all duration-1000 ease-out ${
                activeSlide === idx
                  ? "opacity-100 scale-100"
                  : "opacity-0 scale-105"
              }`}
            >
              <Image
                src={src}
                alt={heroContent.title}
                fill
                unoptimized
                priority={idx === 0}
                className="object-cover object-center"
                sizes="100vw"
              />
            </div>
          ))}
          <div className="absolute inset-0 bg-gradient-to-r from-[#120A33]/95 via-[#24125E]/85 to-[#120A33]/70" />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#120A33]/95 to-transparent" />
        </div>

        <Container className="relative z-10 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-[#F5B942] text-[11px] font-extrabold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{heroContent.badge}</span>
                </div>
              </div>

              <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-tight text-white">
                {heroContent.title}
              </h1>

              <p className="text-xs sm:text-sm text-purple-100/90 leading-relaxed max-w-xl">
                {heroContent.description}
              </p>

              {/* Quick Stats Row */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/15 text-xs font-bold text-white">
                  <Package className="w-3.5 h-3.5 text-[#F5B942]" />
                  <span>{filteredPackages.length} Ready Packages</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/15 text-xs font-bold text-white">
                  <Wrench className="w-3.5 h-3.5 text-[#F5B942]" />
                  <span>
                    {allServices.length} Services
                    {totalServiceTiers > 0 ? ` (${totalServiceTiers} Price Tiers)` : ""}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/15 text-xs font-bold text-white">
                  <Utensils className="w-3.5 h-3.5 text-[#F5B942]" />
                  <span>{foodItems.length} Royal Catering Dishes</span>
                </span>
                {activeCategoryObj && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/15 text-xs font-bold text-white">
                    <Users className="w-3.5 h-3.5 text-[#F5B942]" />
                    <span>
                      {activeCategoryObj.minGuests}–{activeCategoryObj.maxGuests} Guests
                    </span>
                  </span>
                )}
              </div>
            </div>

            {/* Instant Booking Action Buttons in Hero */}
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() =>
                  openCustomBuilder(
                    selectedType !== "all" ? selectedType : "wedding"
                  )
                }
                className="inline-flex items-center gap-2 min-h-[46px] px-5 rounded-xl bg-white hover:bg-purple-50 text-[#172554] text-xs sm:text-sm font-extrabold shadow-xl transition cursor-pointer whitespace-nowrap"
              >
                <Sliders className="w-4 h-4 text-[#7C3AED]" />
                <span>Build Custom {activeCategoryName} Package</span>
              </button>

              {filteredPackages[0] && (
                <button
                  type="button"
                  onClick={() =>
                    openBookPackage(
                      filteredPackages[0].id,
                      filteredPackages[0].eventType?.slug
                    )
                  }
                  className="inline-flex items-center gap-2 min-h-[46px] px-5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs sm:text-sm font-extrabold shadow-xl shadow-[#7C3AED]/30 transition cursor-pointer whitespace-nowrap"
                >
                  <span>Book Ready Package</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Search & Dynamic City Filter Bar */}
          <div className="w-full max-w-[780px] p-2 rounded-2xl bg-white/95 backdrop-blur-xl shadow-2xl border border-white/40 flex flex-col sm:flex-row items-center gap-2">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search wedding packages, Holud, Walima, Kacchi, lighting, venue..."
                className="pl-10 pr-4 h-11 text-sm rounded-xl bg-slate-50 border-slate-200 text-slate-800"
              />
            </div>

            <div className="w-full sm:w-48 shrink-0">
              <Select value={selectedCity} onValueChange={setSelectedCity}>
                <SelectTrigger className="h-11 rounded-xl bg-slate-50 border-slate-200 text-sm font-bold text-[#172554]">
                  <SelectValue placeholder="All Cities" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Cities</SelectItem>
                  {cities.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedDate && (
              <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-purple-50 border border-purple-200 text-xs font-bold text-[#7C3AED] shrink-0">
                <Calendar className="w-3.5 h-3.5" />
                <span>{selectedDate}</span>
                <button
                  type="button"
                  onClick={() => setSelectedDate("")}
                  className="hover:text-rose-600 ml-1 cursor-pointer"
                >
                  ✕
                </button>
              </span>
            )}
          </div>

          {/* Dynamic Category Filter Pills (Slug-Based) */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            <button
              type="button"
              onClick={() => handleSelectCategory("all")}
              className={`min-h-[38px] px-4 rounded-full text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                selectedType === "all"
                  ? "bg-white text-[#17123B] shadow-md"
                  : "bg-white/12 text-white/90 hover:bg-white/20 border border-white/20"
              }`}
            >
              All Categories
            </button>
            {eventTypes.map((et: any) => (
              <button
                key={et.id}
                type="button"
                onClick={() => handleSelectCategory(et.slug)}
                className={`min-h-[38px] px-4 rounded-full text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                  selectedType === et.slug
                    ? "bg-white text-[#17123B] shadow-md"
                    : "bg-white/12 text-white/90 hover:bg-white/20 border border-white/20"
                }`}
              >
                {et.name}
              </button>
            ))}
          </div>
        </Container>
      </section>

      {/* 2. Section Navigation Bar */}
      <div className="sticky top-20 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
        <Container className="py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {[
              { key: "ALL", label: "All-in-One Overview" },
              {
                key: "PACKAGES",
                label: `${activeCategoryName} Packages (${filteredPackages.length})`,
              },
              {
                key: "SERVICES",
                label: `Category-Wise Services (${filteredServices.length})`,
              },
              {
                key: "CATERING",
                label: `Food & Catering (${foodItems.length})`,
              },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveSectionTab(tab.key as any)}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition whitespace-nowrap ${
                  activeSectionTab === tab.key
                    ? "bg-[#7C3AED] text-white shadow-sm shadow-[#7C3AED]/20"
                    : "bg-slate-100/80 text-slate-600 hover:bg-purple-50 hover:text-[#7C3AED]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              openCustomBuilder(
                selectedType !== "all" ? selectedType : "wedding"
              )
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-50 hover:bg-[#7C3AED] text-[#7C3AED] hover:text-white border border-purple-200 text-xs font-extrabold transition"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Custom Package Builder</span>
          </button>
        </Container>
      </div>

      <Container className="pt-8 lg:pt-10 space-y-14">
        {/* =====================================================================
            SECTION A: CURATED PACKAGES + INTERACTIVE GUEST BUDGET CALCULATOR
           ===================================================================== */}
        {(activeSectionTab === "ALL" || activeSectionTab === "PACKAGES") && (
          <section className="space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 text-[#7C3AED] text-[11px] font-extrabold mb-2">
                  <Crown className="w-3.5 h-3.5" />
                  <span>Complete Ready-to-Book Celebration Packages</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#172554]">
                  {selectedType === "wedding"
                    ? "All Complete Wedding, Holud, Nikah & Walima Packages"
                    : `Curated ${activeCategoryName} Packages`}
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Adjust your expected guest count below to see instant live total cost for every package, or customize any package service.
                </p>
              </div>

              {/* Interactive Guest Count Budget Calculator */}
              <div className="p-3.5 rounded-2xl bg-white border border-purple-200/90 shadow-sm flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 text-xs font-extrabold text-[#172554]">
                  <Calculator className="w-4 h-4 text-[#7C3AED]" />
                  <span>Estimate for Guests:</span>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {[100, 150, 200, 300, 450, 600, 1000].map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setCalculatorGuests(g)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-extrabold transition ${
                        calculatorGuests === g
                          ? "bg-[#7C3AED] text-white shadow-2xs"
                          : "bg-slate-100 text-slate-700 hover:bg-purple-50 hover:text-[#7C3AED]"
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {packagesLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs"
                  >
                    <div className="w-full aspect-[4/3] bg-slate-200 animate-pulse" />
                    <div className="p-4 space-y-3">
                      <div className="w-2/3 h-5 bg-slate-200 rounded animate-pulse" />
                      <div className="w-full h-3 bg-slate-100 rounded animate-pulse" />
                      <div className="w-full h-10 bg-slate-200 rounded-xl animate-pulse mt-4" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredPackages.length === 0 ? (
              <div className="p-10 rounded-3xl bg-white border border-dashed border-slate-200 text-center space-y-3">
                <Package className="w-9 h-9 text-slate-300 mx-auto" />
                <p className="text-sm font-bold text-[#172554]">
                  No packages match your search query
                </p>
                <button
                  type="button"
                  onClick={() => openCustomBuilder()}
                  className="px-4 py-2 rounded-xl bg-[#7C3AED] text-white text-xs font-bold"
                >
                  Build Custom Package Instead
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {filteredPackages.map((pkg: any) => {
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
                  const estimatedForGuests =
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
                        <div className="relative w-full aspect-[4/3] bg-slate-100 overflow-hidden">
                          <Image
                            src={img}
                            alt={pkg.name}
                            fill
                            unoptimized
                            className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

                          <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/95 text-[#7C3AED] text-[10px] font-extrabold shadow-xs">
                            {pkg.eventType?.name || "Wedding"}
                          </span>

                          {pkg.badge && (
                            <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 max-w-[54%] px-2 py-0.5 rounded-full bg-[#F5B942] text-[#172554] text-[10px] font-extrabold shadow-md">
                              <Crown className="w-3 h-3 shrink-0" />
                              <span className="truncate">{pkg.badge}</span>
                            </span>
                          )}

                          <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-black/75 backdrop-blur-md text-white text-[10px] font-bold">
                              <Users className="w-3 h-3 text-[#F5B942]" />
                              <span>{includedGuests} Guests Included</span>
                            </span>
                          </div>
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

                          {/* Base Price + Dynamic Guest Calculator Box */}
                          <div className="p-2.5 rounded-xl bg-purple-50/70 border border-purple-100 space-y-1.5">
                            <div className="flex items-baseline justify-between gap-2">
                              <div>
                                <span className="text-[9px] font-bold uppercase text-slate-400 block">
                                  Base ({includedGuests} Guests)
                                </span>
                                <span className="text-sm font-black text-[#172554]">
                                  ৳{basePrice.toLocaleString()}
                                </span>
                              </div>
                              <div className="text-right">
                                <span className="text-[9px] font-bold uppercase text-[#7C3AED] block">
                                  Est. ({calculatorGuests} Guests)
                                </span>
                                <span className="text-base font-black text-[#7C3AED]">
                                  ৳{estimatedForGuests.toLocaleString()}
                                </span>
                              </div>
                            </div>

                            <div className="pt-1.5 border-t border-purple-200/60 flex flex-wrap items-center justify-between gap-1 text-[10px] font-semibold text-slate-600">
                              <span>
                                +৳{pricePerPerson.toLocaleString()}/extra
                              </span>
                              <div className="flex items-center gap-2">
                                <span className="inline-flex items-center gap-1 text-[#7C3AED]">
                                  <Wrench className="w-3 h-3" />
                                  {pkg.includedServiceIds?.length || 0} Services
                                </span>
                                <span className="inline-flex items-center gap-1 text-amber-700">
                                  <Utensils className="w-3 h-3" />
                                  {pkg.includedFoodItemIds?.length || 0} Dishes
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Feature Checkmarks */}
                          <ul className="space-y-1.5 text-xs text-slate-600">
                            {(pkg.features || []).slice(0, 4).map((feat: string, i: number) => (
                              <li key={i} className="flex items-start gap-2">
                                <span className="w-4 h-4 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                                </span>
                                <span className="leading-snug text-[11px] font-medium line-clamp-1">
                                  {feat}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="p-4 pt-2.5 border-t border-slate-100 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            openCustomBuilder(pkg.eventType?.slug || selectedType)
                          }
                          className="py-2 px-2.5 rounded-xl border border-slate-200 hover:border-[#7C3AED] text-slate-700 hover:text-[#7C3AED] text-[11px] font-extrabold transition flex items-center justify-center gap-1 whitespace-nowrap"
                        >
                          <Sliders className="w-3 h-3 shrink-0" />
                          <span>Customize</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            openBookPackage(pkg.id, pkg.eventType?.slug)
                          }
                          className="py-2 px-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[11px] font-extrabold transition shadow-sm flex items-center justify-center gap-1 whitespace-nowrap"
                        >
                          <span>Book Now</span>
                          <ArrowRight className="w-3 h-3 shrink-0" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* =====================================================================
            SECTION B: CATEGORY-WISE SERVICES & 3-TIER PRICE SELECTOR
           ===================================================================== */}
        {(activeSectionTab === "ALL" || activeSectionTab === "SERVICES") && (
          <section className="space-y-6 pt-4 border-t border-slate-200/80">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 text-[#7C3AED] text-[11px] font-extrabold mb-2">
                  <Wrench className="w-3.5 h-3.5" />
                  <span>Build Your Own Custom {activeCategoryName} Package</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#172554]">
                  Category-Wise {activeCategoryName} Services &amp; Price Tiers
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Pick from Food &amp; Catering, Fairy &amp; DMX Lighting, AI Cloud Photo Storage, Photography, Stages, Luxury Cars, and Mehendi — each with 3 price tiers.
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  openCustomBuilder(
                    selectedType !== "all" ? selectedType : "wedding"
                  )
                }
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#172554] hover:bg-[#7C3AED] text-white text-xs font-extrabold shadow-sm transition shrink-0"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Open Interactive Custom Builder</span>
              </button>
            </div>

            {/* Service Category Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              <button
                type="button"
                onClick={() => setSelectedServiceCat("all")}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-extrabold transition whitespace-nowrap ${
                  selectedServiceCat === "all"
                    ? "bg-[#172554] text-white"
                    : "bg-white text-slate-700 hover:bg-purple-50 border border-slate-200"
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>All Service Categories ({allServices.length})</span>
              </button>
              {serviceCategories.map((cat: any) => {
                const Icon = getCategoryIcon(cat.slug);
                const count = allServices.filter(
                  (s: any) => s.category?.slug === cat.slug
                ).length;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedServiceCat(cat.slug)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-bold transition whitespace-nowrap ${
                      selectedServiceCat === cat.slug
                        ? "bg-[#7C3AED] text-white"
                        : "bg-white text-slate-700 hover:bg-purple-50 border border-slate-200"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{cat.name}</span>
                    <span className="px-1.5 py-0.2 rounded-full bg-black/10 text-[10px] font-extrabold">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Category-Wise Service Groups */}
            <div className="space-y-10">
              {groupedServices.map((group) => {
                const GroupIcon = getCategoryIcon(group.slug);
                return (
                  <div key={group.slug} className="space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-purple-100 text-[#7C3AED] flex items-center justify-center">
                          <GroupIcon className="w-4 h-4" />
                        </div>
                        <div>
                          <h3 className="text-base sm:text-lg font-extrabold text-[#172554]">
                            {group.name}
                          </h3>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-slate-200/70 text-[#172554] text-[10px] font-extrabold">
                          {group.items.length} Services
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                      {group.items.map((item: any) => {
                        const img =
                          (Array.isArray(item.images) && item.images[0]) ||
                          item.coverImage ||
                          "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=600&auto=format&fit=crop";
                        const pkgs: any[] = Array.isArray(item.packages)
                          ? item.packages
                          : [];
                        const activeTierIdx = selectedTierByService[item.id] ?? 0;
                        const activePkg = pkgs[activeTierIdx] || null;
                        const effectivePrice = activePkg
                          ? activePkg.price
                          : item.basePrice;
                        const effectiveModel = activePkg
                          ? activePkg.pricingModel
                          : item.pricingModel;

                        return (
                          <div
                            key={item.id}
                            className="group bg-white rounded-3xl overflow-hidden border border-slate-200/85 shadow-xs hover:shadow-lg transition flex flex-col justify-between"
                          >
                            <div>
                              <div className="relative w-full aspect-[4/3] bg-slate-100 overflow-hidden">
                                <Image
                                  src={img}
                                  alt={item.name}
                                  fill
                                  unoptimized
                                  className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                                <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-black/65 text-white text-[10px] font-bold">
                                  {group.name}
                                </span>
                                <div className="absolute top-2.5 right-2.5 flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/95 text-[10px] font-extrabold text-[#172554]">
                                  <Star className="w-3 h-3 text-[#F5B942] fill-[#F5B942]" />
                                  <span>4.9</span>
                                </div>
                              </div>

                              <div className="p-4 space-y-3">
                                <div>
                                  <h4 className="text-sm font-extrabold text-[#172554]">
                                    {item.name}
                                  </h4>
                                  <p className="text-xs text-slate-500 line-clamp-2 mt-1">
                                    {item.description}
                                  </p>
                                </div>

                                {pkgs.length > 0 && (
                                  <div className="space-y-2 pt-2 border-t border-slate-100">
                                    <div className="grid grid-cols-3 gap-1.5">
                                      {pkgs.slice(0, 3).map((pkg: any, pIdx: number) => {
                                        const isSelected = activeTierIdx === pIdx;
                                        const labels = ["Starter", "Premium", "Royal"];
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
                                            className={`px-2 py-1.5 rounded-xl border text-left transition ${
                                              isSelected
                                                ? "bg-purple-50 border-[#7C3AED] text-[#172554]"
                                                : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                                            }`}
                                          >
                                            <div className="text-[9px] font-bold text-slate-400">
                                              {labels[pIdx] || `Tier ${pIdx + 1}`}
                                            </div>
                                            <div className="text-[11px] font-extrabold text-[#7C3AED]">
                                              ৳{Number(pkg.price || 0).toLocaleString()}
                                            </div>
                                          </button>
                                        );
                                      })}
                                    </div>

                                    {activePkg && (
                                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-[11px]">
                                        <div className="font-extrabold text-[#172554] truncate">
                                          {activePkg.name}
                                        </div>
                                        {Array.isArray(activePkg.features) && (
                                          <div className="flex flex-wrap gap-1 mt-1">
                                            {activePkg.features
                                              .slice(0, 2)
                                              .map((f: string, fi: number) => (
                                                <span
                                                  key={fi}
                                                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white border border-slate-200 text-[9px] font-semibold text-slate-600"
                                                >
                                                  <Check className="w-2.5 h-2.5 text-emerald-600" />
                                                  <span className="truncate max-w-[140px]">
                                                    {f}
                                                  </span>
                                                </span>
                                              ))}
                                          </div>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="p-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <span className="text-[9px] font-bold uppercase text-slate-400 block">
                                  Selected Rate
                                </span>
                                <span className="text-sm font-black text-[#7C3AED] truncate block">
                                  {formatPricing(
                                    effectivePrice,
                                    effectiveModel,
                                    item.unitLabel
                                  )}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  openCustomBuilder(
                                    selectedType !== "all"
                                      ? selectedType
                                      : "wedding"
                                  )
                                }
                                className="px-3 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[11px] font-bold transition shrink-0 whitespace-nowrap"
                              >
                                + Select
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
          </section>
        )}

        {/* =====================================================================
            SECTION C: ROYAL PER-PLATE FOOD & CATERING MENU
           ===================================================================== */}
        {(activeSectionTab === "ALL" || activeSectionTab === "CATERING") &&
          foodItems.length > 0 && (
            <section className="space-y-5 pt-4 border-t border-slate-200/80">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-extrabold mb-2">
                    <UtensilsCrossed className="w-3.5 h-3.5" />
                    <span>100% Halal Certified Royal Catering</span>
                  </div>
                  <h2 className="text-2xl font-extrabold text-[#172554]">
                    {activeCategoryName} Food &amp; Per-Plate Catering Menu
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Combine any dish below in our custom event builder — priced transparently per guest.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    openCustomBuilder(
                      selectedType !== "all" ? selectedType : "wedding"
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-extrabold shadow-xs transition"
                >
                  <Utensils className="w-3.5 h-3.5" />
                  <span>Customize Catering Menu</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {foodItems.map((dish: any) => {
                  const dishImg =
                    (Array.isArray(dish.images) && dish.images[0]) ||
                    dish.coverImage ||
                    "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?q=80&w=600&auto=format&fit=crop";
                  return (
                    <div
                      key={dish.id}
                      className="group bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-2xs hover:shadow-md transition flex flex-col justify-between"
                    >
                      <div className="relative w-full aspect-[4/3] bg-slate-100 overflow-hidden">
                        <Image
                          src={dishImg}
                          alt={dish.name}
                          fill
                          unoptimized
                          className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        />
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/65 text-white text-[9px] font-bold">
                          {dish.category?.name || "Royal Dish"}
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
                          <button
                            type="button"
                            onClick={() =>
                              openCustomBuilder(
                                selectedType !== "all" ? selectedType : "wedding"
                              )
                            }
                            className="text-[11px] font-extrabold text-[#172554] hover:text-[#7C3AED]"
                          >
                            + Add Dish
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
      </Container>

      {/* Interactive Package & Custom Event Booking Sheet */}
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

export default function EventsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[70vh] flex items-center justify-center text-xs text-slate-400">
          Loading events &amp; packages showcase...
        </div>
      }
    >
      <EventsExplorer />
    </Suspense>
  );
}
