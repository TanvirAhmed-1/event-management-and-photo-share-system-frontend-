"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import {
  Search,
  LayoutDashboard,
  Calendar,
  CalendarClock,
  CreditCard,
  Wallet,
  Wrench,
  Package,
  Utensils,
  Layers,
  Users,
  BookOpen,
  Settings,
  Globe,
  ArrowRight,
  Boxes,
} from "lucide-react";

const COMMAND_ITEMS = [
  {
    title: "Command Center Overview",
    desc: "Action queue, KPIs, charts & system audit logs",
    href: "/admin",
    group: "Command Center",
    icon: LayoutDashboard,
  },
  {
    title: "Collect Office / bKash Payment",
    desc: "Manage 30% / 50% / 20% installments & office cash entries",
    href: "/admin/payments",
    group: "Finance & Revenue",
    icon: CreditCard,
  },
  {
    title: "Approve & Manage Event Bookings",
    desc: "Inspect bookings, approve dates, or edit packages",
    href: "/admin/events",
    group: "Command Center",
    icon: Calendar,
  },
  {
    title: "Date Schedule & Crew Roster",
    desc: "Assign photographers, catering crew & date locks",
    href: "/admin/schedule",
    group: "Command Center",
    icon: CalendarClock,
  },
  {
    title: "Accounting ERP, P&L & Payroll",
    desc: "Event profit/loss ledger, worker pay & CSV/PDF reports",
    href: "/admin/accounting",
    group: "Finance & Revenue",
    icon: Wallet,
  },
  {
    title: "Manage Service Daily Stock",
    desc: "Set max daily service slots & date-specific overrides",
    href: "/admin/services?tab=stock",
    group: "Catalog & Stock",
    icon: Boxes,
  },
  {
    title: "Services & 3-Tier Pricing Catalog",
    desc: "Create or update services & Starter/Premium/Royal tiers",
    href: "/admin/services",
    group: "Catalog & Stock",
    icon: Wrench,
  },
  {
    title: "Event Celebration Packages & Storage",
    desc: "Manage Wedding, Birthday & Corporate all-inclusive bundles",
    href: "/admin/packages",
    group: "Catalog & Stock",
    icon: Package,
  },
  {
    title: "Food & Catering Menu",
    desc: "Manage buffet dishes, courses & per-plate rates",
    href: "/admin/food",
    group: "Catalog & Stock",
    icon: Utensils,
  },
  {
    title: "Event Types & Custom Matrix",
    desc: "Configure celebration categories & valid service rules",
    href: "/admin/event-types",
    group: "Catalog & Stock",
    icon: Layers,
  },
  {
    title: "Create Admin & Manage Team",
    desc: "Add new Admin accounts, assign roles & manage hosts",
    href: "/admin/users",
    group: "Growth & Governance",
    icon: Users,
  },
  {
    title: "Company Profile & Dynamic Google SEO",
    desc: "Edit company details, SERP metadata, keywords & cities",
    href: "/admin/settings",
    group: "Growth & Governance",
    icon: Settings,
  },
  {
    title: "Blog & Content SEO",
    desc: "Publish event journals & guides",
    href: "/admin/blogs",
    group: "Growth & Governance",
    icon: BookOpen,
  },
  {
    title: "Open Public Storefront",
    desc: "View Eventora homepage as a customer",
    href: "/",
    group: "Storefront",
    icon: Globe,
  },
];

interface AdminCommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function AdminCommandPalette({
  open,
  onOpenChange,
}: AdminCommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COMMAND_ITEMS;
    return COMMAND_ITEMS.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.desc.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [query]);

  const handleSelect = (href: string) => {
    onOpenChange(false);
    setQuery("");
    router.push(href);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl p-0 sm:p-0 overflow-hidden rounded-3xl">
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200 bg-slate-50">
          <Search className="w-4 h-4 text-[#7C3AED] shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to payments, events, service stock, SEO, create admin..."
            className="flex-1 bg-transparent text-sm font-medium text-[#172554] placeholder:text-slate-400 focus:outline-none"
          />
          <span className="px-2 py-0.5 rounded bg-slate-200/80 text-[10px] font-mono font-bold text-slate-600">
            ESC
          </span>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              No admin tools match &ldquo;{query}&rdquo;.
            </div>
          ) : (
            filtered.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => handleSelect(item.href)}
                  className="w-full flex items-center justify-between gap-3 p-3 rounded-2xl hover:bg-purple-50/70 text-left transition group cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-slate-100 group-hover:bg-[#7C3AED] text-slate-600 group-hover:text-white flex items-center justify-center shrink-0 transition">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-[#172554] group-hover:text-[#7C3AED] truncate">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">{item.desc}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="hidden sm:inline px-2 py-0.5 rounded-full bg-slate-100 text-[10px] font-bold text-slate-500">
                      {item.group}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#7C3AED]" />
                  </div>
                </button>
              );
            })
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
