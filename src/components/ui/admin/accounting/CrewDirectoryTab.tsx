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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TabsContent } from "@/components/ui/tabs";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { DEPARTMENTS } from "./accountingUtils";

interface CrewDirectoryTabProps {
  staffList: any[];
  deptFilter: string;
  onDeptFilterChange: (dept: string) => void;
  onOpenAddStaff: () => void;
  onOpenEditStaff: (member: any) => void;
  onRequestDeleteStaff: (member: any) => void;
}

export default function CrewDirectoryTab({
  staffList,
  deptFilter,
  onDeptFilterChange,
  onOpenAddStaff,
  onOpenEditStaff,
  onRequestDeleteStaff,
}: CrewDirectoryTabProps) {
  return (
    <TabsContent value="staff">
      <Card>
        <CardHeader className="border-b border-slate-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle>Crew &amp; Vendor Staff Directory</CardTitle>
              <CardDescription>
                Manage photographers, chefs, decor supervisors, sound engineers &amp; VIP hospitality captains.
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Select value={deptFilter} onValueChange={onDeptFilterChange}>
                <SelectTrigger className="w-40 h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Departments</SelectItem>
                  {DEPARTMENTS.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <button
                type="button"
                onClick={onOpenAddStaff}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-extrabold shadow-xs transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Worker</span>
              </button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Crew Member</TableHead>
                <TableHead>Department &amp; Role</TableHead>
                <TableHead>Payout Account</TableHead>
                <TableHead className="text-right">Default Rate</TableHead>
                <TableHead className="text-right">Total Earned</TableHead>
                <TableHead className="text-right">Due Balance</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {staffList.map((s: any) => (
                <TableRow key={s.id}>
                  <TableCell>
                    <p className="font-extrabold text-[#172554] text-xs">{s.name}</p>
                    <p className="text-[11px] text-slate-500">{s.phone}</p>
                  </TableCell>
                  <TableCell>
                    <Badge variant="violet">{s.department}</Badge>
                    <p className="text-[11px] font-semibold text-slate-600 mt-1">
                      {s.roleTitle} · {s.employmentType}
                    </p>
                  </TableCell>
                  <TableCell className="text-xs text-slate-600">
                    {s.payoutAccount || "Cash / On-Site"}
                  </TableCell>
                  <TableCell className="text-right text-xs font-bold text-[#172554]">
                    ৳{Number(s.defaultDailyRate || 0).toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right text-xs font-extrabold text-emerald-700">
                    ৳{Number(s.stats?.totalEarned || 0).toLocaleString()}
                    <span className="block text-[10px] text-slate-400 font-normal">
                      {s.stats?.assignmentsCount || 0} shifts
                    </span>
                  </TableCell>
                  <TableCell className="text-right text-xs font-extrabold text-rose-600">
                    ৳{Number(s.stats?.totalDue || 0).toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenEditStaff(s)}
                        className="p-1.5 rounded-lg bg-slate-100 hover:bg-purple-50 text-slate-600 hover:text-[#7C3AED] transition cursor-pointer"
                        title="Edit crew member"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRequestDeleteStaff(s)}
                        className="p-1.5 rounded-lg bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 transition cursor-pointer"
                        title="Delete crew member"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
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
