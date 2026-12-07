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
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TabsContent } from "@/components/ui/tabs";
import { ArrowRight, Search } from "lucide-react";

interface EventPnLTabProps {
  events: any[];
  eventSearch: string;
  onEventSearchChange: (value: string) => void;
  reportLoading: boolean;
  onManagePnL: (event: any) => void;
}

export default function EventPnLTab({
  events,
  eventSearch,
  onEventSearchChange,
  reportLoading,
  onManagePnL,
}: EventPnLTabProps) {
  return (
    <TabsContent value="pnl">
      <Card>
        <CardHeader className="border-b border-slate-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle>Per-Event Revenue, Cost &amp; Net Profit Ledger</CardTitle>
              <CardDescription>
                Click &quot;Manage P&amp;L&quot; on any event to see worker positions, benefits, vendor costs &amp; net profit breakdown.
              </CardDescription>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                value={eventSearch}
                onChange={(e) => onEventSearchChange(e.target.value)}
                placeholder="Search event name or ref..."
                className="pl-9 h-9 text-xs"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {reportLoading ? (
            <div className="py-12 text-center text-xs text-slate-400">
              Calculating live P&amp;L ledger...
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Event &amp; Date</TableHead>
                  <TableHead className="text-right">Client Revenue</TableHead>
                  <TableHead className="text-right">Crew + Benefits</TableHead>
                  <TableHead className="text-right">Ops Expense</TableHead>
                  <TableHead className="text-right">Net Profit (Lav)</TableHead>
                  <TableHead className="text-center">Margin</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {events.map((ev: any) => {
                  const f = ev.financials;
                  const isPositive = f.netProfit >= 0;
                  return (
                    <TableRow key={ev.id}>
                      <TableCell>
                        <p className="font-extrabold text-[#172554] text-xs">{ev.title}</p>
                        <p className="text-[11px] text-slate-500">
                          {ev.eventType?.name || "Event"} ·{" "}
                          {ev.eventDate
                            ? new Date(ev.eventDate).toLocaleDateString()
                            : "Date TBD"}{" "}
                          · {ev.staffAssignments?.length || 0} crew
                        </p>
                      </TableCell>
                      <TableCell className="text-right font-bold text-[#172554] text-xs">
                        ৳{f.clientRevenue.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right text-xs">
                        <span className="font-bold text-[#6D28D9]">
                          ৳{f.staffCost.toLocaleString()}
                        </span>
                        {f.staffBenefits > 0 && (
                          <span className="block text-[10px] text-amber-700">
                            incl. ৳{f.staffBenefits.toLocaleString()} bonus/allow.
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-right font-semibold text-slate-700 text-xs">
                        ৳{f.operationalExpense.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <span
                          className={`text-sm font-black ${
                            isPositive ? "text-emerald-700" : "text-rose-700"
                          }`}
                        >
                          {isPositive ? "+" : ""}৳{f.netProfit.toLocaleString()}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant={isPositive ? "success" : "destructive"}>
                          {f.profitMarginPct}%
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <button
                          type="button"
                          onClick={() => onManagePnL(ev)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-purple-50 hover:bg-[#7C3AED] text-[#6D28D9] hover:text-white border border-purple-200 text-xs font-bold transition cursor-pointer"
                        >
                          <span>Manage P&amp;L</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </TabsContent>
  );
}
