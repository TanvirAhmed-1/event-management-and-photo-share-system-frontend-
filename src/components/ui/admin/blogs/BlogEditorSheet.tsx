"use client";

import React from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import TipTapEditor from "@/components/shared/TipTapEditor";

const BLOG_CATEGORIES = [
  "Event Planning",
  "Wedding Guides",
  "AI Photography",
  "Catering & Food",
  "Corporate Events",
];

export interface BlogFormState {
  title: string;
  slug: string;
  category: string;
  coverImage: string;
  excerpt: string;
  content: string;
  tagsText: string;
  metaTitle: string;
  metaDescription: string;
  isPublished: boolean;
}

interface BlogEditorSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingId: string | null;
  form: BlogFormState;
  onChangeForm: React.Dispatch<React.SetStateAction<BlogFormState>>;
  isSaving: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export default function BlogEditorSheet({
  open,
  onOpenChange,
  editingId,
  form,
  onChangeForm,
  isSaving,
  onSubmit,
}: BlogEditorSheetProps) {
  const updateField = <K extends keyof BlogFormState>(key: K, value: BlogFormState[K]) => {
    onChangeForm((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="p-0 sm:max-w-2xl">
        <SheetHeader>
          <SheetTitle>{editingId ? "Edit Blog Article" : "Write New Blog Article"}</SheetTitle>
          <SheetDescription>
            Compose rich SEO articles using TipTap editor with headings, lists, quotes, and images.
          </SheetDescription>
        </SheetHeader>

        <form
          id="admin-blog-form"
          onSubmit={onSubmit}
          className="flex-1 overflow-y-auto p-6 space-y-4"
        >
          <div className="space-y-1.5">
            <Label className="text-xs">Article Title *</Label>
            <Input
              type="text"
              value={form.title}
              onChange={(e) => {
                const nextTitle = e.target.value;
                onChangeForm((prev) => ({
                  ...prev,
                  title: nextTitle,
                  slug:
                    !editingId && !prev.slug
                      ? nextTitle
                          .toLowerCase()
                          .replace(/[^a-z0-9\s-]/g, "")
                          .replace(/\s+/g, "-")
                      : prev.slug,
                }));
              }}
              placeholder="e.g. How AI Face Recognition Transforms Wedding Photo Delivery"
              required
              className="text-xs h-9"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">URL Slug</Label>
              <Input
                type="text"
                value={form.slug}
                onChange={(e) => updateField("slug", e.target.value)}
                placeholder="ai-face-recognition-wedding-photos"
                className="text-xs h-9 font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Category</Label>
              <Select
                value={form.category}
                onValueChange={(val) => updateField("category", val)}
              >
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {BLOG_CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Cover Image URL</Label>
              <Input
                type="url"
                value={form.coverImage}
                onChange={(e) => updateField("coverImage", e.target.value)}
                placeholder="https://images.unsplash.com/photo-..."
                className="text-xs h-9"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Tags (comma separated)</Label>
              <Input
                type="text"
                value={form.tagsText}
                onChange={(e) => updateField("tagsText", e.target.value)}
                placeholder="Wedding, AI Photos, Dhaka"
                className="text-xs h-9"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Short Excerpt</Label>
            <Textarea
              value={form.excerpt}
              onChange={(e) => updateField("excerpt", e.target.value)}
              placeholder="Brief summary shown on the blog listing card..."
              rows={2}
              className="text-xs min-h-[60px]"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Article Content (TipTap Rich Editor) *</Label>
            <TipTapEditor
              value={form.content}
              onChange={(val) => updateField("content", val)}
              placeholder="Write your full article with headings, bullet points, quotes, and images..."
            />
          </div>

          {/* SEO Meta Box */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <p className="text-xs font-bold text-[#172554]">SEO Search Metadata</p>
            <div className="space-y-1.5">
              <Label className="text-xs">Meta Title</Label>
              <Input
                type="text"
                value={form.metaTitle}
                onChange={(e) => updateField("metaTitle", e.target.value)}
                placeholder="Optional custom SEO title..."
                className="text-xs h-9 bg-white"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Meta Description</Label>
              <Textarea
                value={form.metaDescription}
                onChange={(e) => updateField("metaDescription", e.target.value)}
                placeholder="150-160 character SEO description..."
                rows={2}
                className="text-xs min-h-[56px] bg-white"
              />
            </div>
            <div className="flex items-center justify-between pt-1">
              <Label className="text-xs">Publish immediately</Label>
              <Switch
                checked={form.isPublished}
                onCheckedChange={(checked) => updateField("isPublished", checked)}
              />
            </div>
          </div>
        </form>

        <SheetFooter>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
          >
            Cancel
          </button>
          <button
            form="admin-blog-form"
            type="submit"
            disabled={isSaving}
            className="px-5 py-2 text-xs font-semibold rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white disabled:opacity-50 transition"
          >
            {isSaving ? "Saving..." : editingId ? "Update Article" : "Publish Article"}
          </button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
