"use client";

import React, { useState } from "react";
import { Globe, Search, Plus, X, Save, Loader2, Share2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import type { CompanyInfo } from "@/redux/features/settings/settingsApi";
import toast from "react-hot-toast";

interface CompanySeoTabProps {
  form: CompanyInfo;
  setForm: React.Dispatch<React.SetStateAction<CompanyInfo>>;
  isSaving: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export default function CompanySeoTab({
  form,
  setForm,
  isSaving,
  onSubmit,
}: CompanySeoTabProps) {
  const [newKeyword, setNewKeyword] = useState("");
  const updateField = (key: keyof CompanyInfo, value: any) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const addKeyword = () => {
    const trimmed = newKeyword.trim();
    if (!trimmed) return;
    if (form.seoKeywords?.some((k) => k.toLowerCase() === trimmed.toLowerCase())) {
      toast.error("Keyword already exists.");
      return;
    }
    updateField("seoKeywords", [...(form.seoKeywords || []), trimmed]);
    setNewKeyword("");
  };

  const removeKeyword = (kw: string) => {
    updateField(
      "seoKeywords",
      (form.seoKeywords || []).filter((k) => k !== kw)
    );
  };

  const descLen = (form.seoDescription || "").length;
  const titleLen = (form.seoTitle || "").length;

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {/* Live Google SERP Snippet Preview */}
      <div className="bg-white rounded-3xl p-6 border border-purple-200/80 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#7C3AED] inline-flex items-center gap-1.5">
            <Search className="w-3.5 h-3.5" />
            <span>Live Google Search Preview (SERP)</span>
          </span>
          <span
            className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
              form.robotsIndex ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"
            }`}
          >
            {form.robotsIndex ? "Indexed by Google" : "No-Index Active"}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
          <p className="text-[11px] text-slate-500 font-mono truncate">
            {form.canonicalUrl || form.siteUrl}
          </p>
          <p className="text-base sm:text-lg font-bold text-[#1a0dab] leading-snug line-clamp-1">
            {form.seoTitle || form.companyName}
          </p>
          <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
            {form.seoDescription || form.description}
          </p>
        </div>
      </div>

      {/* SEO Meta Configuration */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-purple-50 border border-purple-200 text-[#7C3AED] flex items-center justify-center shrink-0">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-[#172554]">
              SEO Metadata, Keywords &amp; Search Console
            </h2>
            <p className="text-xs text-slate-500">
              Automatically powers <code className="font-mono">generateMetadata</code>,{" "}
              <code className="font-mono">/sitemap.xml</code>,{" "}
              <code className="font-mono">/robots.txt</code> &amp; JSON-LD schema.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-bold text-[#172554]">Default SEO Title *</Label>
              <span className="text-[10px] font-bold text-slate-400 tabular-nums">
                {titleLen} chars (50–65 ideal)
              </span>
            </div>
            <Input
              required
              value={form.seoTitle}
              onChange={(e) => updateField("seoTitle", e.target.value)}
              className="h-10 text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-[#172554]">Title Template</Label>
            <Input
              value={form.seoTitleTemplate}
              onChange={(e) => updateField("seoTitleTemplate", e.target.value)}
              placeholder="%s | Eventora Bangladesh"
              className="h-10 text-xs font-mono"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label className="text-xs font-bold text-[#172554]">Meta Description *</Label>
            <span
              className={`text-[10px] font-bold tabular-nums ${
                descLen >= 110 && descLen <= 165 ? "text-emerald-600" : "text-amber-600"
              }`}
            >
              {descLen} chars (120–160 ideal)
            </span>
          </div>
          <Textarea
            required
            rows={3}
            value={form.seoDescription}
            onChange={(e) => updateField("seoDescription", e.target.value)}
            className="text-xs"
          />
        </div>

        {/* SEO Keywords */}
        <div className="space-y-2.5">
          <Label className="text-xs font-bold text-[#172554]">SEO Keywords</Label>
          <div className="flex flex-wrap gap-2">
            {(form.seoKeywords || []).map((kw) => (
              <span
                key={kw}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 border border-purple-200 text-[#172554] text-xs font-bold"
              >
                <span>{kw}</span>
                <button
                  type="button"
                  onClick={() => removeKeyword(kw)}
                  className="text-slate-400 hover:text-rose-600 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex items-center gap-2 max-w-md">
            <Input
              value={newKeyword}
              onChange={(e) => setNewKeyword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addKeyword();
                }
              }}
              placeholder="Add SEO keyword (e.g. Dhaka event organizer)..."
              className="h-9 text-xs"
            />
            <button
              type="button"
              onClick={addKeyword}
              className="h-9 px-4 rounded-xl bg-slate-900 hover:bg-[#7C3AED] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-[#172554]">Primary Site URL *</Label>
            <Input
              required
              value={form.siteUrl}
              onChange={(e) => updateField("siteUrl", e.target.value)}
              className="h-10 text-xs font-mono"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-[#172554]">Canonical URL</Label>
            <Input
              value={form.canonicalUrl || ""}
              onChange={(e) => updateField("canonicalUrl", e.target.value)}
              className="h-10 text-xs font-mono"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-[#172554]">OG Share Title (Optional)</Label>
            <Input value={form.ogTitle || ""} onChange={(e) => updateField("ogTitle", e.target.value)} placeholder="Defaults to SEO Title" className="h-10 text-xs" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-[#172554]">OG Share Description (Optional)</Label>
            <Input value={form.ogDescription || ""} onChange={(e) => updateField("ogDescription", e.target.value)} placeholder="Defaults to SEO Description" className="h-10 text-xs" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-[#172554]">Google Search Verification</Label>
            <Input value={form.googleVerification || ""} onChange={(e) => updateField("googleVerification", e.target.value)} placeholder="google-site-verification token" className="h-10 text-xs font-mono" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-[#172554]">Google Analytics ID</Label>
            <Input value={form.googleAnalyticsId || ""} onChange={(e) => updateField("googleAnalyticsId", e.target.value)} placeholder="G-XXXXXXXXXX" className="h-10 text-xs font-mono" />
          </div>
          <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
            <div>
              <p className="text-xs font-bold text-[#172554]">Allow Google Indexing</p>
              <p className="text-[10px] text-slate-500">Controls robots meta &amp; robots.txt</p>
            </div>
            <Switch checked={form.robotsIndex} onCheckedChange={(v) => updateField("robotsIndex", v)} />
          </div>
        </div>

        <div className="space-y-1.5 pt-2 border-t border-slate-100">
          <Label className="text-xs font-bold text-[#172554]">Global SEO Content</Label>
          <Textarea rows={3} value={form.globalSeoContent || ""} onChange={(e) => updateField("globalSeoContent", e.target.value)} placeholder="Global SEO brand summary & structured content used across search indexing..." className="text-xs" />
        </div>
      </div>

      {/* Social Links Card */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-sm font-extrabold text-[#172554]">
          <Share2 className="w-4 h-4 text-[#7C3AED]" />
          <span>Social Media Channels (Footer &amp; JSON-LD sameAs)</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            value={form.facebookUrl || ""}
            onChange={(e) => updateField("facebookUrl", e.target.value)}
            placeholder="Facebook Page URL"
            className="h-10 text-xs"
          />
          <Input
            value={form.instagramUrl || ""}
            onChange={(e) => updateField("instagramUrl", e.target.value)}
            placeholder="Instagram Profile URL"
            className="h-10 text-xs"
          />
          <Input
            value={form.youtubeUrl || ""}
            onChange={(e) => updateField("youtubeUrl", e.target.value)}
            placeholder="YouTube Channel URL"
            className="h-10 text-xs"
          />
          <Input
            value={form.linkedinUrl || ""}
            onChange={(e) => updateField("linkedinUrl", e.target.value)}
            placeholder="LinkedIn Company URL"
            className="h-10 text-xs"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex items-center gap-2 min-h-[44px] px-6 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-extrabold shadow-md shadow-[#7C3AED]/20 transition cursor-pointer disabled:opacity-50"
        >
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{isSaving ? "Saving SEO..." : "Save SEO & Social Metadata"}</span>
        </button>
      </div>
    </form>
  );
}
