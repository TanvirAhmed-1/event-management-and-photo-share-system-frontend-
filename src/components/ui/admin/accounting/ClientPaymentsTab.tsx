"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { TabsContent } from "@/components/ui/tabs";
import {
  useGetAllPaymentsAdminQuery,
  useRefundPaymentAdminMutation,
} from "@/redux/features/payment/paymentApi";
import RecordManualPaymentDialog from "./RecordManualPaymentDialog";
import {
  Wallet,
  Plus,
  Search,
  ArrowUpRight,
  RotateCcw,
  Loader2,
  Receipt,
} from "lucide-react";
import toast from "react-hot-toast";

interface ClientPaymentsTabProps {
  eventLedgers: any[];
}

export default function ClientPaymentsTab({ eventLedgers }: ClientPaymentsTabProps) {
  const { data, isLoading } = useGetAllPaymentsAdminQuery();
  const [refundPayment, { isLoading: isRefunding }] = useRefundPaymentAdminMutation();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [manualOpen, setManualOpen] = useState(false);

  const kpis = data?.data?.kpis || {
    totalCollected: 0,
    bkashCollected: 0,
    manualCollected: 0,
    pendingCount: 0,
    refundedAmount: 0,
  };
  const payments: any[] = useMemo(() => data?.data?.payments || [], [data]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return payments.filter((p) => {
      const matchStatus = statusFilter === "ALL" || p.status === statusFilter;
      if (!matchStatus) return false;
      if (!q) return true;
      return (
        String(p.invoiceNo || "").toLowerCase().includes(q) ||
        String(p.paymentNo || "").toLowerCase().includes(q) ||
        String(p.gatewayTxnId || "").toLowerCase().includes(q) ||
        String(p.customer?.name || "").toLowerCase().includes(q) ||
        String(p.event?.title || "").toLowerCase().includes(q)
      );
    });
  }, [payments, search, statusFilter]);

  const handleRefund = async (payment: any) => {
    const reason = window.prompt(
      `Enter refund reason for ${payment.invoiceNo || payment.paymentNo} (৳${Number(payment.amount).toLocaleString()}):`,
      "Client cancellation / adjustment"
    );
    if (!reason || reason.trim().length < 3) return;

    try {
      await refundPayment({ paymentId: payment.id, reason: reason.trim() }).unwrap();
      toast.success("Payment refunded & event paid balance updated!");
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to process refund.");
    }
  };

  return (
    <TabsContent value="payments" className="space-y-5 mt-4">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 tabular-nums">
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Total Collected</p>
          <p className="text-xl font-black text-emerald-700 mt-1">
            ৳{Number(kpis.totalCollected || 0).toLocaleString()}
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-pink-200/80">
          <p className="text-[11px] font-bold text-[#E2136E] uppercase">bKash Verified</p>
          <p className="text-xl font-black text-[#172554] mt-1">
            ৳{Number(kpis.bkashCollected || 0).toLocaleString()}
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Cash / Bank Manual</p>
          <p className="text-xl font-black text-[#172554] mt-1">
            ৳{Number(kpis.manualCollected || 0).toLocaleString()}
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Pending / Refunded</p>
          <p className="text-xl font-black text-amber-700 mt-1">
            {kpis.pendingCount || 0} pending • ৳{Number(kpis.refundedAmount || 0).toLocaleString()}
          </p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200/85 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search invoice, TrxID, client, or event..."
            className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:bg-white focus:outline-none focus:border-[#7C3AED]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {["ALL", "SUCCESSFUL", "PENDING", "REFUNDED"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold transition cursor-pointer ${
                statusFilter === st
                  ? "bg-[#172554] text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
              }`}
            >
              {st}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setManualOpen(true)}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-xl bg-[#E2136E] hover:bg-[#c80e60] text-white text-xs font-extrabold transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Record Cash / Manual Pay</span>
          </button>
        </div>
      </div>

      {/* Payments Table */}
      <div className="bg-white rounded-2xl border border-slate-200/85 overflow-x-auto shadow-xs">
        {isLoading ? (
          <div className="p-10 flex items-center justify-center gap-2 text-xs font-bold text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin text-[#7C3AED]" />
            <span>Loading client payment transactions...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <Wallet className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-[#172554]">No payment records found</p>
            <p className="text-xs text-slate-500">
              bKash Sandbox checkouts and admin-recorded installments appear here automatically.
            </p>
          </div>
        ) : (
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Invoice / TrxID</th>
                <th className="py-3 px-4">Event &amp; Client</th>
                <th className="py-3 px-4">Stage &amp; Method</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4">
                    <p className="font-mono font-extrabold text-[#172554]">{p.invoiceNo}</p>
                    <p className="text-[11px] font-mono text-slate-500">
                      Trx: {p.gatewayTxnId || "PENDING"}
                    </p>
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-bold text-[#172554] truncate max-w-[220px]">
                      {p.event?.title || "Standalone Payment"}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {p.customer?.name} {p.payerAccount ? `• ${p.payerAccount}` : ""}
                    </p>
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded-full bg-purple-50 text-[#7C3AED] font-bold text-[10px]">
                      {p.milestone}
                    </span>
                    <p className="text-[11px] font-semibold text-slate-600 mt-1">{p.method}</p>
                  </td>
                  <td className="py-3 px-4 text-right font-black text-[#172554]">
                    ৳{Number(p.amount).toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                        p.status === "SUCCESSFUL"
                          ? "bg-emerald-50 text-emerald-700"
                          : p.status === "PENDING"
                          ? "bg-amber-50 text-amber-700"
                          : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        href={`/payment/success?paymentId=${p.id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-[#7C3AED] text-[#172554] font-bold"
                      >
                        <Receipt className="w-3 h-3 text-[#7C3AED]" />
                        <span>Invoice</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </Link>
                      {p.status === "SUCCESSFUL" && (
                        <button
                          type="button"
                          disabled={isRefunding}
                          onClick={() => handleRefund(p)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 font-bold cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Refund</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <RecordManualPaymentDialog
        open={manualOpen}
        onOpenChange={setManualOpen}
        events={eventLedgers}
      />
    </TabsContent>
  );
}
