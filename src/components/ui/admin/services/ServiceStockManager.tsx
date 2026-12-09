"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Minus,
  Plus,
  Sliders,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import {
  ServiceStockOverviewItem,
  useDeleteServiceDateStockOverrideMutation,
  useGetServiceStockOverviewQuery,
  useUpdateServiceDefaultStockMutation,
  useUpsertServiceDateStockOverrideMutation,
} from "@/redux/features/serviceCatalog/serviceCatalogApi";
import ServiceDateOverrideDialog from "./ServiceDateOverrideDialog";
import ServiceStockSummaryStrip from "./ServiceStockSummaryStrip";
import ServiceStockToolbar from "./ServiceStockToolbar";
import UpcomingServiceBookingsCard from "./UpcomingServiceBookingsCard";

export default function ServiceStockManager() {
  const todayKey = new Date().toISOString().slice(0, 10);
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [search, setSearch] = useState("");
  const [stockFilter, setStockFilter] = useState<"ALL" | "BOOKED" | "SOLD_OUT">("ALL");
  const [overrideTarget, setOverrideTarget] = useState<ServiceStockOverviewItem | null>(null);

  const { data: res, isLoading, isFetching } = useGetServiceStockOverviewQuery({
    date: selectedDate,
  });

  const [updateDefaultStock, { isLoading: savingDefault }] =
    useUpdateServiceDefaultStockMutation();
  const [upsertDateOverride, { isLoading: savingOverride }] =
    useUpsertServiceDateStockOverrideMutation();
  const [deleteDateOverride, { isLoading: deletingOverride }] =
    useDeleteServiceDateStockOverrideMutation();

  const overview = res?.data;
  const items = useMemo(() => overview?.items || [], [overview]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchQuery =
        !q ||
        item.serviceName.toLowerCase().includes(q) ||
        item.categoryName.toLowerCase().includes(q);
      const matchFilter =
        stockFilter === "ALL" ||
        (stockFilter === "BOOKED" && item.bookedQty > 0) ||
        (stockFilter === "SOLD_OUT" && item.isSoldOut);
      return matchQuery && matchFilter;
    });
  }, [items, search, stockFilter]);

  const handleAdjustDefaultStock = async (item: ServiceStockOverviewItem, delta: number) => {
    const next = Math.max(0, Math.min(100, item.defaultDailyStock + delta));
    if (next === item.defaultDailyStock) return;
    try {
      await updateDefaultStock({ serviceId: item.serviceId, dailyStock: next }).unwrap();
      toast.success(`${item.serviceName} default stock updated to ${next}/day`);
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to update daily stock");
    }
  };

  const handleSaveOverride = async (payload: {
    date: string;
    stockLimit: number;
    note?: string;
  }) => {
    if (!overrideTarget) return;
    try {
      await upsertDateOverride({
        serviceId: overrideTarget.serviceId,
        date: payload.date,
        stockLimit: payload.stockLimit,
        note: payload.note,
      }).unwrap();
      toast.success(
        `${overrideTarget.serviceName} limit on ${payload.date} set to ${payload.stockLimit}`
      );
      setOverrideTarget(null);
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to save date stock override");
    }
  };

  const handleResetOverride = async (date: string) => {
    if (!overrideTarget) return;
    try {
      await deleteDateOverride({ serviceId: overrideTarget.serviceId, date }).unwrap();
      toast.success(`Restored default stock for ${overrideTarget.serviceName} on ${date}`);
      setOverrideTarget(null);
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to reset date stock");
    }
  };

  return (
    <div className="space-y-6">
      <ServiceStockSummaryStrip selectedDate={selectedDate} overview={overview} />

      <ServiceStockToolbar
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
        stockFilter={stockFilter}
        onStockFilterChange={setStockFilter}
        search={search}
        onSearchChange={setSearch}
      />

      {/* Per-Service Daily Stock & Date Bookings Table */}
      <div className="rounded-2xl border border-slate-200/85 overflow-hidden bg-white">
        <Table className="text-xs">
          <TableHeader className="bg-slate-50/90">
            <TableRow className="hover:bg-slate-50/90">
              <TableHead>Service &amp; Category</TableHead>
              <TableHead>Default Daily Stock</TableHead>
              <TableHead>Stock on {selectedDate}</TableHead>
              <TableHead>Booked Events on {selectedDate}</TableHead>
              <TableHead className="text-right">Date Override</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading || isFetching ? (
              [1, 2, 3, 4].map((i) => (
                <TableRow key={i}>
                  <TableCell colSpan={5} className="py-5">
                    <div className="h-5 bg-slate-100 rounded animate-pulse" />
                  </TableCell>
                </TableRow>
              ))
            ) : filteredItems.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-slate-400">
                  No services match your filter for {selectedDate}.
                </TableCell>
              </TableRow>
            ) : (
              filteredItems.map((item) => (
                <TableRow key={item.serviceId}>
                  <TableCell className="py-3">
                    <div className="font-bold text-[#172554]">{item.serviceName}</div>
                    <div className="text-[10px] text-slate-400">{item.categoryName}</div>
                  </TableCell>

                  <TableCell>
                    <div className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg p-1">
                      <button
                        type="button"
                        disabled={savingDefault || item.defaultDailyStock <= 0}
                        onClick={() => handleAdjustDefaultStock(item, -1)}
                        className="w-6 h-6 rounded bg-white hover:bg-purple-50 text-slate-700 flex items-center justify-center border border-slate-200 cursor-pointer disabled:opacity-40"
                        title="Decrease default daily stock"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2 font-extrabold text-[#172554] tabular-nums">
                        {item.defaultDailyStock}/day
                      </span>
                      <button
                        type="button"
                        disabled={savingDefault}
                        onClick={() => handleAdjustDefaultStock(item, 1)}
                        className="w-6 h-6 rounded bg-white hover:bg-purple-50 text-slate-700 flex items-center justify-center border border-slate-200 cursor-pointer disabled:opacity-40"
                        title="Increase default daily stock"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </TableCell>

                  <TableCell className="tabular-nums">
                    <div className="flex flex-col gap-1">
                      <span
                        className={`inline-flex items-center gap-1 w-fit px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${
                          item.isSoldOut
                            ? "bg-rose-50 text-rose-700 border-rose-200"
                            : item.isLowStock
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : "bg-emerald-50 text-emerald-700 border-emerald-200"
                        }`}
                      >
                        {item.isSoldOut ? (
                          <AlertTriangle className="w-3 h-3" />
                        ) : (
                          <CheckCircle2 className="w-3 h-3" />
                        )}
                        <span>
                          {item.remainingStock} / {item.effectiveStock} available (
                          {item.bookedQty} booked)
                        </span>
                      </span>
                      {item.isDateOverridden && (
                        <span className="text-[10px] font-semibold text-[#7C3AED]">
                          Custom limit for date{item.overrideNote ? `: ${item.overrideNote}` : ""}
                        </span>
                      )}
                    </div>
                  </TableCell>

                  <TableCell>
                    {item.bookings.length === 0 ? (
                      <span className="text-[11px] text-slate-400">
                        No bookings on {selectedDate}
                      </span>
                    ) : (
                      <div className="space-y-1">
                        {item.bookings.map((bk) => (
                          <div
                            key={bk.selectionId}
                            className="px-2.5 py-1.5 rounded-lg bg-purple-50/70 border border-purple-100 text-[11px] flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <span className="font-bold text-[#172554] truncate block max-w-[200px]">
                                {bk.eventTitle}
                              </span>
                              <span className="text-[10px] text-slate-500">
                                {bk.clientName}
                                {bk.venue ? ` · ${bk.venue}` : ""}
                              </span>
                            </div>
                            <span className="px-1.5 py-0.5 rounded bg-white border border-purple-200 text-[#7C3AED] font-extrabold text-[10px] shrink-0 tabular-nums">
                              Qty {bk.quantity}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </TableCell>

                  <TableCell className="text-right">
                    <button
                      type="button"
                      onClick={() => setOverrideTarget(item)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-[#7C3AED] text-[11px] font-bold text-[#172554] hover:text-[#7C3AED] transition cursor-pointer whitespace-nowrap"
                    >
                      <Sliders className="w-3 h-3" />
                      <span>{item.isDateOverridden ? "Edit Date Limit" : "Override Date"}</span>
                    </button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Upcoming Chronological Service Bookings */}
      <UpcomingServiceBookingsCard
        bookings={overview?.upcomingBookings || []}
        onInspectDate={(d) => setSelectedDate(d)}
      />

      <ServiceDateOverrideDialog
        target={overrideTarget}
        selectedDate={selectedDate}
        onClose={() => setOverrideTarget(null)}
        onSave={handleSaveOverride}
        onResetOverride={handleResetOverride}
        isSaving={savingOverride || deletingOverride}
      />
    </div>
  );
}
