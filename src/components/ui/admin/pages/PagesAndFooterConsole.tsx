"use client";

import React, { useState } from "react";
import { FileText, PanelBottom } from "lucide-react";
import DynamicPagesTab from "./DynamicPagesTab";
import FooterManagerTab from "./FooterManagerTab";

export default function PagesAndFooterConsole() {
  const [activeTab, setActiveTab] = useState<"PAGES" | "FOOTER">("PAGES");

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#172554] tracking-tight">
            Dynamic Pages &amp; Footer Manager
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Create custom CMS pages (<code className="text-[#7C3AED]">/pages/slug</code>) and organize Footer column titles with tagged pages.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-2xl bg-slate-200/70 self-start">
          <button
            type="button"
            onClick={() => setActiveTab("PAGES")}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === "PAGES"
                ? "bg-white text-[#7C3AED] shadow-xs"
                : "text-slate-600 hover:text-[#172554]"
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Dynamic Pages</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("FOOTER")}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === "FOOTER"
                ? "bg-white text-[#7C3AED] shadow-xs"
                : "text-slate-600 hover:text-[#172554]"
            }`}
          >
            <PanelBottom className="w-3.5 h-3.5" />
            <span>Footer Columns &amp; Tags</span>
          </button>
        </div>
      </div>

      {activeTab === "PAGES" ? <DynamicPagesTab /> : <FooterManagerTab />}
    </div>
  );
}
