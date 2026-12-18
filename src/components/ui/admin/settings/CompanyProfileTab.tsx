"use client";

import React from "react";
import { Building2, Phone, Mail, MapPin, FileText, Save, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { CompanyInfo } from "@/redux/features/settings/settingsApi";
import CompanyBrandUploader from "./CompanyBrandUploader";

interface CompanyProfileTabProps {
  form: CompanyInfo;
  setForm: React.Dispatch<React.SetStateAction<CompanyInfo>>;
  isSaving: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export default function CompanyProfileTab({
  form,
  setForm,
  isSaving,
  onSubmit,
}: CompanyProfileTabProps) {
  const updateField = (key: keyof CompanyInfo, value: any) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {/* Brand Identity Card */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-purple-50 border border-purple-200 text-[#7C3AED] flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-[#172554]">
              Company Brand Identity
            </h2>
            <p className="text-xs text-slate-500">
              Used dynamically across Footer, PDF Invoices, and Schema.org Organization markup.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-[#172554]">Brand Name *</Label>
            <Input
              required
              value={form.companyName}
              onChange={(e) => updateField("companyName", e.target.value)}
              className="h-10 text-xs font-semibold"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-[#172554]">Registered Legal Name *</Label>
            <Input
              required
              value={form.legalName}
              onChange={(e) => updateField("legalName", e.target.value)}
              className="h-10 text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-[#172554]">Brand Tagline</Label>
            <Input
              value={form.tagline}
              onChange={(e) => updateField("tagline", e.target.value)}
              className="h-10 text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-[#172554]">Favicon URL (Optional)</Label>
            <Input
              value={form.faviconUrl || ""}
              onChange={(e) => updateField("faviconUrl", e.target.value)}
              placeholder="https://eventora.com.bd/favicon.ico"
              className="h-10 text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <CompanyBrandUploader
            label="Brand Logo"
            helperText="Displayed across header, footer & A4 PDF invoices"
            value={form.logoUrl || ""}
            onChange={(url) => updateField("logoUrl", url)}
            placeholder="https://.../logo.png"
          />
          <CompanyBrandUploader
            label="OG Logo / Social Share Banner"
            helperText="Used for OpenGraph (Facebook, WhatsApp, LinkedIn) previews"
            value={form.ogLogoUrl || form.ogImageUrl || ""}
            onChange={(url) => {
              updateField("ogLogoUrl", url);
              updateField("ogImageUrl", url);
            }}
            placeholder="https://.../og-logo.jpg"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-bold text-[#172554]">Company Description *</Label>
          <Textarea
            required
            rows={3}
            value={form.description}
            onChange={(e) => updateField("description", e.target.value)}
            className="text-xs"
          />
        </div>
      </div>

      {/* Contact & Office Details */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
            <Phone className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-[#172554]">
              Contact, Location &amp; Legal Info
            </h2>
            <p className="text-xs text-slate-500">
              Displayed to clients in footer &amp; official booking invoices and indexed by Google LocalBusiness schema.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-[#172554] flex items-center gap-1">
              <Mail className="w-3.5 h-3.5 text-[#7C3AED]" /> Primary Email *
            </Label>
            <Input
              type="email"
              required
              value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
              className="h-10 text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-[#172554]">Support Email *</Label>
            <Input
              type="email"
              required
              value={form.supportEmail}
              onChange={(e) => updateField("supportEmail", e.target.value)}
              className="h-10 text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-[#172554]">Office Phone *</Label>
            <Input
              required
              value={form.phone}
              onChange={(e) => updateField("phone", e.target.value)}
              className="h-10 text-xs font-mono"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-[#172554]">WhatsApp Number</Label>
            <Input
              value={form.whatsapp || ""}
              onChange={(e) => updateField("whatsapp", e.target.value)}
              className="h-10 text-xs font-mono"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-[#172554] flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#7C3AED]" /> City *
            </Label>
            <Input
              required
              value={form.city}
              onChange={(e) => updateField("city", e.target.value)}
              className="h-10 text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-[#172554]">Country *</Label>
            <Input
              required
              value={form.country}
              onChange={(e) => updateField("country", e.target.value)}
              className="h-10 text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-[#172554]">Office Street Address *</Label>
            <Input
              required
              value={form.address}
              onChange={(e) => updateField("address", e.target.value)}
              className="h-10 text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-[#172554]">Office Hours</Label>
            <Input
              value={form.officeHours}
              onChange={(e) => updateField("officeHours", e.target.value)}
              className="h-10 text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-[#172554] flex items-center gap-1">
              <FileText className="w-3.5 h-3.5 text-slate-500" /> Trade License No
            </Label>
            <Input
              value={form.tradeLicenseNo || ""}
              onChange={(e) => updateField("tradeLicenseNo", e.target.value)}
              placeholder="TRAD/DNCC/..."
              className="h-10 text-xs font-mono"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-[#172554]">TIN / BIN Number</Label>
            <Input
              value={form.tinNumber || ""}
              onChange={(e) => updateField("tinNumber", e.target.value)}
              placeholder="e-TIN / VAT Reg No"
              className="h-10 text-xs font-mono"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex items-center gap-2 min-h-[44px] px-6 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-extrabold shadow-md shadow-[#7C3AED]/20 transition cursor-pointer disabled:opacity-50"
        >
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{isSaving ? "Saving..." : "Save Company Profile"}</span>
        </button>
      </div>
    </form>
  );
}
