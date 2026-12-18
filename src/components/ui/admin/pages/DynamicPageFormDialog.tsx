"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Eye, EyeOff, Globe } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import {
  IDynamicPage,
  useCreateDynamicPageMutation,
  useUpdateDynamicPageMutation,
} from "@/redux/features/cms/cmsApi";

interface DynamicPageFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingPage: IDynamicPage | null;
}

function toSlug(val: string): string {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export default function DynamicPageFormDialog({
  open,
  onOpenChange,
  editingPage,
}: DynamicPageFormDialogProps) {
  const [createPage, { isLoading: isCreating }] = useCreateDynamicPageMutation();
  const [updatePage, { isLoading: isUpdating }] = useUpdateDynamicPageMutation();

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [eyebrow, setEyebrow] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [content, setContent] = useState("");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [isPublished, setIsPublished] = useState(true);

  useEffect(() => {
    if (editingPage) {
      setTitle(editingPage.title || "");
      setSlug(editingPage.slug || "");
      setSlugEdited(true);
      setEyebrow(editingPage.eyebrow || "");
      setSubtitle(editingPage.subtitle || "");
      setContent(editingPage.content || "");
      setMetaTitle(editingPage.metaTitle || "");
      setMetaDescription(editingPage.metaDescription || "");
      setIsPublished(editingPage.isPublished);
    } else {
      setTitle("");
      setSlug("");
      setSlugEdited(false);
      setEyebrow("Eventora Guide");
      setSubtitle("");
      setContent(
        "## Overview\nWrite your structured page content here using **Markdown**.\n\n- Supports headings (`##`, `###`)\n- Bullet & numbered lists\n- Callout quotes (`> note`)"
      );
      setMetaTitle("");
      setMetaDescription("");
      setIsPublished(true);
    }
  }, [editingPage, open]);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugEdited) {
      setSlug(toSlug(val));
    }
  };

  const isSaving = isCreating || isUpdating;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      toast.error("Page title and content are required.");
      return;
    }

    const payload = {
      title: title.trim(),
      slug: toSlug(slug || title),
      eyebrow: eyebrow.trim() || null,
      subtitle: subtitle.trim() || null,
      content: content.trim(),
      metaTitle: metaTitle.trim() || null,
      metaDescription: metaDescription.trim() || null,
      isPublished,
    };

    try {
      if (editingPage) {
        await updatePage({ id: editingPage.id, ...payload }).unwrap();
        toast.success("Dynamic page updated!");
      } else {
        await createPage(payload).unwrap();
        toast.success("Dynamic page created!");
      }
      onOpenChange(false);
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to save dynamic page.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl h-[88vh] max-h-[88vh] p-0 sm:p-0 rounded-3xl flex flex-col overflow-hidden">
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-slate-100 shrink-0">
          <DialogTitle className="text-lg font-extrabold text-[#172554]">
            {editingPage ? "Edit Dynamic Page" : "Create New Dynamic Page"}
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Published pages are served live at <code className="text-[#7C3AED]">/pages/{slug || "your-slug"}</code> and can be tagged under any Footer column.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex-1 min-h-0 flex flex-col">
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-6 py-4 space-y-4 pb-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-700">Page Title *</Label>
                <Input
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="e.g. Refund & Cancellation Policy"
                  className="h-10 text-xs"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-700">URL Slug *</Label>
                <div className="flex items-center rounded-md border border-slate-200 bg-slate-50 px-2.5 h-10">
                  <span className="text-[11px] text-slate-400 font-mono mr-1">/pages/</span>
                  <input
                    value={slug}
                    onChange={(e) => {
                      setSlugEdited(true);
                      setSlug(toSlug(e.target.value));
                    }}
                    placeholder="refund-policy"
                    className="w-full bg-transparent text-xs font-mono text-[#172554] focus:outline-none"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-700">Eyebrow Tag</Label>
                <Input
                  value={eyebrow}
                  onChange={(e) => setEyebrow(e.target.value)}
                  placeholder="e.g. Legal & Trust"
                  className="h-10 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-700">Visibility</Label>
                <button
                  type="button"
                  onClick={() => setIsPublished((p) => !p)}
                  className={`w-full h-10 px-3 rounded-md border text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    isPublished
                      ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                      : "bg-amber-50 border-amber-200 text-amber-700"
                  }`}
                >
                  {isPublished ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{isPublished ? "Published (Public)" : "Draft (Hidden)"}</span>
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-700">Lead Subtitle</Label>
              <Input
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Brief summary shown under the page heading..."
                className="h-10 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-bold text-slate-700">
                  Page Content (Markdown Supported) *
                </Label>
                <span className="text-[10px] text-slate-400">
                  Use ## for Table of Contents headings
                </span>
              </div>
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={8}
                className="text-xs font-mono leading-relaxed"
                required
              />
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#172554]">
                <Globe className="w-3.5 h-3.5 text-[#7C3AED]" />
                <span>SEO Metadata (Optional)</span>
              </div>
              <Input
                value={metaTitle}
                onChange={(e) => setMetaTitle(e.target.value)}
                placeholder="Custom SEO Title (defaults to Page Title)"
                className="h-9 text-xs bg-white"
              />
              <Input
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                placeholder="Custom Meta Description for Google search results"
                className="h-9 text-xs bg-white"
              />
            </div>
          </div>

          <DialogFooter className="px-6 py-4 border-t border-slate-100 bg-slate-50/70 shrink-0 gap-2">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold shadow-sm transition cursor-pointer disabled:opacity-60"
            >
              {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{editingPage ? "Save Page" : "Create Page"}</span>
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
