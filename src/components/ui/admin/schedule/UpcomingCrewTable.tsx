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
import { Briefcase, Plus, Search } from "lucide-react";

interface UpcomingCrewTableProps {
  events: any[];
  searchQuery: string;
  onSearchQueryChange: (val: string) => void;
  onOpenAssignSheet: (event: any) => void;
}

export default function UpcomingCrewTable({
  events,
  searchQuery,
  onSearchQueryChange,
  onOpenAssignSheet,
}: UpcomingCrewTableProps) {
  return (
    <Card>
      <CardHeader className="border-b border-slate-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <CardTitle>All Scheduled Events &amp; Tagged Crew</CardTitle>
            <CardDescription>
              Tag workers to each event. Workers booked on one event cannot be tagged to another event on the same date.
            </CardDescription>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={searchQuery}
              onChange={(e) => onSearchQueryChange(e.target.value)}
              placeholder="Search event, venue, worker, position..."
              className="pl-9 h-9 text-xs"
            />
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Event &amp; Category</TableHead>
              <TableHead>Date &amp; Venue</TableHead>
              <TableHead>Tagged Crew &amp; Roles</TableHead>
              <TableHead className="text-right">Tag Workers</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {events.map((ev: any) => (
              <TableRow key={ev.id}>
                <TableCell>
                  <p className="font-extrabold text-[#172554] text-xs">{ev.title}</p>
                  <div className="flex items-center gap-1.5 mt-1">
                    <Badge variant="violet">{ev.eventType?.name || "Event"}</Badge>
                    <Badge
                      variant={
                        ev.status === "CONFIRMED" || ev.status === "COMPLETED"
                          ? "success"
                          : "warning"
                      }
                    >
                      {ev.status}
                    </Badge>
                  </div>
                </TableCell>

                <TableCell className="text-xs text-slate-600">
                  <p className="font-bold text-[#172554]">
                    {ev.eventDate
                      ? new Date(ev.eventDate).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })
                      : "Date TBD"}
                  </p>
                  <p className="text-[11px] text-slate-500 max-w-[220px] truncate">
                    {ev.venue || "Dhaka Venue"}
                  </p>
                </TableCell>

                <TableCell>
                  {!ev.staffAssignments || ev.staffAssignments.length === 0 ? (
                    <span className="text-xs text-slate-400 italic">No workers tagged</span>
                  ) : (
                    <div className="flex flex-wrap gap-1.5 max-w-md">
                      {ev.staffAssignments.map((a: any) => (
                        <span
                          key={a.id}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-purple-50 border border-purple-200/70 text-[10px] font-bold text-[#172554]"
                        >
                          <Briefcase className="w-2.5 h-2.5 text-[#7C3AED]" />
                          <span>{a.staffMember?.name}:</span>
                          <span className="text-[#6D28D9]">{a.position}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </TableCell>

                <TableCell className="text-right">
                  <button
                    type="button"
                    onClick={() => onOpenAssignSheet(ev)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-purple-50 hover:bg-[#7C3AED] text-[#6D28D9] hover:text-white border border-purple-200 text-xs font-bold transition cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tag Crew</span>
                  </button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
