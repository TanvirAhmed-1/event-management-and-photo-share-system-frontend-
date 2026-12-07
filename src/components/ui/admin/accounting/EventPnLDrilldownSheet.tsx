"use client";

import React from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { CrewFormState, ExpenseFormState } from "./accountingUtils";
import DrilldownCrewSection from "./DrilldownCrewSection";
import DrilldownExpensesSection from "./DrilldownExpensesSection";

interface EventPnLDrilldownSheetProps {
  activeEvent: any | null;
  allEvents?: any[];
  onClose: () => void;
  staffList: any[];
  crewForm: CrewFormState;
  setCrewForm: React.Dispatch<React.SetStateAction<CrewFormState>>;
  expenseForm: ExpenseFormState;
  setExpenseForm: React.Dispatch<React.SetStateAction<ExpenseFormState>>;
  onAssignCrewSubmit: (e: React.FormEvent) => void;
  onAddExpenseSubmit: (e: React.FormEvent) => void;
  onQuickMarkPaid: (assignment: any) => void;
  onDeleteAssignment: (assignmentId: string) => void;
  onDeleteExpense: (expenseId: string) => void;
  assigningCrew: boolean;
  savingExpense: boolean;
}

export default function EventPnLDrilldownSheet({
  activeEvent,
  allEvents = [],
  onClose,
  staffList,
  crewForm,
  setCrewForm,
  expenseForm,
  setExpenseForm,
  onAssignCrewSubmit,
  onAddExpenseSubmit,
  onQuickMarkPaid,
  onDeleteAssignment,
  onDeleteExpense,
  assigningCrew,
  savingExpense,
}: EventPnLDrilldownSheetProps) {
  const miniKpis = activeEvent
    ? [
        {
          label: "Revenue",
          value: `৳${activeEvent.financials.clientRevenue.toLocaleString()}`,
          boxClass: "bg-slate-50 border-slate-200",
          labelClass: "text-slate-400",
          valueClass: "text-[#172554]",
        },
        {
          label: "Crew + Benefits",
          value: `৳${activeEvent.financials.staffCost.toLocaleString()}`,
          boxClass: "bg-purple-50 border-purple-200",
          labelClass: "text-[#7C3AED]",
          valueClass: "text-[#6D28D9]",
        },
        {
          label: "Ops Expenses",
          value: `৳${activeEvent.financials.operationalExpense.toLocaleString()}`,
          boxClass: "bg-amber-50 border-amber-200",
          labelClass: "text-amber-700",
          valueClass: "text-amber-800",
        },
        {
          label: `Net Profit (${activeEvent.financials.profitMarginPct}%)`,
          value: `৳${activeEvent.financials.netProfit.toLocaleString()}`,
          boxClass: "bg-emerald-50 border-emerald-200",
          labelClass: "text-emerald-700",
          valueClass: "text-emerald-700",
        },
      ]
    : [];

  return (
    <Sheet open={Boolean(activeEvent)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" className="p-0 max-w-2xl">
        <SheetHeader className="bg-gradient-to-r from-[#172554] to-[#4C1D95] text-white">
          <SheetTitle className="text-white">{activeEvent?.title}</SheetTitle>
          <SheetDescription className="text-purple-200">
            Live Profit/Loss Ledger, Worker Positions/Benefits &amp; Vendor Expenses
          </SheetDescription>
        </SheetHeader>

        {activeEvent && (
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              {miniKpis.map((item) => (
                <div key={item.label} className={`p-3 rounded-2xl border ${item.boxClass}`}>
                  <span className={`text-[10px] font-bold uppercase block ${item.labelClass}`}>
                    {item.label}
                  </span>
                  <span className={`text-sm font-black ${item.valueClass}`}>
                    {item.value}
                  </span>
                </div>
              ))}
            </div>

            <DrilldownCrewSection
              activeEvent={activeEvent}
              allEvents={allEvents}
              assignments={activeEvent.staffAssignments || []}
              staffList={staffList}
              crewForm={crewForm}
              setCrewForm={setCrewForm}
              onAssignCrewSubmit={onAssignCrewSubmit}
              onQuickMarkPaid={onQuickMarkPaid}
              onDeleteAssignment={onDeleteAssignment}
              assigningCrew={assigningCrew}
            />

            <DrilldownExpensesSection
              expenses={activeEvent.expenses || []}
              expenseForm={expenseForm}
              setExpenseForm={setExpenseForm}
              onAddExpenseSubmit={onAddExpenseSubmit}
              onDeleteExpense={onDeleteExpense}
              savingExpense={savingExpense}
            />
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
