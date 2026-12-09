"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useGetAdminEventPaymentOverviewQuery } from "@/redux/features/payment/paymentApi";
import AdminPaymentsKpiStrip from "./AdminPaymentsKpiStrip";
import EventPaymentsByDateTable from "./EventPaymentsByDateTable";
import EventPaymentManageSheet from "./EventPaymentManageSheet";
import ClientPaymentsTab from "../accounting/ClientPaymentsTab";
import { Calendar, CreditCard, Receipt, Wallet } from "lucide-react";

export default function AdminPaymentsConsole() {
  const { data, isLoading } = useGetAdminEventPaymentOverviewQuery();
  const [selectedEvent, setSelectedEvent] = useState<any | null>(null);

  const kpis = data?.data?.kpis || {
    totalEvents: 0,
    totalContractValue: 0,
    totalCollected: 0,
    totalDue: 0,
    bkashCollected: 0,
    officeManualCollected: 0,
    unpaidEventsCount: 0,
    advancePaidCount: 0,
    fullyPaidCount: 0,
  };

  const events: any[] = useMemo(() => data?.data?.events || [], [data]);

  const ledgerEventsForModal = useMemo(
    () =>
      events.map((ev) => ({
        eventId: ev.id,
        eventNo: ev.eventNo,
        title: ev.title,
        revenueTotal: Number(ev.schedule?.grandTotal || 0),
        paidAmount: Number(ev.schedule?.paid || 0),
      })),
    [events]
  );

  return (
    <div className="max-w-[1280px] mx-auto space-y-6 motion-preset-fade motion-duration-300">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200/80">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-50 text-[#E2136E] text-[11px] font-extrabold border border-pink-200 mb-2">
            <CreditCard className="w-3.5 h-3.5" />
            <span>Installment Collections &amp; bKash Ledger</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172554] tracking-tight">
            Event Bookings &amp; Percentage Payment Manager
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Track who booked which event on what date, monitor 30% / 50% / 20% installments, and collect in-office Cash or Bank payments instantly.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/events"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white hover:bg-purple-50 border border-slate-200 text-[#172554] text-xs font-bold shadow-2xs transition"
          >
            <Calendar className="w-4 h-4 text-[#7C3AED]" />
            <span>All Events</span>
          </Link>
          <Link
            href="/admin/accounting"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#172554] hover:bg-[#1e3a8a] text-white text-xs font-bold shadow-sm transition"
          >
            <Wallet className="w-4 h-4 text-[#F5B942]" />
            <span>P&amp;L Accounting ERP</span>
          </Link>
        </div>
      </div>

      <AdminPaymentsKpiStrip kpis={kpis} />

      <Tabs defaultValue="by-event">
        <TabsList className="w-full justify-start overflow-x-auto">
          <TabsTrigger value="by-event">
            <Calendar className="w-3.5 h-3.5 text-[#7C3AED]" />
            <span>Booked Events by Date &amp; % ({events.length})</span>
          </TabsTrigger>
          <TabsTrigger value="payments">
            <Receipt className="w-3.5 h-3.5 text-[#E2136E]" />
            <span>All Payment Receipts (bKash &amp; Office)</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="by-event" className="mt-4">
          <EventPaymentsByDateTable
            events={events}
            isLoading={isLoading}
            onManageEventPayment={(ev) => setSelectedEvent(ev)}
          />
        </TabsContent>

        <ClientPaymentsTab eventLedgers={ledgerEventsForModal} />
      </Tabs>

      <EventPaymentManageSheet
        open={Boolean(selectedEvent)}
        onOpenChange={(open) => {
          if (!open) setSelectedEvent(null);
        }}
        eventId={selectedEvent?.id || null}
        eventMeta={selectedEvent}
      />
    </div>
  );
}
