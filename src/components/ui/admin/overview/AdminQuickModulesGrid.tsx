"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export interface QuickModuleCardItem {
  title: string;
  description: string;
  href: string;
  count: string;
  icon: React.ElementType;
  accent: string;
}

interface AdminQuickModulesGridProps {
  modules: QuickModuleCardItem[];
}

export default function AdminQuickModulesGrid({
  modules,
}: AdminQuickModulesGridProps) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-extrabold text-[#172554]">
          All Administration Modules
        </h2>
        <p className="text-xs text-slate-500">
          Direct 1-click access to every finance, stock, catalog, SEO &amp; crew console.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {modules.map((mod) => {
          const Icon = mod.icon;
          return (
            <Link
              key={mod.href}
              href={mod.href}
              className="group p-4 rounded-2xl bg-white border border-slate-200/80 hover:border-[#7C3AED]/50 shadow-2xs hover:shadow-md transition flex flex-col justify-between gap-3.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${mod.accent}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-50 border border-slate-200 text-[10px] font-bold text-slate-600 tabular-nums">
                  {mod.count}
                </span>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-[#172554] group-hover:text-[#7C3AED] transition truncate">
                    {mod.title}
                  </h3>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#7C3AED] group-hover:translate-x-0.5 transition shrink-0" />
                </div>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed line-clamp-2">
                  {mod.description}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
