"use client";

import React, { useEffect, useState } from "react";
import { format } from "date-fns";
import {
  Calendar as CalendarIcon,
  Users,
  Utensils,
  Camera,
  Wrench,
  Check,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EventWizardState } from "./types";
import {
  useCheckVendorAvailabilityQuery,
  useGetDateAvailabilityQuery,
} from "@/redux/features/event/eventApi";
import toast from "react-hot-toast";

interface StepCustomBuilderProps {
  state: EventWizardState;
  setState: React.Dispatch<React.SetStateAction<EventWizardState>>;
  services: any[];
  foodItems: any[];
  foodCategories: any[];
  onBack: () => void;
  onNext: () => void;
  registerContinueHandler?: (fn: () => void) => void;
}

const formatPricingModelLabel = (model?: string) => {
  switch (model) {
    case "PER_PERSON":
      return "/ person";
    case "PER_HOUR":
      return "/ hr";
    case "PER_DAY":
      return "/ day";
    default:
      return "Fixed Package";
  }
};

export default function StepCustomBuilder({
  state,
  setState,
  services,
  foodItems,
  foodCategories,
  onBack,
  onNext,
  registerContinueHandler,
}: StepCustomBuilderProps) {
  const [activeFoodCat, setActiveFoodCat] = useState<string>("all");
  const [calendarOpen, setCalendarOpen] = useState(false);

  const { data: dateAvailabilityRes } = useGetDateAvailabilityQuery(undefined);
  const dateSettings = dateAvailabilityRes?.data?.settings || {
    allowSameDateRequests: true,
  };
  const dateSummary: Record<
    string,
    { total: number; confirmed: number; pending: number; isFull: boolean }
  > = dateAvailabilityRes?.data?.dates || {};

  const parsedDate = state.eventDate ? new Date(`${state.eventDate}T00:00:00`) : undefined;
  const selectedDateObj =
    parsedDate && !isNaN(parsedDate.getTime()) ? parsedDate : undefined;

  const fullDates = Object.entries(dateSummary)
    .filter(([, info]) => info.isFull)
    .map(([dateStr]) => new Date(`${dateStr}T00:00:00`));
  const busyDates = Object.entries(dateSummary)
    .filter(([, info]) => info.total > 0 && !info.isFull)
    .map(([dateStr]) => new Date(`${dateStr}T00:00:00`));

  // Live Date Availability Check via backend
  const { data: availabilityRes, isFetching: checkingAvailability } =
    useCheckVendorAvailabilityQuery(
      { date: state.eventDate },
      { skip: !state.eventDate }
    );

  const bookedServiceIds: string[] = availabilityRes?.data?.bookedServiceIds || [];
  const serviceStocks: Record<
    string,
    {
      effectiveStock: number;
      bookedCount: number;
      remainingStock: number;
      isSoldOut: boolean;
    }
  > = availabilityRes?.data?.serviceStocks || {};
  const isDateBlocked = Boolean(availabilityRes?.data?.isDateBlocked);

  const photographyServices = services.filter(
    (s) =>
      s.isActive !== false &&
      (s.name.toLowerCase().includes("photo") || s.name.toLowerCase().includes("video"))
  );
  const addonServices = services.filter(
    (s) =>
      s.isActive !== false &&
      !s.name.toLowerCase().includes("photo") &&
      !s.name.toLowerCase().includes("video")
  );

  const getServiceStockState = (svc: any) => {
    const stockInfo = serviceStocks[svc.id];
    const effectiveStock = stockInfo ? stockInfo.effectiveStock : Number(svc.dailyStock ?? 3);
    const remainingStock = stockInfo ? stockInfo.remainingStock : effectiveStock;
    const isSoldOut =
      isDateBlocked ||
      effectiveStock <= 0 ||
      remainingStock <= 0 ||
      bookedServiceIds.includes(svc.id) ||
      Boolean(stockInfo?.isSoldOut);
    return { stockInfo, effectiveStock, remainingStock, isSoldOut };
  };

  // Auto-remove any previously selected service that becomes Out of Stock when the date changes
  useEffect(() => {
    if (!state.eventDate || checkingAvailability) return;
    if (!availabilityRes?.data && !services.length) return;

    const svcMap = new Map(services.map((s) => [s.id, s]));
    const removedNames: string[] = [];

    const validSelected = state.selectedServices.filter((sel) => {
      const svc = svcMap.get(sel.serviceId);
      const stockInfo = serviceStocks[sel.serviceId];
      const effectiveStock = stockInfo
        ? stockInfo.effectiveStock
        : Number(svc?.dailyStock ?? 3);
      const remainingStock = stockInfo ? stockInfo.remainingStock : effectiveStock;
      const soldOut =
        isDateBlocked ||
        effectiveStock <= 0 ||
        remainingStock <= 0 ||
        bookedServiceIds.includes(sel.serviceId) ||
        Boolean(stockInfo?.isSoldOut) ||
        sel.quantity > remainingStock;

      if (soldOut) {
        removedNames.push(sel.name || svc?.name || "Service");
        return false;
      }
      return true;
    });

    if (removedNames.length > 0) {
      setState((prev) => ({
        ...prev,
        selectedServices: prev.selectedServices.filter((s) =>
          validSelected.some((v) => v.serviceId === s.serviceId)
        ),
      }));
      toast.error(
        `Removed out-of-stock service(s) for ${state.eventDate}: ${removedNames.join(", ")}`
      );
    }
  }, [
    state.eventDate,
    checkingAvailability,
    availabilityRes,
    isDateBlocked,
    bookedServiceIds,
    serviceStocks,
    services,
    state.selectedServices,
    setState,
  ]);

  const toggleService = (svc: any, isPhoto = false) => {
    const alreadySelected = state.selectedServices.some((s) => s.serviceId === svc.id);
    if (alreadySelected) {
      setState((prev) => ({
        ...prev,
        selectedServices: prev.selectedServices.filter((s) => s.serviceId !== svc.id),
      }));
      return;
    }

    const { isSoldOut, remainingStock } = getServiceStockState(svc);
    if (isDateBlocked) {
      toast.error(`Bookings are blocked on ${state.eventDate}. Please choose another date.`);
      return;
    }
    if (isSoldOut || remainingStock <= 0) {
      toast.error(
        state.eventDate
          ? `${svc.name} is out of stock on ${state.eventDate} and cannot be added.`
          : `${svc.name} is currently out of stock (0 available) and cannot be added.`
      );
      return;
    }

    setState((prev) => ({
      ...prev,
      selectedServices: [
        ...prev.selectedServices,
        {
          serviceId: svc.id,
          name: svc.name,
          basePrice: Number(svc.basePrice),
          pricingModel: svc.pricingModel,
          quantity: 1,
          hours: prev.photographyHours,
          isPhotography: isPhoto,
          includeAiAddon: isPhoto,
        },
      ],
    }));
  };

  const toggleFood = (item: any) => {
    setState((prev) => {
      const exists = prev.selectedFoods.some((f) => f.foodItemId === item.id);
      if (exists) {
        return {
          ...prev,
          selectedFoods: prev.selectedFoods.filter((f) => f.foodItemId !== item.id),
        };
      }
      return {
        ...prev,
        selectedFoods: [
          ...prev.selectedFoods,
          {
            foodItemId: item.id,
            name: item.name,
            pricePerPerson: Number(item.pricePerPerson),
            categoryName: item.category?.name,
          },
        ],
      };
    });
  };

  const filteredFood = foodItems.filter(
    (f) => f.isActive !== false && (activeFoodCat === "all" || f.categoryId === activeFoodCat)
  );

  const handleContinue = () => {
    if (!state.eventDate || !state.venue.trim()) {
      toast.error("Please enter Event Date and Venue Address!");
      return;
    }
    if (isDateBlocked) {
      toast.error("This date is blocked by Admin. Please choose another date.");
      return;
    }
    const svcMap = new Map(services.map((s) => [s.id, s]));
    const invalidSelected = state.selectedServices.filter((sel) => {
      const svc = svcMap.get(sel.serviceId);
      if (!svc) return true;
      const { isSoldOut, remainingStock } = getServiceStockState(svc);
      return isSoldOut || sel.quantity > remainingStock;
    });
    if (invalidSelected.length > 0) {
      toast.error(
        `Please remove out-of-stock service(s): ${invalidSelected.map((s) => s.name).join(", ")}`
      );
      return;
    }
    onNext();
  };

  React.useEffect(() => {
    registerContinueHandler?.(handleContinue);
  });

  return (
    <div className="space-y-6">
      {/* 1. Date, Time, Venue & Guest Count */}
      <div className="bg-white rounded-2xl border border-slate-200/85 p-5 sm:p-7 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold text-[#172554] flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-[#7C3AED]" />
            <span>Date, Time, Venue &amp; Guest Count</span>
          </h2>
          {state.eventDate && (
            <div className="text-xs font-bold">
              {checkingAvailability ? (
                <span className="text-slate-400">Checking date stock availability...</span>
              ) : isDateBlocked ? (
                <span className="inline-flex items-center gap-1 text-rose-700 bg-rose-50 border border-rose-200 px-3 py-1 rounded-full">
                  <AlertTriangle className="w-3.5 h-3.5" /> Date Blocked by Admin
                </span>
              ) : bookedServiceIds.length === 0 ? (
                <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                  <CheckCircle2 className="w-3.5 h-3.5" /> All Service Stock Available
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full">
                  <AlertTriangle className="w-3.5 h-3.5" /> {bookedServiceIds.length} Service(s) Sold Out on Date
                </span>
              )}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#172554] mb-1.5">Event Date *</label>
            <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
              <PopoverTrigger>
                <button
                  type="button"
                  className="w-full h-11 flex items-center justify-between text-sm px-3.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white transition text-left cursor-pointer"
                >
                  <span
                    className={
                      selectedDateObj
                        ? "text-[#172554] font-semibold"
                        : "text-slate-400"
                    }
                  >
                    {selectedDateObj ? format(selectedDateObj, "PPP") : "Pick event date"}
                  </span>
                  <CalendarIcon className="w-4 h-4 text-[#7C3AED] shrink-0" />
                </button>
              </PopoverTrigger>
              <PopoverContent align="start" className="w-auto p-1">
                <Calendar
                  mode="single"
                  selected={selectedDateObj}
                  onSelect={(date) => {
                    if (!date) return;
                    setState((p) => ({ ...p, eventDate: format(date, "yyyy-MM-dd") }));
                    setCalendarOpen(false);
                  }}
                  disabled={(date) => {
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    if (date < today) return true;
                    if (!dateSettings.allowSameDateRequests) {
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
          <div>
            <label className="block text-xs font-bold text-[#172554] mb-1.5">Time Slot</label>
            <Select
              value={state.eventTime}
              onValueChange={(val) => setState((p) => ({ ...p, eventTime: val }))}
            >
              <SelectTrigger className="w-full h-11 text-sm font-semibold px-3.5 rounded-xl border-slate-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] text-[#172554]">
                <SelectValue placeholder="Select time slot" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Morning (10:00 AM - 3:00 PM)">Morning (10:00 AM - 3:00 PM)</SelectItem>
                <SelectItem value="Afternoon (2:00 PM - 6:00 PM)">Afternoon (2:00 PM - 6:00 PM)</SelectItem>
                <SelectItem value="Evening (6:00 PM - 11:00 PM)">Evening (6:00 PM - 11:00 PM)</SelectItem>
                <SelectItem value="Full Day (10:00 AM - 11:00 PM)">Full Day (10:00 AM - 11:00 PM)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="block text-xs font-bold text-[#172554] mb-1.5 flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-[#7C3AED]" /> Exact Guest Count *
            </label>
            <input
              type="number"
              min={10}
              value={state.guestCount}
              onChange={(e) => setState((p) => ({ ...p, guestCount: Math.max(1, Number(e.target.value)) }))}
              className="w-full h-11 text-sm font-bold px-3.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#7C3AED] tabular-nums transition"
            />
            <div className="flex flex-wrap items-center gap-1.5 mt-2">
              {[100, 200, 300, 500].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setState((p) => ({ ...p, guestCount: preset }))}
                  className={`px-2 py-0.5 rounded-md text-[11px] font-bold transition cursor-pointer tabular-nums ${
                    state.guestCount === preset
                      ? "bg-[#7C3AED] text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-purple-50 hover:text-[#7C3AED]"
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#172554] mb-1.5">Precise Venue / Event Address *</label>
          <input
            type="text"
            value={state.venue}
            onChange={(e) => setState((p) => ({ ...p, venue: e.target.value }))}
            placeholder="e.g. House 14, Road 11, Gulshan-1 / Convention Hall Name"
            className="w-full h-11 text-sm px-3.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#7C3AED] transition"
          />
        </div>
      </div>

      {/* 2. Food & Catering Module */}
      <div className="bg-white rounded-2xl border border-slate-200/85 p-5 sm:p-7 shadow-xs space-y-5">
        <div>
          <h2 className="text-lg font-extrabold text-[#172554] flex items-center gap-2">
            <Utensils className="w-5 h-5 text-emerald-600" />
            <span>Food &amp; Catering Menu ({state.guestCount} Guests)</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Unit prices automatically multiply by {state.guestCount} guests.
          </p>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveFoodCat("all")}
            className={`min-h-[36px] px-3.5 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer ${
              activeFoodCat === "all" ? "bg-[#172554] text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            All Dishes
          </button>
          {foodCategories.map((c: any) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setActiveFoodCat(c.id)}
              className={`min-h-[36px] px-3.5 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                activeFoodCat === c.id ? "bg-[#172554] text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filteredFood.map((item: any) => {
            const isSelected = state.selectedFoods.some((f) => f.foodItemId === item.id);
            const totalForGuests = Number(item.pricePerPerson) * state.guestCount;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleFood(item)}
                className={`flex items-center gap-3.5 p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                  isSelected
                    ? "border-[#7C3AED] bg-purple-50/50 ring-2 ring-[#7C3AED]/15"
                    : "border-slate-200 hover:border-purple-200"
                }`}
              >
                <img
                  src={item.images?.[0] || "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?q=80&w=200&auto=format&fit=crop"}
                  alt={item.name}
                  className="w-14 h-14 rounded-xl object-cover shrink-0 bg-slate-100"
                />
                <div className="flex-grow min-w-0">
                  <div className="text-sm font-bold text-[#172554] truncate">{item.name}</div>
                  <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                    ৳{Number(item.pricePerPerson).toLocaleString()}/person &bull;{" "}
                    <span className="font-bold text-[#7C3AED]">৳{totalForGuests.toLocaleString()}</span>
                  </div>
                </div>
                <div
                  className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 border ${
                    isSelected ? "bg-[#7C3AED] border-[#7C3AED] text-white" : "border-slate-300"
                  }`}
                >
                  {isSelected && <Check className="w-3.5 h-3.5" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Photography & Media + Additional Services */}
      <div className="bg-white rounded-2xl border border-slate-200/85 p-5 sm:p-7 shadow-xs space-y-6">
        <div>
          <h2 className="text-lg font-extrabold text-[#172554] flex items-center gap-2">
            <Camera className="w-5 h-5 text-[#7C3AED]" />
            <span>Photography, Media &amp; Add-on Services</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Select photography tiers and any additional services you need.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[...photographyServices, ...addonServices].map((svc: any) => {
            const isPhoto =
              svc.name.toLowerCase().includes("photo") || svc.name.toLowerCase().includes("video");
            const isSelected = state.selectedServices.some((s) => s.serviceId === svc.id);
            const { stockInfo, effectiveStock, remainingStock, isSoldOut } =
              getServiceStockState(svc);
            const isLowStock =
              Boolean(state.eventDate) && !isSoldOut && remainingStock === 1 && effectiveStock > 1;
            const thumb = Array.isArray(svc.images) && svc.images[0] ? svc.images[0] : svc.coverImage;
            return (
              <button
                key={svc.id}
                type="button"
                disabled={isSoldOut && !isSelected}
                onClick={() => toggleService(svc, isPhoto)}
                className={`flex items-center gap-3.5 p-3.5 rounded-2xl border text-left transition ${
                  isSoldOut && !isSelected
                    ? "border-red-200 bg-red-50/40 opacity-65 cursor-not-allowed"
                    : isSelected
                    ? "border-[#7C3AED] bg-purple-50/50 ring-2 ring-[#7C3AED]/15 cursor-pointer"
                    : "border-slate-200 hover:border-purple-200 cursor-pointer"
                }`}
              >
                {thumb ? (
                  <img
                    src={thumb}
                    alt={svc.name}
                    className="w-14 h-14 rounded-xl object-cover shrink-0 bg-slate-100"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-xl bg-slate-100 flex items-center justify-center shrink-0 text-[#7C3AED]">
                    {isPhoto ? <Camera className="w-5 h-5" /> : <Wrench className="w-5 h-5" />}
                  </div>
                )}
                <div className="flex-grow min-w-0">
                  <div className="text-sm font-bold text-[#172554] truncate">
                    {svc.name}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                    ৳{Number(svc.basePrice).toLocaleString()}{" "}
                    <span className="text-slate-400">&bull; {formatPricingModelLabel(svc.pricingModel)}</span>
                  </div>
                  <div className="mt-1">
                    {state.eventDate ? (
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold border tabular-nums ${
                          isSoldOut
                            ? "bg-rose-50 text-rose-700 border-rose-200"
                            : isLowStock
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : "bg-emerald-50 text-emerald-700 border-emerald-200"
                        }`}
                      >
                        {isSoldOut
                          ? `Out of Stock (${stockInfo?.bookedCount ?? effectiveStock}/${effectiveStock})`
                          : isLowStock
                          ? `Only 1 of ${effectiveStock} Left`
                          : `${remainingStock} of ${effectiveStock} Left`}
                      </span>
                    ) : effectiveStock <= 0 ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                        Out of Stock (0/day)
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-600 tabular-nums">
                        Up to {effectiveStock} slots/day
                      </span>
                    )}
                  </div>
                </div>
                <div
                  className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 border ${
                    isSelected ? "bg-[#7C3AED] border-[#7C3AED] text-white" : "border-slate-300"
                  }`}
                >
                  {isSelected && <Check className="w-3.5 h-3.5" />}
                </div>
              </button>
            );
          })}
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 min-h-[46px] px-5 rounded-xl border border-slate-200 text-xs sm:text-sm font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <button
            type="button"
            onClick={handleContinue}
            className="inline-flex items-center gap-2 min-h-[46px] px-6 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs sm:text-sm font-extrabold shadow-md shadow-[#7C3AED]/20 transition cursor-pointer whitespace-nowrap"
          >
            <span>Review &amp; Checkout</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
