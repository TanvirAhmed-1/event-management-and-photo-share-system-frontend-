"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Receipt, Trash2 } from "lucide-react";
import { EXPENSE_CATEGORIES, type ExpenseFormState } from "./accountingUtils";

interface DrilldownExpensesSectionProps {
  expenses: any[];
  expenseForm: ExpenseFormState;
  setExpenseForm: React.Dispatch<React.SetStateAction<ExpenseFormState>>;
  onAddExpenseSubmit: (e: React.FormEvent) => void;
  onDeleteExpense: (expenseId: string) => void;
  savingExpense: boolean;
}

export default function DrilldownExpensesSection({
  expenses,
  expenseForm,
  setExpenseForm,
  onAddExpenseSubmit,
  onDeleteExpense,
  savingExpense,
}: DrilldownExpensesSectionProps) {
  return (
    <div className="space-y-3">
      <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#172554] flex items-center gap-1.5">
        <Receipt className="w-4 h-4 text-amber-600" />
        <span>Operational &amp; Vendor Expenses</span>
      </h4>

      <div className="space-y-2">
        {expenses.map((ex: any) => (
          <div
            key={ex.id}
            className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs"
          >
            <div>
              <p className="font-bold text-[#172554]">{ex.title}</p>
              <p className="text-[10px] text-slate-500">
                {ex.category}
                {ex.vendorName ? ` · ${ex.vendorName}` : ""}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-amber-800">
                ৳{Number(ex.amount).toLocaleString()}
              </span>
              <button
                type="button"
                onClick={() => onDeleteExpense(ex.id)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <form
        onSubmit={onAddExpenseSubmit}
        className="p-3.5 rounded-2xl border border-amber-200 bg-amber-50/40 space-y-2.5 text-xs"
      >
        <p className="font-extrabold text-[#172554]">+ Record Event Expense</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <Select
            value={expenseForm.category}
            onValueChange={(val) => setExpenseForm((p) => ({ ...p, category: val }))}
          >
            <SelectTrigger className="bg-white h-9 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {EXPENSE_CATEGORIES.map((c) => (
                <SelectItem key={c.value} value={c.value}>
                  {c.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Input
            type="number"
            min={0}
            className="bg-white h-9 text-xs"
            value={expenseForm.amount}
            onChange={(e) => setExpenseForm((p) => ({ ...p, amount: e.target.value }))}
            placeholder="Amount (BDT)"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <Input
            className="bg-white h-9 text-xs"
            value={expenseForm.title}
            onChange={(e) => setExpenseForm((p) => ({ ...p, title: e.target.value }))}
            placeholder="Expense description"
          />
          <Input
            className="bg-white h-9 text-xs"
            value={expenseForm.vendorName}
            onChange={(e) => setExpenseForm((p) => ({ ...p, vendorName: e.target.value }))}
            placeholder="Vendor / Market name"
          />
        </div>
        <button
          type="submit"
          disabled={savingExpense}
          className="w-full py-2 rounded-xl bg-[#172554] hover:bg-[#1e3a8a] text-white font-bold text-xs cursor-pointer disabled:opacity-50"
        >
          {savingExpense ? "Saving..." : "Record Expense & Update Profit"}
        </button>
      </form>
    </div>
  );
}
