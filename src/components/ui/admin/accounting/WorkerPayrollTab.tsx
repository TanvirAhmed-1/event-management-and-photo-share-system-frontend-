"use client";

import React from "react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TabsContent } from "@/components/ui/tabs";

export type PayrollFilterStatus = "ALL" | "UNPAID" | "PARTIAL" | "PAID";

interface WorkerPayrollTabProps {
  assignments: any[];
  payrollFilter: PayrollFilterStatus;
  onPayrollFilterChange: (status: PayrollFilterStatus) => void;
  onOpenSettleDialog: (assignment: any) => void;
  onQuickMarkPaid: (assignment: any) => void;
}

export default function WorkerPayrollTab({
  assignments,
  payrollFilter,
  onPayrollFilterChange,
  onOpenSettleDialog,
  onQuickMarkPaid,
}: WorkerPayrollTabProps) {
  return (
    <TabsContent value="payroll">
      <Card>
        <CardHeader className="border-b border-slate-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle>Worker Wages, Bonuses, Allowances &amp; Payout Status</CardTitle>
              <CardDescription>
                Track every worker&apos;s event position, base pay, benefits (bonus + transport/food allowance), and settle dues.
              </CardDescription>
            </div>
            <div className="flex items-center gap-1.5">
              {(["ALL", "UNPAID", "PARTIAL", "PAID"] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => onPayrollFilterChange(status)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold transition cursor-pointer ${
                    payrollFilter === status
                      ? "bg-[#7C3AED] text-white shadow-xs"
                      : "bg-slate-100 text-slate-600 hover:bg-purple-50"
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Worker &amp; Position</TableHead>
                <TableHead>Event</TableHead>
                <TableHead className="text-right">Base Wage</TableHead>
                <TableHead className="text-right">Bonus + Allowance</TableHead>
                <TableHead className="text-right">Total Payable</TableHead>
                <TableHead className="text-right">Due</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="text-right">Payout</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {assignments.map((a: any) => (
                <TableRow key={a.id}>
                  <TableCell>
                    <p className="font-extrabold text-[#172554] text-xs">
                      {a.staffMember?.name}
                    </p>
                    <p className="text-[11px] font-semibold text-[#7C3AED]">
                      {a.position}
                    </p>
                  </TableCell>
                  <TableCell className="text-xs">
                    <p className="font-bold text-slate-700 max-w-[200px] truncate">
                      {a.event?.title}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {a.event?.eventDate
                        ? new Date(a.event.eventDate).toLocaleDateString()
                        : "TBD"}
                    </p>
                  </TableCell>
                  <TableCell className="text-right text-xs font-semibold">
                    ৳{Number(a.baseWage).toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right text-xs font-semibold text-amber-700">
                    +৳{(Number(a.bonusAmount) + Number(a.allowanceAmount)).toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right text-xs font-extrabold text-[#172554]">
                    ৳{Number(a.totalPayable).toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right text-xs font-extrabold text-rose-600">
                    ৳{Number(a.dueAmount).toLocaleString()}
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge
                      variant={
                        a.paymentStatus === "PAID"
                          ? "success"
                          : a.paymentStatus === "PARTIAL"
                          ? "warning"
                          : "destructive"
                      }
                    >
                      {a.paymentStatus}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenSettleDialog(a)}
                        className="px-2.5 py-1.5 rounded-lg bg-purple-50 hover:bg-[#7C3AED] text-[#6D28D9] hover:text-white border border-purple-200 text-[11px] font-bold transition cursor-pointer"
                      >
                        Edit / Pay
                      </button>
                      {a.paymentStatus !== "PAID" && (
                        <button
                          type="button"
                          onClick={() => onQuickMarkPaid(a)}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold transition cursor-pointer"
                        >
                          Mark Paid
                        </button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </TabsContent>
  );
}
