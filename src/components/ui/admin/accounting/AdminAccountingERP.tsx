"use client";

import React from "react";
import Link from "next/link";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import DeleteConfirmDialog from "@/components/shared/DeleteConfirmDialog";
import { CalendarClock, FileSpreadsheet, Printer, TrendingUp, Users, Wallet } from "lucide-react";
import {
  exportEventPnLCsv,
  exportExpensesCsv,
  exportPayrollCsv,
} from "./accountingUtils";
import { useAccountingErp } from "./useAccountingErp";
import AccountingKpiStrip from "./AccountingKpiStrip";
import EventPnLTab from "./EventPnLTab";
import WorkerPayrollTab from "./WorkerPayrollTab";
import CrewDirectoryTab from "./CrewDirectoryTab";
import FinancialReportsTab from "./FinancialReportsTab";
import EventPnLDrilldownSheet from "./EventPnLDrilldownSheet";
import SettlePayrollDialog from "./SettlePayrollDialog";
import StaffMemberSheet from "./StaffMemberSheet";
import MasterPnLPrintDialog from "./MasterPnLPrintDialog";
import ClientPaymentsTab from "./ClientPaymentsTab";

/**
 * Eventora Executive Accounting, Worker Payroll/Benefits & Per-Event P&L ERP Console.
 */
export default function AdminAccountingERP() {
  const erp = useAccountingErp();
  const dateStamp = new Date().toISOString().slice(0, 10);

  return (
    <div className="max-w-[1280px] mx-auto space-y-6 motion-preset-fade motion-duration-300">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200/80">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-extrabold border border-emerald-200 mb-2">
            <Wallet className="w-3.5 h-3.5" />
            <span>Finance, Crew Payroll &amp; Profit Ledger</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172554] tracking-tight">
            Event Accounting, Worker Payroll &amp; Profit/Loss
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Track exact Net Profit per event, manage worker base wages, bonuses &amp; transport/food allowances, and print A4 financial statements.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/schedule"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white hover:bg-purple-50 border border-slate-200 text-[#172554] text-xs font-bold shadow-2xs transition"
          >
            <CalendarClock className="w-4 h-4 text-[#7C3AED]" />
            <span>Date Schedule</span>
          </Link>

          <button
            type="button"
            onClick={() => erp.setPrintReportOpen(true)}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-extrabold shadow-sm shadow-[#7C3AED]/20 transition cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            <span>Print P&amp;L Statement (PDF)</span>
          </button>
        </div>
      </div>

      <AccountingKpiStrip summary={erp.summary} />

      <Tabs defaultValue="pnl">
        <TabsList className="w-full justify-start overflow-x-auto">
          <TabsTrigger value="pnl">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
            <span>Event Profit &amp; Loss ({erp.eventLedgers.length})</span>
          </TabsTrigger>
          <TabsTrigger value="payroll">
            <Wallet className="w-3.5 h-3.5 text-[#7C3AED]" />
            <span>Worker Payroll &amp; Benefits ({erp.allAssignments.length})</span>
          </TabsTrigger>
          <TabsTrigger value="staff">
            <Users className="w-3.5 h-3.5 text-sky-600" />
            <span>Crew &amp; Staff Directory ({erp.staffList.length})</span>
          </TabsTrigger>
          <TabsTrigger value="reports">
            <FileSpreadsheet className="w-3.5 h-3.5 text-amber-600" />
            <span>Financial Reports &amp; Exports</span>
          </TabsTrigger>
          <TabsTrigger value="payments">
            <Wallet className="w-3.5 h-3.5 text-[#E2136E]" />
            <span>Client Payments (bKash)</span>
          </TabsTrigger>
        </TabsList>

        <EventPnLTab
          events={erp.filteredEvents}
          eventSearch={erp.eventSearch}
          onEventSearchChange={erp.setEventSearch}
          reportLoading={erp.reportLoading}
          onManagePnL={erp.openEventDrilldown}
        />

        <WorkerPayrollTab
          assignments={erp.filteredAssignments}
          payrollFilter={erp.payrollFilter}
          onPayrollFilterChange={erp.setPayrollFilter}
          onOpenSettleDialog={erp.openSettleDialog}
          onQuickMarkPaid={erp.handleQuickMarkPaid}
        />

        <CrewDirectoryTab
          staffList={erp.filteredStaff}
          deptFilter={erp.deptFilter}
          onDeptFilterChange={erp.setDeptFilter}
          onOpenAddStaff={erp.openAddStaffSheet}
          onOpenEditStaff={erp.openEditStaffSheet}
          onRequestDeleteStaff={erp.setDeleteStaffTarget}
        />

        <FinancialReportsTab
          eventLedgers={erp.eventLedgers}
          onOpenPrintReport={() => erp.setPrintReportOpen(true)}
          onExportEventPnLCsv={() => exportEventPnLCsv(erp.eventLedgers, dateStamp)}
          onExportPayrollCsv={() => exportPayrollCsv(erp.allAssignments, dateStamp)}
          onExportExpensesCsv={() => exportExpensesCsv(erp.allExpenses, dateStamp)}
        />

        <ClientPaymentsTab eventLedgers={erp.eventLedgers} />
      </Tabs>

      <EventPnLDrilldownSheet
        activeEvent={erp.activeEvent}
        allEvents={erp.eventLedgers}
        onClose={() => erp.setSelectedEventId(null)}
        staffList={erp.staffList}
        crewForm={erp.crewForm}
        setCrewForm={erp.setCrewForm}
        expenseForm={erp.expenseForm}
        setExpenseForm={erp.setExpenseForm}
        onAssignCrewSubmit={erp.handleAssignCrewSubmit}
        onAddExpenseSubmit={erp.handleAddExpenseSubmit}
        onQuickMarkPaid={erp.handleQuickMarkPaid}
        onDeleteAssignment={erp.handleDeleteAssignment}
        onDeleteExpense={erp.handleDeleteExpense}
        assigningCrew={erp.assigningCrew}
        savingExpense={erp.savingExpense}
      />

      <SettlePayrollDialog
        settleTarget={erp.settleTarget}
        onClose={() => erp.setSettleTarget(null)}
        settleForm={erp.settleForm}
        setSettleForm={erp.setSettleForm}
        onSubmit={erp.handleSettleSubmit}
        settlingPay={erp.settlingPay}
      />

      <StaffMemberSheet
        open={erp.staffSheetOpen}
        onOpenChange={erp.setStaffSheetOpen}
        editingStaff={erp.editingStaff}
        staffForm={erp.staffForm}
        setStaffForm={erp.setStaffForm}
        onSubmit={erp.handleSaveStaff}
        savingStaff={erp.savingStaff}
        updatingStaff={erp.updatingStaff}
      />

      <DeleteConfirmDialog
        open={Boolean(erp.deleteStaffTarget)}
        onOpenChange={(open) => {
          if (!open) erp.setDeleteStaffTarget(null);
        }}
        title="Remove Crew Member?"
        description={`Are you sure you want to remove ${erp.deleteStaffTarget?.name}? Historical assignments for this worker will also be deleted.`}
        onConfirm={erp.confirmDeleteStaff}
      />

      <MasterPnLPrintDialog
        open={erp.printReportOpen}
        onOpenChange={erp.setPrintReportOpen}
        dateStamp={dateStamp}
        summary={erp.summary}
        eventLedgers={erp.eventLedgers}
      />
    </div>
  );
}
