"use client";

import React from "react";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
} from "@/components/ui/table";
import TablePagination from "@/components/shared/TablePagination";
import EventsLedgerRow from "./EventsLedgerRow";
import {
  EventStatusDecision,
  PlatformCapacitySettings,
} from "./eventAdminUtils";

interface EventsLedgerTableProps {
  isLoading: boolean;
  filteredCount: number;
  paginatedEvents: any[];
  safePage: number;
  onPageChange: (page: number) => void;
  dateGroups: Record<string, any[]>;
  settings: PlatformCapacitySettings;
  isUpdatingStatus: boolean;
  onInspect: (event: any) => void;
  onEdit: (event: any) => void;
  onCollectPayment: (event: any) => void;
  onStatusDecision: (event: any, status: EventStatusDecision) => void;
  onToggleActive: (eventId: string, title: string) => void;
  onDelete: (eventId: string, title: string) => void;
}

export default function EventsLedgerTable({
  isLoading,
  filteredCount,
  paginatedEvents,
  safePage,
  onPageChange,
  dateGroups,
  settings,
  isUpdatingStatus,
  onInspect,
  onEdit,
  onCollectPayment,
  onStatusDecision,
  onToggleActive,
  onDelete,
}: EventsLedgerTableProps) {
  if (isLoading) {
    return (
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 text-slate-500 font-semibold border-y border-slate-100">
            <tr>
              <th className="py-3 px-4">Cover &amp; Event</th>
              <th className="py-3 px-4">Booking Mode</th>
              <th className="py-3 px-4">Selections &amp; Budget</th>
              <th className="py-3 px-4">Host Details</th>
              <th className="py-3 px-4">Event Date</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Manage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {[1, 2, 3, 4, 5].map((i) => (
              <tr key={i}>
                <td colSpan={7} className="py-4 px-4">
                  <div className="w-full h-8 rounded-lg bg-slate-100 animate-pulse" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (filteredCount === 0) {
    return (
      <div className="py-12 text-center text-xs text-slate-400">
        No events match your current filters.
      </div>
    );
  }

  return (
    <>
      <div className="rounded-xl border border-slate-200/80 overflow-hidden">
        <Table className="text-xs">
          <TableHeader className="bg-slate-50/90">
            <TableRow className="hover:bg-slate-50/90">
              <TableHead className="w-[240px]">Event Details</TableHead>
              <TableHead>Booking Mode</TableHead>
              <TableHead>Selections &amp; Budget</TableHead>
              <TableHead>Host</TableHead>
              <TableHead>Event Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Review &amp; Manage</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedEvents.map((e: any) => (
              <EventsLedgerRow
                key={e.id}
                event={e}
                dateGroups={dateGroups}
                settings={settings}
                isUpdatingStatus={isUpdatingStatus}
                onInspect={onInspect}
                onEdit={onEdit}
                onCollectPayment={onCollectPayment}
                onStatusDecision={onStatusDecision}
                onToggleActive={onToggleActive}
                onDelete={onDelete}
              />
            ))}
          </TableBody>
        </Table>
      </div>
      <div className="mt-4">
        <TablePagination
          currentPage={safePage}
          totalItems={filteredCount}
          onPageChange={onPageChange}
        />
      </div>
    </>
  );
}
