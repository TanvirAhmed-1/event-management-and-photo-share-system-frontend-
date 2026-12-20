"use client";

import React, { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import { useRouter } from "next/navigation";
import {
  Calendar as CalendarIcon,
  AlertTriangle,
  CheckCircle2,
  Package,
  Sliders,
  Wrench,
  Utensils,
  Users,
  MapPin,
  Check,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Receipt,
  Plus,
  Minus,
  Search,
  X,
  Wallet,
} from "lucide-react";
import {
  useCreateEventMutation,
  useUpdateEventMutation,
  useGetDateAvailabilityQuery,
  useCheckVendorAvailabilityQuery,
} from "@/redux/features/event/eventApi";
import { useInitiateBkashPaymentMutation } from "@/redux/features/payment/paymentApi";
import { useGetAllEventTypesQuery } from "@/redux/features/eventType/eventTypeApi";
import {
  useGetAllEventPackagesQuery,
  EventPackageItem,
} from "@/redux/features/eventPackage/eventPackageApi";
import {
  useGetAllServicesQuery,
  ServiceItem,
} from "@/redux/features/serviceCatalog/serviceCatalogApi";
import { useGetAllFoodItemsQuery, FoodItem } from "@/redux/features/food/foodApi";
import { useAppSelector } from "@/redux/hook";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import TableThumbnail from "@/components/shared/TableThumbnail";
import toast from "react-hot-toast";

export interface CreateEventSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: (eventId?: string) => void;
  initialEventTypeSlug?: string;
  initialPackageId?: string;
  initialMode?: "PACKAGE" | "CUSTOM";
  editingEvent?: any | null;
}

interface SelectedServiceConfig {
  serviceId: string;
  packageId?: string;
  quantity: number;
  hours: number;
  days: number;
  includeAiAddon: boolean;
}

export default function CreateEventSheet({
  open,
  onOpenChange,
  onCreated,
  initialEventTypeSlug,
  initialPackageId,
  initialMode = "PACKAGE",
  editingEvent = null,
}: CreateEventSheetProps) {
  const router = useRouter();
  const token = useAppSelector((state) => state.auth.token);
  const isEditMode = Boolean(editingEvent?.id);

  const { data: eventTypesRes } = useGetAllEventTypesQuery();
  const { data: eventPackagesRes } = useGetAllEventPackagesQuery();
  const { data: servicesRes } = useGetAllServicesQuery();
  const { data: foodsRes } = useGetAllFoodItemsQuery();
  const { data: availabilityRes } = useGetDateAvailabilityQuery(undefined, {
    skip: !open,
  });

  const [createEvent, { isLoading: isCreating }] = useCreateEventMutation();
  const [updateEvent, { isLoading: isUpdating }] = useUpdateEventMutation();
  const [initiateBkash, { isLoading: isInitiatingBkash }] =
    useInitiateBkashPaymentMutation();
  const isSaving = isCreating || isUpdating || isInitiatingBkash;

  const eventTypes = useMemo(() => eventTypesRes?.data || [], [eventTypesRes]);
  const eventPackages = useMemo(
    () => eventPackagesRes?.data || [],
    [eventPackagesRes]
  );
  const allServices = useMemo(() => servicesRes?.data || [], [servicesRes]);
  const allFoods = useMemo(() => foodsRes?.data || [], [foodsRes]);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [builderSubTab, setBuilderSubTab] = useState<"SERVICES" | "FOOD">(
    "SERVICES"
  );
  const [serviceCatFilter, setServiceCatFilter] = useState("ALL");
  const [foodCatFilter, setFoodCatFilter] = useState("ALL");
  const [builderSearch, setBuilderSearch] = useState("");

  const [bookingMode, setBookingMode] = useState<"PACKAGE" | "CUSTOM">(
    initialMode
  );
  const [eventTypeId, setEventTypeId] = useState("");
  const [selectedPackageId, setSelectedPackageId] = useState<string>("");
  const [title, setTitle] = useState("");
  const [eventDate, setEventDate] = useState("");
  const { data: serviceAvailabilityRes } = useCheckVendorAvailabilityQuery(
    { date: eventDate, excludeEventId: editingEvent?.id },
    { skip: !open || !eventDate }
  );
  const [venue, setVenue] = useState("");
  const [guestCount, setGuestCount] = useState(120);
  const [notes, setNotes] = useState("");
  const [calendarOpen, setCalendarOpen] = useState(false);

  const [selectedServices, setSelectedServices] = useState<
    Record<string, SelectedServiceConfig>
  >({});
  const [selectedFoodIds, setSelectedFoodIds] = useState<string[]>([]);

  // Populate state when modal opens (for either Edit Mode or Create Mode)
  useEffect(() => {
    if (!open || eventTypes.length === 0) return;

    setStep(1);
    setBuilderSubTab("SERVICES");
    setServiceCatFilter("ALL");
    setFoodCatFilter("ALL");
    setBuilderSearch("");

    if (editingEvent?.id) {
      const mode: "PACKAGE" | "CUSTOM" =
        editingEvent.bookingMode === "PACKAGE" || editingEvent.eventPackageId
          ? "PACKAGE"
          : "CUSTOM";
      setBookingMode(mode);
      setEventTypeId(
        editingEvent.eventTypeId ||
          editingEvent.eventType?.id ||
          eventTypes[0]?.id ||
          ""
      );
      setSelectedPackageId(editingEvent.eventPackageId || "");
      setTitle(editingEvent.title || "");
      setEventDate(
        editingEvent.eventDate
          ? new Date(editingEvent.eventDate).toISOString().split("T")[0]
          : ""
      );
      setVenue(editingEvent.venue || "");
      setGuestCount(Number(editingEvent.guestCount) || 100);
      setNotes(editingEvent.description || "");

      const srvMap: Record<string, SelectedServiceConfig> = {};
      for (const sel of editingEvent.serviceSelections || []) {
        const sId = sel.serviceId || sel.service?.id;
        if (!sId) continue;
        srvMap[sId] = {
          serviceId: sId,
          packageId: sel.packageId || undefined,
          quantity: Number(sel.quantity) || 1,
          hours: Number(sel.hours) || 2,
          days: Number(sel.days) || 1,
          includeAiAddon: Boolean(sel.includeAiAddon),
        };
      }
      setSelectedServices(srvMap);

      const fIds: string[] = [];
      for (const fs of editingEvent.foodSelections || []) {
        const fId = fs.foodItemId || fs.foodItem?.id;
        if (fId) fIds.push(fId);
      }
      setSelectedFoodIds(fIds);
      return;
    }

    // Create Mode Reset
    setBookingMode(initialMode);
    setSelectedServices({});
    setSelectedFoodIds([]);
    setTitle("");
    setEventDate("");
    setVenue("");
    setNotes("");

    if (initialPackageId) {
      const targetPkg = eventPackages.find((p) => p.id === initialPackageId);
      if (targetPkg) {
        setBookingMode("PACKAGE");
        setEventTypeId(targetPkg.eventTypeId);
        setSelectedPackageId(targetPkg.id);
        setGuestCount(targetPkg.includedGuests || 100);
        setTitle(targetPkg.name);
        return;
      }
    }

    if (initialEventTypeSlug) {
      const matchedType = eventTypes.find(
        (et) => et.slug === initialEventTypeSlug
      );
      if (matchedType) {
        setEventTypeId(matchedType.id);
        const firstPkg = eventPackages.find(
          (p) => p.eventTypeId === matchedType.id
        );
        setSelectedPackageId(firstPkg?.id || "");
        setGuestCount(
          firstPkg?.includedGuests || matchedType.defaultGuests || 100
        );
        setTitle(`My ${matchedType.name} Celebration`);
        return;
      }
    }

    const firstType = eventTypes[0];
    if (firstType) {
      setEventTypeId(firstType.id);
      const firstPkg = eventPackages.find((p) => p.eventTypeId === firstType.id);
      setSelectedPackageId(firstPkg?.id || "");
      setGuestCount(firstPkg?.includedGuests || firstType.defaultGuests || 100);
      setTitle(`My ${firstType.name} Celebration`);
    }
  }, [
    open,
    editingEvent,
    initialMode,
    initialPackageId,
    initialEventTypeSlug,
    eventTypes,
    eventPackages,
  ]);

  const packagesForEventType = useMemo(
    () => eventPackages.filter((p) => p.eventTypeId === eventTypeId),
    [eventPackages, eventTypeId]
  );

  useEffect(() => {
    if (bookingMode === "PACKAGE" && packagesForEventType.length > 0) {
      const exists = packagesForEventType.some((p) => p.id === selectedPackageId);
      if (!exists) {
        setSelectedPackageId(packagesForEventType[0].id);
      }
    }
  }, [bookingMode, packagesForEventType, selectedPackageId]);

  const activeEventType = useMemo(
    () => eventTypes.find((et) => et.id === eventTypeId),
    [eventTypes, eventTypeId]
  );

  const activePackage: EventPackageItem | undefined = useMemo(
    () =>
      bookingMode === "PACKAGE"
        ? eventPackages.find((p) => p.id === selectedPackageId)
        : undefined,
    [bookingMode, eventPackages, selectedPackageId]
  );

  const packageIncludedServiceIds = useMemo(
    () => new Set(activePackage?.includedServiceIds || []),
    [activePackage]
  );
  const packageIncludedFoodIds = useMemo(
    () => new Set(activePackage?.includedFoodItemIds || []),
    [activePackage]
  );

  // Category lists for Step 2 filters
  const serviceCategoryNames = useMemo(() => {
    const names = new Set<string>();
    allServices.forEach((s) => {
      if (s.category?.name) names.add(s.category.name);
    });
    return Array.from(names);
  }, [allServices]);

  const foodCategoryNames = useMemo(() => {
    const names = new Set<string>();
    allFoods.forEach((f) => {
      if (f.category?.name) names.add(f.category.name);
    });
    return Array.from(names);
  }, [allFoods]);

  const filteredServices = useMemo(() => {
    const q = builderSearch.trim().toLowerCase();
    return allServices.filter((s) => {
      const matchesCat =
        serviceCatFilter === "ALL" || s.category?.name === serviceCatFilter;
      const matchesQ =
        !q ||
        s.name.toLowerCase().includes(q) ||
        (s.description || "").toLowerCase().includes(q) ||
        (s.category?.name || "").toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }, [allServices, serviceCatFilter, builderSearch]);

  const filteredFoods = useMemo(() => {
    const q = builderSearch.trim().toLowerCase();
    return allFoods.filter((f) => {
      const matchesCat =
        foodCatFilter === "ALL" || f.category?.name === foodCatFilter;
      const matchesQ =
        !q ||
        f.name.toLowerCase().includes(q) ||
        (f.description || "").toLowerCase().includes(q) ||
        (f.category?.name || "").toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }, [allFoods, foodCatFilter, builderSearch]);

  // Date availability logic
  const settings = availabilityRes?.data?.settings || {
    maxEventsPerDay: 1,
    allowSameDateRequests: true,
    warnAdminOnSameDate: true,
  };
  const dateSummary: Record<
    string,
    { total: number; confirmed: number; pending: number; isFull: boolean }
  > = availabilityRes?.data?.dates || {};

  const isDateBlockedByStock = Boolean(serviceAvailabilityRes?.data?.isDateBlocked);
  const serviceStocks: Record<
    string,
    {
      effectiveStock: number;
      bookedCount: number;
      remainingStock: number;
      isSoldOut: boolean;
    }
  > = serviceAvailabilityRes?.data?.serviceStocks || {};
  const bookedServiceIds: string[] = serviceAvailabilityRes?.data?.bookedServiceIds || [];

  const selectedDateObj = eventDate
    ? new Date(`${eventDate}T00:00:00`)
    : undefined;
  const selectedDateStats = eventDate ? dateSummary[eventDate] : undefined;
  const isDateBlocked =
    isDateBlockedByStock ||
    Boolean(!isEditMode && selectedDateStats?.isFull && !settings.allowSameDateRequests);

  const getServiceStockMeta = (srv: ServiceItem) => {
    const info = serviceStocks[srv.id];
    const effectiveStock = info ? info.effectiveStock : Number(srv.dailyStock ?? 3);
    const remainingStock = info ? info.remainingStock : effectiveStock;
    const bookedCount = info?.bookedCount ?? 0;
    const isSoldOut =
      isDateBlocked ||
      effectiveStock <= 0 ||
      remainingStock <= 0 ||
      bookedServiceIds.includes(srv.id) ||
      Boolean(info?.isSoldOut);
    return { effectiveStock, remainingStock, bookedCount, isSoldOut };
  };
  const hasConflictWarning = Boolean(
    selectedDateStats &&
      selectedDateStats.total >= settings.maxEventsPerDay &&
      settings.allowSameDateRequests
  );

  const fullDates = Object.entries(dateSummary)
    .filter(([, info]) => info.isFull)
    .map(([dateStr]) => new Date(`${dateStr}T00:00:00`));
  const busyDates = Object.entries(dateSummary)
    .filter(([, info]) => info.total > 0 && !info.isFull)
    .map(([dateStr]) => new Date(`${dateStr}T00:00:00`));

  // Live BDT Price Calculation
  const priceSummary = useMemo(() => {
    const guests = Math.max(1, Number(guestCount) || 1);
    let packageBase = 0;
    let extraGuests = 0;
    let extraGuestCost = 0;

    if (bookingMode === "PACKAGE" && activePackage) {
      packageBase = Number(activePackage.basePrice || 0);
      const incGuests = Number(activePackage.includedGuests || 0);
      extraGuests = Math.max(0, guests - incGuests);
      extraGuestCost = extraGuests * Number(activePackage.pricePerPerson || 0);
    }

    const packageTotal = packageBase + extraGuestCost;

    const serviceLines: {
      service: ServiceItem;
      tierName?: string;
      config: SelectedServiceConfig;
      lineTotal: number;
    }[] = [];

    let servicesTotal = 0;
    Object.values(selectedServices).forEach((cfg) => {
      if (
        bookingMode === "PACKAGE" &&
        packageIncludedServiceIds.has(cfg.serviceId)
      ) {
        return;
      }
      const srv = allServices.find((s) => s.id === cfg.serviceId);
      if (!srv) return;
      const selectedTier = cfg.packageId
        ? srv.packages?.find((p) => p.id === cfg.packageId)
        : undefined;
      const effectiveModel = selectedTier?.pricingModel || srv.pricingModel;
      const base =
        selectedTier &&
        selectedTier.price !== null &&
        selectedTier.price !== undefined
          ? Number(selectedTier.price)
          : Number(srv.basePrice || 0);
      let line = 0;
      switch (effectiveModel) {
        case "FIXED":
        case "PER_UNIT":
          line = base * (cfg.quantity || 1);
          break;
        case "PER_PERSON":
          line = base * guests;
          break;
        case "PER_HOUR":
          line = base * (cfg.hours || 1);
          break;
        case "PER_DAY":
          line = base * (cfg.days || 1);
          break;
        default:
          line = 0;
      }
      if (
        srv.aiPhotoShareMode === "ADDON" &&
        cfg.includeAiAddon &&
        srv.aiAddonPrice
      ) {
        line += Number(srv.aiAddonPrice);
      }
      servicesTotal += line;
      serviceLines.push({
        service: srv,
        tierName: selectedTier?.name,
        config: cfg,
        lineTotal: line,
      });
    });

    const foodLines: { item: FoodItem; lineTotal: number }[] = [];
    let foodsTotal = 0;
    let perPersonFoodRate = 0;
    selectedFoodIds.forEach((fId) => {
      if (bookingMode === "PACKAGE" && packageIncludedFoodIds.has(fId)) {
        return;
      }
      const fi = allFoods.find((f) => f.id === fId);
      if (!fi) return;
      const pp = Number(fi.pricePerPerson || 0);
      perPersonFoodRate += pp;
      const line = pp * guests;
      foodsTotal += line;
      foodLines.push({ item: fi, lineTotal: line });
    });

    const grandTotal = packageTotal + servicesTotal + foodsTotal;

    return {
      guests,
      packageBase,
      extraGuests,
      extraGuestCost,
      packageTotal,
      serviceLines,
      servicesTotal,
      foodLines,
      perPersonFoodRate,
      foodsTotal,
      grandTotal,
    };
  }, [
    guestCount,
    bookingMode,
    activePackage,
    selectedServices,
    selectedFoodIds,
    allServices,
    allFoods,
    packageIncludedServiceIds,
    packageIncludedFoodIds,
  ]);

  // Auto-strip sold-out custom services if user changes eventDate inside CreateEventSheet
  useEffect(() => {
    if (!open || !eventDate || !serviceAvailabilityRes?.data) return;
    const srvMap = new Map(allServices.map((s) => [s.id, s]));
    const removed: string[] = [];

    setSelectedServices((prev) => {
      let changed = false;
      const next: Record<string, SelectedServiceConfig> = {};
      for (const [id, cfg] of Object.entries(prev)) {
        const srv = srvMap.get(id);
        if (!srv) continue;
        const { remainingStock, isSoldOut } = getServiceStockMeta(srv);
        if (isSoldOut || remainingStock <= 0) {
          removed.push(srv.name);
          changed = true;
          continue;
        }
        if (cfg.quantity > remainingStock) {
          next[id] = { ...cfg, quantity: remainingStock };
          changed = true;
        } else {
          next[id] = cfg;
        }
      }
      if (!changed) return prev;
      return next;
    });

    if (removed.length > 0) {
      toast.error(
        `Removed out-of-stock service(s) for ${eventDate}: ${removed.join(", ")}`
      );
    }
  }, [open, eventDate, serviceAvailabilityRes, allServices]);

  const toggleServiceSelection = (srv: ServiceItem) => {
    if (bookingMode === "PACKAGE" && packageIncludedServiceIds.has(srv.id)) {
      return;
    }
    if (selectedServices[srv.id]) {
      setSelectedServices((prev) => {
        const next = { ...prev };
        delete next[srv.id];
        return next;
      });
      return;
    }
    const { isSoldOut, remainingStock } = getServiceStockMeta(srv);
    if (isSoldOut || remainingStock <= 0) {
      toast.error(
        eventDate
          ? `${srv.name} is out of stock on ${eventDate} and cannot be added.`
          : `${srv.name} is currently out of stock (0 available) and cannot be added.`
      );
      return;
    }
    setSelectedServices((prev) => {
      const next = { ...prev };
      const defaultTier = srv.packages?.[0];
      next[srv.id] = {
        serviceId: srv.id,
        packageId: defaultTier?.id,
        quantity: srv.minQuantity || 1,
        hours: srv.minHours || 2,
        days: srv.minDays || 1,
        includeAiAddon: false,
      };
      return next;
    });
  };

  const updateServicePackageTier = (serviceId: string, packageId: string) => {
    setSelectedServices((prev) => {
      const existing = prev[serviceId];
      if (!existing) return prev;
      return {
        ...prev,
        [serviceId]: {
          ...existing,
          packageId: packageId || undefined,
        },
      };
    });
  };

  const updateServiceQty = (
    serviceId: string,
    field: "quantity" | "hours" | "days",
    delta: number
  ) => {
    const srv = allServices.find((s) => s.id === serviceId);
    const maxQty = srv ? Math.max(1, getServiceStockMeta(srv).remainingStock) : 100;

    setSelectedServices((prev) => {
      const existing = prev[serviceId];
      if (!existing) return prev;
      let nextVal = Math.max(1, (existing[field] || 1) + delta);
      if (field === "quantity" && nextVal > maxQty) {
        toast.error(`Only ${maxQty} slot(s) available for ${srv?.name || "this service"}.`);
        nextVal = maxQty;
      }
      return {
        ...prev,
        [serviceId]: { ...existing, [field]: nextVal },
      };
    });
  };

  const toggleFoodSelection = (foodId: string) => {
    if (bookingMode === "PACKAGE" && packageIncludedFoodIds.has(foodId)) {
      return;
    }
    setSelectedFoodIds((prev) =>
      prev.includes(foodId)
        ? prev.filter((id) => id !== foodId)
        : [...prev, foodId]
    );
  };

  const handleNextStep = () => {
    if (step === 1) {
      if (!eventTypeId) {
        toast.error("Please select an Event Type");
        return;
      }
      if (!title.trim()) {
        toast.error("Please enter your Event Title");
        return;
      }
      if (isDateBlocked) {
        toast.error("Selected date is full. Please pick another date.");
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (
        bookingMode === "CUSTOM" &&
        Object.keys(selectedServices).length === 0 &&
        selectedFoodIds.length === 0
      ) {
        toast.error(
          "Please select at least one service or catering dish for your custom package!"
        );
        return;
      }
      const soldOutSelected = Object.values(selectedServices).filter((cfg) => {
        const srv = allServices.find((s) => s.id === cfg.serviceId);
        if (!srv) return true;
        const { isSoldOut, remainingStock } = getServiceStockMeta(srv);
        return isSoldOut || cfg.quantity > remainingStock;
      });
      if (soldOutSelected.length > 0) {
        toast.error("Please remove out-of-stock services before continuing.");
        return;
      }
      setStep(3);
    }
  };

  const handleConfirmBooking = async (checkoutMode: "BKASH" | "LATER" = "BKASH") => {
    if (!token) {
      toast.error("Please sign in to confirm your event booking!");
      onOpenChange(false);
      const currentPath =
        typeof window !== "undefined" ? window.location.pathname : "/packages";
      router.push(`/login?redirect=${encodeURIComponent(currentPath)}`);
      return;
    }

    if (isDateBlocked) {
      toast.error("Selected date is blocked. Please choose another date.");
      return;
    }

    const customServicesPayload = Object.values(selectedServices)
      .filter(
        (s) =>
          !(bookingMode === "PACKAGE" && packageIncludedServiceIds.has(s.serviceId))
      )
      .map((s) => ({
        serviceId: s.serviceId,
        packageId: s.packageId || undefined,
        quantity: s.quantity,
        hours: s.hours,
        days: s.days,
        includeAiAddon: s.includeAiAddon,
      }));

    const outOfStockAttempt = customServicesPayload.some((s) => {
      const srv = allServices.find((item) => item.id === s.serviceId);
      if (!srv) return true;
      const { isSoldOut, remainingStock } = getServiceStockMeta(srv);
      return isSoldOut || s.quantity > remainingStock;
    });
    if (outOfStockAttempt) {
      toast.error("One or more selected services are out of stock. Please update your selection.");
      return;
    }

    const customFoodsPayload = selectedFoodIds
      .filter(
        (id) => !(bookingMode === "PACKAGE" && packageIncludedFoodIds.has(id))
      )
      .map((id) => ({
        foodItemId: id,
      }));

    try {
      if (isEditMode && editingEvent?.id) {
        await updateEvent({
          id: editingEvent.id,
          title: title.trim(),
          eventTypeId,
          bookingMode,
          eventPackageId:
            bookingMode === "PACKAGE" ? selectedPackageId || null : null,
          eventDate: eventDate
            ? new Date(`${eventDate}T12:00:00.000Z`).toISOString()
            : undefined,
          venue: venue.trim() || undefined,
          guestCount: Number(guestCount) || 100,
          description: notes.trim() || undefined,
          services: customServicesPayload,
          foods: customFoodsPayload,
        }).unwrap();

        toast.success("Event booking & custom package updated!");
        onOpenChange(false);
        onCreated?.(editingEvent.id);
      } else {
        const res: any = await createEvent({
          title: title.trim(),
          eventTypeId,
          bookingMode,
          eventPackageId:
            bookingMode === "PACKAGE" ? selectedPackageId || null : null,
          eventDate: eventDate
            ? new Date(`${eventDate}T12:00:00.000Z`).toISOString()
            : undefined,
          venue: venue.trim() || undefined,
          guestCount: Number(guestCount) || 100,
          description: notes.trim() || undefined,
          services: customServicesPayload,
          foods: customFoodsPayload,
          autoConfirm: true,
        }).unwrap();

        const createdId = res?.data?.id;

        if (checkoutMode === "BKASH" && createdId) {
          const bkashRes = await initiateBkash({
            eventId: createdId,
            milestone: "ADVANCE",
          }).unwrap();
          if (bkashRes?.data?.bkashURL) {
            toast.success("Booking reserved! Opening bKash Sandbox checkout...");
            onOpenChange(false);
            onCreated?.(createdId);
            if (bkashRes.data.bkashURL.startsWith("http")) {
              window.location.href = bkashRes.data.bkashURL;
            } else {
              router.push(bkashRes.data.bkashURL);
            }
            return;
          }
        }

        if (res?.data?.dateConflictWarning) {
          toast.success(
            "Event reserved! Complete your 30% Advance from the event dashboard to confirm.",
            { duration: 5000 }
          );
        } else {
          toast.success(
            "Event saved! Pay 30% Booking Advance to confirm and unlock AI Photo Cloud."
          );
        }

        onOpenChange(false);
        onCreated?.(createdId);
        if (createdId) {
          router.push(`/dashboard/events/${createdId}`);
        }
      }
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to save event booking");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onClose={() => onOpenChange(false)}
        className="max-w-3xl h-[88vh] max-h-[88vh] flex flex-col overflow-hidden p-0 sm:p-0"
      >
        {/* Header with Interactive Step Indicator */}
        <DialogHeader className="px-5 pt-4 pb-3 mb-0 border-b border-slate-100 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <DialogTitle>
                {isEditMode
                  ? `Edit & Customize Event: ${editingEvent?.title || ""}`
                  : bookingMode === "PACKAGE"
                  ? "Organize & Book Event Package"
                  : "Build Custom Event Package & Book"}
              </DialogTitle>
              <DialogDescription>
                {isEditMode
                  ? "Update your event schedule, switch packages, or add/remove custom services and catering dishes."
                  : "Choose a curated event package or hand-pick every service and catering dish with live BDT pricing."}
              </DialogDescription>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] font-bold">
              {[
                { n: 1, label: "1. Event & Mode" },
                { n: 2, label: "2. Services & Food" },
                { n: 3, label: "3. Review & Save" },
              ].map((s) => (
                <button
                  key={s.n}
                  type="button"
                  onClick={() => {
                    if (isEditMode || s.n < step) setStep(s.n as 1 | 2 | 3);
                  }}
                  className={`px-2.5 py-1 rounded-full transition cursor-pointer ${
                    step === s.n
                      ? "bg-[#7C3AED] text-white shadow-2xs"
                      : isEditMode || step > s.n
                      ? "bg-purple-50 text-[#7C3AED] hover:bg-purple-100"
                      : "bg-slate-100 text-slate-400"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </DialogHeader>

        {/* Scrollable Step Body */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
          <div className="p-4 sm:p-5 pb-8 space-y-4">
            {step === 1 && (
              <>
                {/* 1. Booking Mode Switcher */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setBookingMode("PACKAGE")}
                    className={`flex items-start gap-3 p-3.5 rounded-2xl border text-left transition ${
                      bookingMode === "PACKAGE"
                        ? "border-[#7C3AED] bg-purple-50/70 ring-2 ring-[#7C3AED]/15"
                        : "border-slate-200 hover:border-slate-300 bg-white"
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        bookingMode === "PACKAGE"
                          ? "bg-[#7C3AED] text-white"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      <Package className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-extrabold text-[#172554]">
                        Event-Based Curated Package
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Pick a ready-made package for your event type (plus optional add-ons).
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setBookingMode("CUSTOM")}
                    className={`flex items-start gap-3 p-3.5 rounded-2xl border text-left transition ${
                      bookingMode === "CUSTOM"
                        ? "border-[#7C3AED] bg-purple-50/70 ring-2 ring-[#7C3AED]/15"
                        : "border-slate-200 hover:border-slate-300 bg-white"
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        bookingMode === "CUSTOM"
                          ? "bg-[#7C3AED] text-white"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      <Sliders className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-extrabold text-[#172554]">
                        Custom Package Builder
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Choose every service &amp; food item yourself to build a custom package.
                      </p>
                    </div>
                  </button>
                </div>

                {/* 2. Event Type Pills */}
                <div className="space-y-1.5">
                  <Label className="text-xs">Select Event Type *</Label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {eventTypes.map((et) => {
                      const active = et.id === eventTypeId;
                      return (
                        <button
                          key={et.id}
                          type="button"
                          onClick={() => {
                            setEventTypeId(et.id);
                            if (!title) {
                              setTitle(`My ${et.name} Celebration`);
                            }
                          }}
                          className={`flex items-center gap-2.5 p-2 rounded-xl border text-left transition ${
                            active
                              ? "border-[#7C3AED] bg-purple-50/80 text-[#7C3AED] font-bold"
                              : "border-slate-200 bg-white hover:border-slate-300 text-[#172554]"
                          }`}
                        >
                          <div className="relative w-8 h-8 rounded-lg overflow-hidden bg-slate-100 shrink-0">
                            <TableThumbnail
                              src={et.imageUrl || et.coverImage}
                              alt={et.name}
                            />
                          </div>
                          <span className="text-xs truncate">{et.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. If PACKAGE mode, choose from Event-Based Packages */}
                {bookingMode === "PACKAGE" && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs">
                        Select {activeEventType?.name || "Event"} Package *
                      </Label>
                      <button
                        type="button"
                        onClick={() => setBookingMode("CUSTOM")}
                        className="text-[11px] font-bold text-[#7C3AED] hover:underline"
                      >
                        Or build custom package →
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {packagesForEventType.map((pkg) => {
                        const isSelected = pkg.id === selectedPackageId;
                        return (
                          <div
                            key={pkg.id}
                            onClick={() => {
                              setSelectedPackageId(pkg.id);
                              if (!isEditMode && !title) setTitle(pkg.name);
                            }}
                            className={`p-3.5 rounded-2xl border cursor-pointer transition ${
                              isSelected
                                ? "border-[#7C3AED] bg-purple-50/50 ring-2 ring-[#7C3AED]/15"
                                : "border-slate-200 hover:border-purple-200 bg-white"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <h4 className="text-xs font-extrabold text-[#172554]">
                                    {pkg.name}
                                  </h4>
                                  {pkg.badge && (
                                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[9px] font-extrabold">
                                      {pkg.badge}
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-slate-500 mt-0.5">
                                  {pkg.subtitle}
                                </p>
                              </div>
                              <div
                                className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                                  isSelected
                                    ? "bg-[#7C3AED] text-white"
                                    : "border border-slate-300"
                                }`}
                              >
                                {isSelected && <Check className="w-3 h-3" />}
                              </div>
                            </div>

                            <div className="mt-2.5 flex items-baseline gap-1.5">
                              <span className="text-base font-extrabold text-[#7C3AED]">
                                ৳{Number(pkg.basePrice).toLocaleString()}
                              </span>
                              <span className="text-[10px] text-slate-500">
                                ({pkg.includedGuests} guests included · +৳
                                {Number(pkg.pricePerPerson).toLocaleString()}/extra)
                              </span>
                            </div>

                            {pkg.features?.length > 0 && (
                              <ul className="mt-2 space-y-1 text-[11px] text-slate-600">
                                {pkg.features.slice(0, 3).map((feat, idx) => (
                                  <li key={idx} className="flex items-center gap-1.5">
                                    <Check className="w-3 h-3 text-emerald-500 shrink-0" />
                                    <span className="truncate">{feat}</span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 4. Event Title, Date, Guest Count & Venue */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                  <div className="space-y-1">
                    <Label className="text-xs">Event Title *</Label>
                    <Input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Tanvir & Sarah's Royal Wedding"
                      required
                      className="h-9 text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs">Expected Guest Count *</Label>
                    <Input
                      type="number"
                      min={10}
                      max={5000}
                      value={guestCount}
                      onChange={(e) =>
                        setGuestCount(Math.max(1, parseInt(e.target.value, 10) || 1))
                      }
                      className="h-9 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Event Date</Label>
                    <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                      <PopoverTrigger>
                        <button
                          type="button"
                          className="w-full h-9 flex items-center justify-between text-xs px-3 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white transition text-left"
                        >
                          <span
                            className={
                              selectedDateObj
                                ? "text-[#172554] font-semibold"
                                : "text-slate-400"
                            }
                          >
                            {selectedDateObj
                              ? format(selectedDateObj, "PPP")
                              : "Pick event date"}
                          </span>
                          <CalendarIcon className="w-3.5 h-3.5 text-[#7C3AED]" />
                        </button>
                      </PopoverTrigger>
                      <PopoverContent align="start" className="w-auto p-1">
                        <Calendar
                          mode="single"
                          selected={selectedDateObj}
                          onSelect={(date) => {
                            if (!date) return;
                            setEventDate(format(date, "yyyy-MM-dd"));
                            setCalendarOpen(false);
                          }}
                          disabled={(date) => {
                            const today = new Date();
                            today.setHours(0, 0, 0, 0);
                            if (date < today) return true;
                            if (!isEditMode && !settings.allowSameDateRequests) {
                              const key = format(date, "yyyy-MM-dd");
                              if (dateSummary[key]?.isFull) return true;
                            }
                            return false;
                          }}
                          modifiers={{ full: fullDates, busy: busyDates }}
                          modifiersClassNames={{
                            full: "!bg-amber-100 !text-amber-900 font-bold border border-amber-300",
                            busy: "!bg-purple-50 !text-[#7C3AED] font-bold",
                          }}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs">Venue / Location</Label>
                    <Input
                      type="text"
                      value={venue}
                      onChange={(e) => setVenue(e.target.value)}
                      placeholder="e.g. Radisson Blu Grand Ballroom, Dhaka"
                      className="h-9 text-xs"
                    />
                  </div>
                </div>
              </>
            )}

            {step === 2 && (
              <div className="space-y-4">
                {/* Sub-Tab Bar: Event Services vs Food & Catering + Search */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-2 rounded-2xl bg-slate-100/90 border border-slate-200/70">
                  <div className="grid grid-cols-2 gap-1.5 flex-1">
                    <button
                      type="button"
                      onClick={() => {
                        setBuilderSubTab("SERVICES");
                        setBuilderSearch("");
                      }}
                      className={`flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-extrabold transition ${
                        builderSubTab === "SERVICES"
                          ? "bg-white text-[#7C3AED] shadow-xs"
                          : "text-slate-600 hover:text-[#172554]"
                      }`}
                    >
                      <Wrench className="w-3.5 h-3.5" />
                      <span>
                        Event Services ({priceSummary.serviceLines.length})
                      </span>
                      {priceSummary.servicesTotal > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-purple-100 text-[#7C3AED] text-[10px]">
                          ৳{priceSummary.servicesTotal.toLocaleString()}
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setBuilderSubTab("FOOD");
                        setBuilderSearch("");
                      }}
                      className={`flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-extrabold transition ${
                        builderSubTab === "FOOD"
                          ? "bg-white text-amber-700 shadow-xs"
                          : "text-slate-600 hover:text-[#172554]"
                      }`}
                    >
                      <Utensils className="w-3.5 h-3.5" />
                      <span>
                        Food &amp; Catering ({priceSummary.foodLines.length})
                      </span>
                      {priceSummary.foodsTotal > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px]">
                          ৳{priceSummary.foodsTotal.toLocaleString()}
                        </span>
                      )}
                    </button>
                  </div>

                  <div className="relative sm:w-52">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <Input
                      type="text"
                      value={builderSearch}
                      onChange={(e) => setBuilderSearch(e.target.value)}
                      placeholder={
                        builderSubTab === "SERVICES"
                          ? "Search services..."
                          : "Search dishes..."
                      }
                      className="pl-8 h-8 text-xs bg-white"
                    />
                  </div>
                </div>

                {/* Selected Items Quick Chips Strip */}
                {(priceSummary.serviceLines.length > 0 ||
                  priceSummary.foodLines.length > 0) && (
                  <div className="p-2.5 rounded-xl bg-purple-50/70 border border-purple-200/80 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-extrabold text-[#172554] mr-1">
                        Your Custom Picks:
                      </span>
                      {priceSummary.serviceLines.map(({ service, tierName }) => (
                        <span
                          key={service.id}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-purple-200 text-[#7C3AED] text-[10px] font-bold"
                        >
                          <span>
                            {service.name}
                            {tierName ? ` (${tierName})` : ""}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleServiceSelection(service)}
                            className="hover:text-red-600"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </span>
                      ))}
                      {priceSummary.foodLines.map(({ item }) => (
                        <span
                          key={item.id}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-amber-200 text-amber-800 text-[10px] font-bold"
                        >
                          <span>{item.name}</span>
                          <button
                            type="button"
                            onClick={() => toggleFoodSelection(item.id)}
                            className="hover:text-red-600"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {builderSubTab === "SERVICES" ? (
                  <div className="space-y-3">
                    {/* Service Category Filter Pills */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setServiceCatFilter("ALL")}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
                          serviceCatFilter === "ALL"
                            ? "bg-[#172554] text-white"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        All Categories ({allServices.length})
                      </button>
                      {serviceCategoryNames.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setServiceCatFilter(cat)}
                          className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
                            serviceCatFilter === cat
                              ? "bg-[#7C3AED] text-white"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>

                    {/* Services Cards Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {filteredServices.map((srv) => {
                        const isIncluded =
                          bookingMode === "PACKAGE" &&
                          packageIncludedServiceIds.has(srv.id);
                        const config = selectedServices[srv.id];
                        const isSelected = isIncluded || Boolean(config);
                        const img =
                          (Array.isArray(srv.images) && srv.images[0]) ||
                          srv.coverImage;
                        const activeTierObj = config?.packageId
                          ? srv.packages?.find((p) => p.id === config.packageId)
                          : undefined;
                        const {
                          effectiveStock,
                          remainingStock,
                          isSoldOut,
                        } = getServiceStockMeta(srv);

                        return (
                          <div
                            key={srv.id}
                            className={`p-3.5 rounded-2xl border transition flex flex-col justify-between gap-3 ${
                              isIncluded
                                ? "border-emerald-300 bg-emerald-50/40"
                                : isSoldOut && !isSelected
                                ? "border-rose-200 bg-rose-50/35 opacity-75"
                                : isSelected
                                ? "border-[#7C3AED] bg-purple-50/40 ring-2 ring-[#7C3AED]/15 shadow-xs"
                                : "border-slate-200 hover:border-purple-200 bg-white"
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                                <TableThumbnail src={img} alt={srv.name} />
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <span className="inline-block px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[9px] font-bold mb-1">
                                      {srv.category?.name || "Service"}
                                    </span>
                                    <h5 className="text-xs font-extrabold text-[#172554] leading-snug">
                                      {srv.name}
                                    </h5>
                                  </div>

                                  {isIncluded ? (
                                    <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold shrink-0">
                                      Included
                                    </span>
                                  ) : (
                                    <button
                                      type="button"
                                      disabled={isSoldOut && !isSelected}
                                      onClick={() => toggleServiceSelection(srv)}
                                      className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition shrink-0 ${
                                        isSoldOut && !isSelected
                                          ? "bg-rose-100 text-rose-700 cursor-not-allowed"
                                          : isSelected
                                          ? "bg-[#7C3AED] text-white cursor-pointer"
                                          : "bg-slate-100 hover:bg-purple-100 text-[#172554] hover:text-[#7C3AED] cursor-pointer"
                                      }`}
                                    >
                                      {isSoldOut && !isSelected
                                        ? "Out of Stock"
                                        : isSelected
                                        ? "✓ Added"
                                        : "+ Add"}
                                    </button>
                                  )}
                                </div>

                                {srv.description && (
                                  <p className="text-[11px] text-slate-500 line-clamp-2 mt-1">
                                    {srv.description}
                                  </p>
                                )}

                                <div className="mt-1.5 flex items-center justify-between gap-2">
                                  <span className="text-xs font-extrabold text-[#7C3AED]">
                                    {isIncluded
                                      ? "৳0 (In Package)"
                                      : activeTierObj
                                      ? `৳${Number(activeTierObj.price || 0).toLocaleString()}`
                                      : `From ৳${Number(srv.basePrice || 0).toLocaleString()}`}
                                  </span>
                                  <span
                                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold tabular-nums ${
                                      isSoldOut
                                        ? "bg-rose-50 text-rose-700 border border-rose-200"
                                        : eventDate && remainingStock === 1
                                        ? "bg-amber-50 text-amber-700 border border-amber-200"
                                        : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                    }`}
                                  >
                                    {isSoldOut
                                      ? "Out of Stock"
                                      : eventDate
                                      ? `${remainingStock} of ${effectiveStock} Left`
                                      : `${effectiveStock} slots/day`}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Expanded Package Tier & Quantity Selector when Selected */}
                            {!isIncluded && config && (
                              <div className="pt-2.5 border-t border-purple-200/70 space-y-2.5 text-[11px]">
                                {srv.packages && srv.packages.length > 0 && (
                                  <div className="space-y-1.5">
                                    <span className="text-[10px] font-extrabold uppercase text-[#7C3AED] block">
                                      Choose Service Option:
                                    </span>
                                    <div className="space-y-1.5">
                                      {srv.packages.map((sp) => {
                                        const activeTier =
                                          config.packageId === sp.id;
                                        return (
                                          <button
                                            key={sp.id}
                                            type="button"
                                            onClick={() =>
                                              updateServicePackageTier(
                                                srv.id,
                                                sp.id
                                              )
                                            }
                                            className={`w-full p-2 rounded-xl border text-left transition ${
                                              activeTier
                                                ? "border-[#7C3AED] bg-white ring-1 ring-[#7C3AED]/30"
                                                : "border-slate-200/80 bg-white/70 hover:bg-white"
                                            }`}
                                          >
                                            <div className="flex items-center justify-between font-bold text-[#172554]">
                                              <span className="truncate pr-1">
                                                {sp.name}
                                              </span>
                                              <span className="text-[#7C3AED] shrink-0">
                                                ৳{Number(sp.price || 0).toLocaleString()}
                                              </span>
                                            </div>
                                            {sp.features?.length > 0 && (
                                              <div className="flex flex-wrap gap-1 mt-1">
                                                {sp.features
                                                  .slice(0, 3)
                                                  .map((f, idx) => (
                                                    <span
                                                      key={idx}
                                                      className="px-1.5 py-0.5 rounded bg-slate-100 text-[9px] text-slate-600"
                                                    >
                                                      {f}
                                                    </span>
                                                  ))}
                                              </div>
                                            )}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>
                                )}

                                <div className="flex items-center justify-between bg-white px-2.5 py-1.5 rounded-xl border border-slate-200/80">
                                  <span className="text-slate-600 font-semibold">
                                    {srv.pricingModel === "PER_HOUR"
                                      ? "Duration (Hours):"
                                      : srv.pricingModel === "PER_DAY"
                                      ? "Duration (Days):"
                                      : "Quantity / Units:"}
                                  </span>

                                  <div className="inline-flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateServiceQty(
                                          srv.id,
                                          srv.pricingModel === "PER_HOUR"
                                            ? "hours"
                                            : srv.pricingModel === "PER_DAY"
                                            ? "days"
                                            : "quantity",
                                          -1
                                        )
                                      }
                                      className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center"
                                    >
                                      <Minus className="w-3 h-3" />
                                    </button>
                                    <span className="font-extrabold text-[#172554] min-w-6 text-center">
                                      {srv.pricingModel === "PER_HOUR"
                                        ? `${config.hours}h`
                                        : srv.pricingModel === "PER_DAY"
                                        ? `${config.days}d`
                                        : config.quantity}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateServiceQty(
                                          srv.id,
                                          srv.pricingModel === "PER_HOUR"
                                            ? "hours"
                                            : srv.pricingModel === "PER_DAY"
                                            ? "days"
                                            : "quantity",
                                          1
                                        )
                                      }
                                      className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center"
                                    >
                                      <Plus className="w-3 h-3" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Quick Switch to Food Menu Banner */}
                    <div className="p-3 rounded-2xl bg-amber-50/80 border border-amber-200/80 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 text-xs text-amber-900">
                        <Utensils className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>
                          Want to add Kacchi Biryani, Polao, Roast &amp; Borhani to your
                          event?
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setBuilderSubTab("FOOD")}
                        className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition shrink-0"
                      >
                        Choose Catering Menu →
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {/* Food Category Filter Pills & Per-Plate Summary */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setFoodCatFilter("ALL")}
                          className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
                            foodCatFilter === "ALL"
                              ? "bg-[#172554] text-white"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                          }`}
                        >
                          All Dishes ({allFoods.length})
                        </button>
                        {foodCategoryNames.map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setFoodCatFilter(cat)}
                            className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
                              foodCatFilter === cat
                                ? "bg-amber-600 text-white"
                                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>

                      <div className="text-xs font-bold text-amber-900 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full">
                        Menu Rate: ৳{priceSummary.perPersonFoodRate}/guest ×{" "}
                        {priceSummary.guests} = ৳
                        {priceSummary.foodsTotal.toLocaleString()}
                      </div>
                    </div>

                    {/* Food Items Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {filteredFoods.map((fi) => {
                        const isIncluded =
                          bookingMode === "PACKAGE" &&
                          packageIncludedFoodIds.has(fi.id);
                        const isSelected =
                          isIncluded || selectedFoodIds.includes(fi.id);
                        const img =
                          (Array.isArray(fi.images) && fi.images[0]) ||
                          fi.coverImage;

                        return (
                          <div
                            key={fi.id}
                            onClick={() => toggleFoodSelection(fi.id)}
                            className={`p-3 rounded-2xl border transition cursor-pointer flex items-center justify-between gap-3 ${
                              isIncluded
                                ? "border-emerald-300 bg-emerald-50/40"
                                : isSelected
                                ? "border-amber-500 bg-amber-50/50 ring-2 ring-amber-400/20"
                                : "border-slate-200 hover:border-amber-300 bg-white"
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                                <TableThumbnail src={img} alt={fi.name} />
                              </div>
                              <div className="min-w-0">
                                <span className="inline-block px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[9px] font-bold mb-0.5">
                                  {fi.category?.name || "Catering"}
                                </span>
                                <p className="text-xs font-extrabold text-[#172554] truncate">
                                  {fi.name}
                                </p>
                                <p className="text-[11px] font-semibold text-amber-700 mt-0.5">
                                  {isIncluded
                                    ? "Included in Package"
                                    : `৳${Number(fi.pricePerPerson).toLocaleString()}/guest · Total ৳${(
                                        Number(fi.pricePerPerson) *
                                        priceSummary.guests
                                      ).toLocaleString()}`}
                                </p>
                              </div>
                            </div>

                            {isIncluded ? (
                              <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold shrink-0">
                                Included
                              </span>
                            ) : (
                              <span
                                className={`px-2.5 py-1 rounded-xl text-[11px] font-bold shrink-0 ${
                                  isSelected
                                    ? "bg-amber-600 text-white"
                                    : "bg-slate-100 text-slate-700"
                                }`}
                              >
                                {isSelected ? "✓ Added" : "+ Add"}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-3">
                    <div>
                      <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-[#7C3AED] text-[10px] font-extrabold">
                        {bookingMode === "PACKAGE"
                          ? "CURATED EVENT PACKAGE"
                          : "CUSTOM BUILT PACKAGE"}
                      </span>
                      <h4 className="text-base font-extrabold text-[#172554] mt-1">
                        {title}
                      </h4>
                      <p className="text-xs text-slate-500">
                        Category: <strong>{activeEventType?.name}</strong>
                      </p>
                    </div>
                    <div className="text-right text-xs text-slate-600 space-y-0.5">
                      <div className="inline-flex items-center gap-1 font-semibold">
                        <Users className="w-3.5 h-3.5 text-[#7C3AED]" />
                        <span>{priceSummary.guests} Guests</span>
                      </div>
                      {eventDate && (
                        <div className="flex items-center justify-end gap-1">
                          <CalendarIcon className="w-3.5 h-3.5 text-[#7C3AED]" />
                          <span>{eventDate}</span>
                        </div>
                      )}
                      {venue && (
                        <div className="flex items-center justify-end gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#7C3AED]" />
                          <span>{venue}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Line Items */}
                  <div className="space-y-2 text-xs">
                    {bookingMode === "PACKAGE" && activePackage && (
                      <div className="p-3 rounded-xl bg-white border border-slate-200/80 space-y-1">
                        <div className="flex items-center justify-between font-bold text-[#172554]">
                          <span>{activePackage.name} (Base Package)</span>
                          <span>৳{priceSummary.packageBase.toLocaleString()}</span>
                        </div>
                        {priceSummary.extraGuests > 0 && (
                          <div className="flex items-center justify-between text-slate-500 text-[11px]">
                            <span>
                              Extra Guests ({priceSummary.extraGuests} × ৳
                              {Number(activePackage.pricePerPerson).toLocaleString()})
                            </span>
                            <span>
                              +৳{priceSummary.extraGuestCost.toLocaleString()}
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    {priceSummary.serviceLines.length > 0 && (
                      <div className="p-3 rounded-xl bg-white border border-slate-200/80 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <p className="text-[10px] font-extrabold uppercase text-slate-400">
                            Selected Services ({priceSummary.serviceLines.length})
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setBuilderSubTab("SERVICES");
                              setStep(2);
                            }}
                            className="text-[11px] font-bold text-[#7C3AED] hover:underline"
                          >
                            Edit Services
                          </button>
                        </div>
                        {priceSummary.serviceLines.map(
                          ({ service, tierName, lineTotal }) => (
                            <div
                              key={service.id}
                              className="flex items-center justify-between text-slate-700"
                            >
                              <span>
                                {service.name}
                                {tierName ? ` — ${tierName}` : ""}
                              </span>
                              <span className="font-semibold">
                                ৳{lineTotal.toLocaleString()}
                              </span>
                            </div>
                          )
                        )}
                      </div>
                    )}

                    {priceSummary.foodLines.length > 0 && (
                      <div className="p-3 rounded-xl bg-white border border-slate-200/80 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <p className="text-[10px] font-extrabold uppercase text-slate-400">
                            Selected Catering Menu ({priceSummary.guests} Guests)
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setBuilderSubTab("FOOD");
                              setStep(2);
                            }}
                            className="text-[11px] font-bold text-[#7C3AED] hover:underline"
                          >
                            Edit Menu
                          </button>
                        </div>
                        {priceSummary.foodLines.map(({ item, lineTotal }) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between text-slate-700"
                          >
                            <span>
                              {item.name} (৳
                              {Number(item.pricePerPerson).toLocaleString()} ×{" "}
                              {priceSummary.guests})
                            </span>
                            <span className="font-semibold">
                              ৳{lineTotal.toLocaleString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Total Box */}
                  <div className="pt-3 border-t border-slate-200 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#172554]">
                        <Receipt className="w-4 h-4 text-[#7C3AED]" />
                        <span>Total Event Package Budget</span>
                      </div>
                      <span className="text-lg font-extrabold text-[#7C3AED] tabular-nums">
                        ৳{priceSummary.grandTotal.toLocaleString()}
                      </span>
                    </div>

                    {!isEditMode && priceSummary.grandTotal > 0 && (
                      <div className="p-3 rounded-xl bg-gradient-to-r from-pink-50/80 to-purple-50/70 border border-pink-200/80 space-y-1.5 text-[11px] tabular-nums">
                        <div className="flex items-center justify-between font-extrabold text-[#E2136E]">
                          <span>1. Booking Advance (30% to Confirm)</span>
                          <span>৳{Math.round(priceSummary.grandTotal * 0.3).toLocaleString()}</span>
                        </div>
                        <div className="flex items-center justify-between text-slate-600">
                          <span>2. Pre-Event (50%, 5 days prior) &bull; 3. Final (20%)</span>
                          <span>
                            ৳{Math.round(priceSummary.grandTotal * 0.5).toLocaleString()} + ৳
                            {Math.max(
                              0,
                              priceSummary.grandTotal -
                                Math.round(priceSummary.grandTotal * 0.3) -
                                Math.round(priceSummary.grandTotal * 0.5)
                            ).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-[10px] font-bold text-emerald-700">
                          ★ Paying 30% Advance locks date stock &amp; auto-activates AI Photo Cloud
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs">
                    Special Requirements / Event Notes (Optional)
                  </Label>
                  <Textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={2}
                    placeholder="Stage color theme, timing preferences, dietary instructions..."
                    className="text-xs"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sticky Live Price & Navigation Footer */}
        <DialogFooter className="mt-0 px-5 py-3 bg-slate-50 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold text-slate-500">
              Live Total:
            </span>
            <span className="text-base font-extrabold text-[#172554]">
              ৳{priceSummary.grandTotal.toLocaleString()}
            </span>
            <span className="text-[10px] text-slate-400">
              ({priceSummary.guests} guests)
            </span>
          </div>

          <div className="flex items-center gap-2">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3)}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
              >
                Cancel
              </button>
            )}

            {step < 3 ? (
              <button
                type="button"
                onClick={handleNextStep}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold shadow-xs transition"
              >
                <span>
                  {step === 1
                    ? "Customize Services & Menu"
                    : "Review Quotation"}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : isEditMode ? (
              <button
                type="button"
                onClick={() => handleConfirmBooking("LATER")}
                disabled={isSaving || isDateBlocked}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] hover:from-[#6D28D9] hover:to-[#5B21B6] text-white text-xs font-bold shadow-md shadow-[#7C3AED]/20 disabled:opacity-50 transition cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isSaving ? "Saving..." : "Update Event Booking"}</span>
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleConfirmBooking("LATER")}
                  disabled={isSaving || isDateBlocked}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-[#172554] text-xs font-bold disabled:opacity-50 transition cursor-pointer"
                >
                  <span>Save &amp; Pay Later</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleConfirmBooking("BKASH")}
                  disabled={isSaving || isDateBlocked}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#E2136E] hover:bg-[#c80e60] text-white text-xs font-extrabold shadow-md shadow-pink-500/20 disabled:opacity-50 transition cursor-pointer tabular-nums"
                >
                  <Wallet className="w-3.5 h-3.5" />
                  <span>
                    {isSaving
                      ? "Processing..."
                      : `Pay 30% bKash (৳${Math.round(priceSummary.grandTotal * 0.3).toLocaleString()})`}
                  </span>
                </button>
              </div>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
