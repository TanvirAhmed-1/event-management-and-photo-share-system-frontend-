"use client";

import React, { useEffect, useState } from "react";
import { Loader2, FileText, Link as LinkIcon } from "lucide-react";
import toast from "react-hot-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  IDynamicPage,
  IFooterLinkItem,
  useCreateFooterLinkMutation,
  useUpdateFooterLinkMutation,
} from "@/redux/features/cms/cmsApi";

interface FooterLinkDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sectionId: string;
  sectionTitle: string;
  pages: IDynamicPage[];
  editingLink: IFooterLinkItem | null;
}

export default function FooterLinkDialog({
  open,
  onOpenChange,
  sectionId,
  sectionTitle,
  pages,
  editingLink,
}: FooterLinkDialogProps) {
  const [createLink, { isLoading: isCreating }] = useCreateFooterLinkMutation();
  const [updateLink, { isLoading: isUpdating }] = useUpdateFooterLinkMutation();

  const [mode, setMode] = useState<"PAGE" | "CUSTOM">("PAGE");
  const [label, setLabel] = useState("");
  const [pageId, setPageId] = useState("");
  const [customUrl, setCustomUrl] = useState("");
  const [sortOrder, setSortOrder] = useState("1");

  useEffect(() => {
    if (editingLink) {
      setLabel(editingLink.label);
      if (editingLink.pageId) {
        setMode("PAGE");
        setPageId(editingLink.pageId);
        setCustomUrl("");
      } else {
        setMode("CUSTOM");
        setPageId("");
        setCustomUrl(editingLink.customUrl || "/");
      }
      setSortOrder(String(editingLink.sortOrder ?? 1));
    } else {
      setMode(pages.length > 0 ? "PAGE" : "CUSTOM");
      setLabel("");
      setPageId(pages[0]?.id || "");
      setCustomUrl("/");
      setSortOrder("1");
    }
  }, [editingLink, open, pages]);

  const handleSelectPage = (selectedId: string) => {
    setPageId(selectedId);
    const found = pages.find((p) => p.id === selectedId);
    if (found && !label.trim()) {
      setLabel(found.title);
    }
  };

  const isSaving = isCreating || isUpdating;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim()) {
      toast.error("Link label is required.");
      return;
    }
    if (mode === "PAGE" && !pageId) {
      toast.error("Please select a Dynamic Page to tag.");
      return;
    }
    if (mode === "CUSTOM" && !customUrl.trim()) {
      toast.error("Please enter a valid URL or route.");
      return;
    }

    const payload = {
      sectionId,
      label: label.trim(),
      pageId: mode === "PAGE" ? pageId : null,
      customUrl: mode === "CUSTOM" ? customUrl.trim() : null,
      sortOrder: Math.max(0, Number(sortOrder) || 0),
    };

    try {
      if (editingLink) {
        await updateLink({ id: editingLink.id, ...payload }).unwrap();
        toast.success("Footer link updated!");
      } else {
        await createLink(payload).unwrap();
        toast.success(`Tagged under "${sectionTitle}"!`);
      }
      onOpenChange(false);
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to save footer link.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-3xl">
        <DialogHeader>
          <DialogTitle className="text-lg font-extrabold text-[#172554]">
            {editingLink ? "Edit Footer Link" : `Tag Page Under "${sectionTitle}"`}
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Attach a dynamic CMS page or a custom route directly to this footer column.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100">
            <button
              type="button"
              onClick={() => setMode("PAGE")}
              className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                mode === "PAGE" ? "bg-white text-[#7C3AED] shadow-xs" : "text-slate-600"
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Dynamic Page</span>
            </button>
            <button
              type="button"
              onClick={() => setMode("CUSTOM")}
              className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                mode === "CUSTOM" ? "bg-white text-[#7C3AED] shadow-xs" : "text-slate-600"
              }`}
            >
              <LinkIcon className="w-3.5 h-3.5" />
              <span>Custom Route</span>
            </button>
          </div>

          {mode === "PAGE" ? (
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-700">Select Dynamic Page *</Label>
              <Select value={pageId} onValueChange={handleSelectPage}>
                <SelectTrigger className="h-10 text-xs">
                  <SelectValue placeholder="Choose a dynamic page" />
                </SelectTrigger>
                <SelectContent>
                  {pages.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.title} (/pages/{p.slug})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : (
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-700">Route / URL *</Label>
              <Input
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                placeholder="/services or https://..."
                className="h-10 text-xs font-mono"
                required
              />
            </div>
          )}

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2 space-y-1.5">
              <Label className="text-xs font-bold text-slate-700">Display Label *</Label>
              <Input
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="e.g. Terms & Conditions"
                className="h-10 text-xs"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-700">Order</Label>
              <Input
                type="number"
                min={0}
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="h-10 text-xs"
              />
            </div>
          </div>

          <DialogFooter className="gap-2 pt-2">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold shadow-sm transition cursor-pointer disabled:opacity-60"
            >
              {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{editingLink ? "Save Link" : "Tag to Footer"}</span>
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
