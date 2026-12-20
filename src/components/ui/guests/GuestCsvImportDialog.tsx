"use client";

import React, { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Upload, Loader2, FileSpreadsheet } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { useBulkImportGuestsMutation } from "@/redux/features/guest/guestApi";
import { formatGuestGroup, parseGuestCsvText } from "./guestUtils";

interface GuestCsvImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  eventId: string;
}

const SAMPLE_CSV = `Name, Phone, Group, PartySize, Table, Meal
Rahim Uddin, 01711223344, Bride Side, 3, T-1, Kacchi Mutton
Nusrat Jahan, 01811223355, Friends, 2, T-4, Chicken Roast
Kamal Hossain, 01911223366, VIP, 4, VIP-1, Standard`;

export default function GuestCsvImportDialog({
  open,
  onOpenChange,
  eventId,
}: GuestCsvImportDialogProps) {
  const [rawText, setRawText] = useState("");
  const [bulkImport, { isLoading }] = useBulkImportGuestsMutation();

  const parsedRows = useMemo(() => parseGuestCsvText(rawText), [rawText]);

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setRawText(String(reader.result || ""));
    };
    reader.readAsText(file);
  };

  const handleImport = async () => {
    if (parsedRows.length === 0) {
      toast.error("No valid guest rows found. Check the CSV format.");
      return;
    }

    try {
      const res = await bulkImport({
        eventId,
        guests: parsedRows.slice(0, 500),
      }).unwrap();
      toast.success(res.message || `Imported ${res.data.createdCount} guests!`);
      setRawText("");
      onOpenChange(false);
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        "Bulk import failed.";
      toast.error(msg);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl rounded-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-extrabold text-[#172554]">
            <FileSpreadsheet className="w-5 h-5 text-[#7C3AED]" />
            <span>Bulk Import Guests (CSV)</span>
          </DialogTitle>
          <DialogDescription>
            Columns: <code>Name, Phone, Group, PartySize, Table, Meal, Email</code>. Duplicate phone or email entries are skipped automatically.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-purple-200 bg-purple-50 hover:bg-purple-100 text-[#7C3AED] text-xs font-bold cursor-pointer transition">
              <Upload className="w-3.5 h-3.5" />
              <span>Upload .CSV File</span>
              <input
                type="file"
                accept=".csv,text/csv,text/plain"
                onChange={handleFilePick}
                className="hidden"
              />
            </label>
            <button
              type="button"
              onClick={() => setRawText(SAMPLE_CSV)}
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-600 cursor-pointer"
            >
              Load Sample Rows
            </button>
          </div>

          <textarea
            rows={5}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder={SAMPLE_CSV}
            className="w-full p-3.5 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] focus:outline-none text-xs font-mono leading-relaxed"
          />

          {parsedRows.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-[#172554]">
                <span>Preview ({parsedRows.length} guest record{parsedRows.length > 1 ? "s" : ""})</span>
                <span className="text-[#7C3AED]">
                  Total Headcount:{" "}
                  {parsedRows.reduce((sum, r) => sum + r.partySize, 0)}
                </span>
              </div>
              <div className="max-h-44 overflow-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-[11px]">
                  <thead className="bg-slate-100 text-slate-600 sticky top-0">
                    <tr>
                      <th className="py-2 px-3">Name</th>
                      <th className="py-2 px-3">Phone</th>
                      <th className="py-2 px-3">Group</th>
                      <th className="py-2 px-3 text-center">Party</th>
                      <th className="py-2 px-3">Table</th>
                      <th className="py-2 px-3">Meal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {parsedRows.slice(0, 20).map((row, idx) => (
                      <tr key={`${row.name}-${idx}`}>
                        <td className="py-1.5 px-3 font-bold text-[#172554]">{row.name}</td>
                        <td className="py-1.5 px-3 text-slate-600 font-mono">{row.phone || "—"}</td>
                        <td className="py-1.5 px-3 text-slate-600">{formatGuestGroup(row.group)}</td>
                        <td className="py-1.5 px-3 text-center font-bold">{row.partySize}</td>
                        <td className="py-1.5 px-3 text-slate-600">{row.tableNumber || "—"}</td>
                        <td className="py-1.5 px-3 text-slate-600">{row.mealPreference || "Standard"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="gap-2">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="min-h-[42px] px-4 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleImport}
            disabled={isLoading || parsedRows.length === 0}
            className="min-h-[42px] px-5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>Import {parsedRows.length || ""} Guest{parsedRows.length === 1 ? "" : "s"}</span>
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
