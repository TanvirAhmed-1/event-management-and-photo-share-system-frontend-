"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CalendarClock, Layers, Wallet } from "lucide-react";
import { useDateSchedule } from "./useDateSchedule";
import ScheduleSummaryCards from "./ScheduleSummaryCards";
import ScheduleCalendarCard from "./ScheduleCalendarCard";
import SelectedDatePanel from "./SelectedDatePanel";
import UpcomingCrewTable from "./UpcomingCrewTable";
import DateBlockDialog from "./DateBlockDialog";
import AssignWorkerSheet from "./AssignWorkerSheet";

/**
 * Premium Admin Date Management, Event Capacity Control & Crew Assignment Scheduler
 * powered by shadcn/ui Calendar, Card, Table, Dialog & Sheet.
 */
export default function AdminDateSchedule() {
  const s = useDateSchedule();

  return (
    <div className="max-w-[1280px] mx-auto space-y-6 motion-preset-fade motion-duration-300">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200/80">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 text-[#7C3AED] text-[11px] font-extrabold border border-purple-200 mb-2">
            <CalendarClock className="w-3.5 h-3.5" />
            <span>Operations Command &amp; Crew Roster</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172554] tracking-tight">
            Admin Date Management &amp; Crew Schedule
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Control event date blocks &amp; capacity limits, spot worker double-bookings, and assign which crew member works which position on every event.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/services?tab=stock"
            className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-xl bg-white hover:bg-purple-50 border border-slate-200 text-[#172554] text-xs font-bold shadow-2xs transition whitespace-nowrap"
          >
            <Layers className="w-4 h-4 text-[#7C3AED]" />
            <span>Service Stock</span>
          </Link>

          <Link
            href="/admin/accounting"
            className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-extrabold shadow-sm shadow-[#7C3AED]/20 transition whitespace-nowrap"
          >
            <Wallet className="w-4 h-4" />
            <span>Open Accounting &amp; P&amp;L</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      <ScheduleSummaryCards
        eventsCount={s.events.length}
        dateBlocksCount={s.dateBlocks.length}
        totalShifts={s.totalShifts}
        workerConflicts={s.workerConflicts}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <ScheduleCalendarCard
          selectedDate={s.selectedDate}
          onSelectDate={s.setSelectedDate}
          bookedDates={s.bookedDates}
          blockedDates={s.blockedDates}
          fullDates={s.fullDates}
        />

        <SelectedDatePanel
          selectedDate={s.selectedDate}
          selectedDateKey={s.selectedDateKey}
          selectedDateBlock={s.selectedDateBlock}
          selectedDateEvents={s.selectedDateEvents}
          effectiveCapacity={s.effectiveCapacity}
          isLoading={s.isLoading}
          onClearDateBlock={s.handleClearDateBlock}
          onOpenDateStatusDialog={s.openDateStatusDialog}
          onOpenAssignSheet={s.openAssignSheet}
          onRemoveAssignment={s.handleRemoveAssignment}
        />
      </div>

      <UpcomingCrewTable
        events={s.filteredUpcomingEvents}
        searchQuery={s.searchQuery}
        onSearchQueryChange={s.setSearchQuery}
        onOpenAssignSheet={s.openAssignSheet}
      />

      <DateBlockDialog
        open={s.blockDialogOpen}
        onOpenChange={s.setBlockDialogOpen}
        selectedDateKey={s.selectedDateKey}
        maxPerDayDefault={s.maxPerDayDefault}
        blockForm={s.blockForm}
        setBlockForm={s.setBlockForm}
        onSubmit={s.handleSaveDateBlock}
        savingBlock={s.savingBlock}
      />

      <AssignWorkerSheet
        assignSheetEvent={s.assignSheetEvent}
        allEvents={s.events}
        onClose={() => s.setAssignSheetEvent(null)}
        staffList={s.staffList}
        onSaveCrewTags={s.handleSaveCrewTags}
        assigningWorker={s.assigningWorker}
      />
    </div>
  );
}
