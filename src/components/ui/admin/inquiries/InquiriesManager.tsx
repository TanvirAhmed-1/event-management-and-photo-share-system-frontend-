"use client";

import React, { useMemo, useState } from "react";
import {
  Phone,
  Mail,
  Calendar,
  Users,
  Trash2,
  Download,
  MessageSquare,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  IInquiry,
  useDeleteInquiryAdminMutation,
  useGetAdminInquiriesQuery,
  useUpdateInquiryAdminMutation,
} from "@/redux/features/inquiry/inquiryApi";
import { exportRowsToCsv } from "@/lib/csvExport";

const STATUS_BADGES: Record<IInquiry["status"], string> = {
  NEW: "bg-pink-50 text-pink-700 border-pink-200",
  CONTACTED: "bg-amber-50 text-amber-700 border-amber-200",
  CONVERTED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  CLOSED: "bg-slate-100 text-slate-600 border-slate-200",
};

export default function InquiriesManager() {
  const { data, isLoading } = useGetAdminInquiriesQuery();
  const [updateInquiry] = useUpdateInquiryAdminMutation();
  const [deleteInquiry] = useDeleteInquiryAdminMutation();

  const inquiries: IInquiry[] = data?.data || [];
  const [filter, setFilter] = useState<"ALL" | IInquiry["status"]>("ALL");

  const filtered = useMemo(
    () => (filter === "ALL" ? inquiries : inquiries.filter((i) => i.status === filter)),
    [inquiries, filter]
  );

  const handleStatusChange = async (id: string, status: IInquiry["status"]) => {
    try {
      await updateInquiry({ id, status }).unwrap();
      toast.success(`Inquiry moved to ${status}`);
    } catch {
      toast.error("Failed to update inquiry status.");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteInquiry(id).unwrap();
      toast.success("Inquiry deleted.");
    } catch {
      toast.error("Failed to delete inquiry.");
    }
  };

  const handleExportCsv = () => {
    exportRowsToCsv(
      "eventora-quote-inquiries.csv",
      ["Name", "Phone", "Email", "Event Type", "Date", "Guests", "Budget", "Status", "Message"],
      filtered.map((inq) => [
        inq.name,
        inq.phone,
        inq.email || "",
        inq.eventType || "",
        inq.eventDate ? new Date(inq.eventDate).toLocaleDateString() : "",
        inq.guestCount || "",
        inq.budget || "",
        inq.status,
        inq.message,
      ])
    );
    toast.success("Inquiries exported to CSV!");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#172554] tracking-tight">
            Quote Requests &amp; Planner Inquiries
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Follow up with offline clients, convert custom quotes into bookings, and export leads.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-bold text-[#172554] transition cursor-pointer self-start"
        >
          <Download className="w-4 h-4 text-[#7C3AED]" />
          <span>Export CSV</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {(["ALL", "NEW", "CONTACTED", "CONVERTED", "CLOSED"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              filter === tab
                ? "bg-[#172554] text-white"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="p-10 text-center text-xs text-slate-400 bg-white rounded-2xl border border-slate-200/80">
          Loading quote inquiries...
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200/80 space-y-2">
          <MessageSquare className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-[#172554]">No inquiries in this stage</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((inq) => (
            <div
              key={inq.id}
              className="bg-white rounded-2xl border border-slate-200/85 p-5 shadow-xs flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-extrabold text-[#172554]">{inq.name}</h3>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 mt-0.5">
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                        <Phone className="w-3 h-3 text-[#7C3AED]" />
                        {inq.phone}
                      </span>
                      {inq.email && (
                        <span className="inline-flex items-center gap-1">
                          <Mail className="w-3 h-3" />
                          {inq.email}
                        </span>
                      )}
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${STATUS_BADGES[inq.status]}`}
                  >
                    {inq.status}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-600">
                  {inq.eventType && (
                    <span className="px-2 py-0.5 rounded-md bg-purple-50 text-[#7C3AED] font-semibold">
                      {inq.eventType}
                    </span>
                  )}
                  {inq.eventDate && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100">
                      <Calendar className="w-3 h-3" />
                      {new Date(inq.eventDate).toLocaleDateString()}
                    </span>
                  )}
                  {inq.guestCount && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100">
                      <Users className="w-3 h-3" />
                      {inq.guestCount} guests
                    </span>
                  )}
                  {inq.budget && (
                    <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 font-bold">
                      Budget: ৳{inq.budget}
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {inq.message}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1">
                  {(["NEW", "CONTACTED", "CONVERTED", "CLOSED"] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => handleStatusChange(inq.id, st)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition cursor-pointer ${
                        inq.status === st
                          ? "bg-[#7C3AED] text-white"
                          : "bg-slate-100 hover:bg-slate-200 text-slate-600"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => handleDelete(inq.id)}
                  className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                  aria-label="Delete inquiry"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
