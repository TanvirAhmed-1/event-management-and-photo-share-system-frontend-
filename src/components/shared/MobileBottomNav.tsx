"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAppSelector } from "@/redux/hook";
import { Home, Layers, Package, Wrench, User } from "lucide-react";

/**
 * Sticky mobile/tablet bottom navigation bar with 5 core tabs:
 * Home, Category, Packages, Services, and Profile.
 */
export default function MobileBottomNav() {
  const pathname = usePathname();
  const { user, token } = useAppSelector((state) => state.auth);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const isAuthenticated = Boolean(token && user);

  const profileHref = isAuthenticated
    ? user?.role === "SUPER_ADMIN" || user?.role === "ADMIN"
      ? "/admin/profile"
      : "/dashboard/profile"
    : "/login";

  const navItems = [
    {
      label: "Home",
      href: "/",
      icon: Home,
      isActive: pathname === "/",
    },
    {
      label: "Category",
      href: "/events",
      icon: Layers,
      isActive: pathname?.startsWith("/events") ?? false,
    },
    {
      label: "Packages",
      href: "/packages",
      icon: Package,
      isActive: pathname?.startsWith("/packages") ?? false,
    },
    {
      label: "Services",
      href: "/services",
      icon: Wrench,
      isActive: pathname?.startsWith("/services") ?? false,
    },
    {
      label: "Profile",
      href: profileHref,
      icon: User,
      isActive:
        Boolean(
          pathname?.startsWith("/dashboard") ||
            pathname?.startsWith("/admin") ||
            pathname?.startsWith("/profile") ||
            pathname === "/login"
        ),
    },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-xl border-t border-slate-200/80 shadow-[0_-6px_28px_-8px_rgba(15,23,42,0.14)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 items-center h-16 px-1.5 max-w-lg mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`relative flex flex-col items-center justify-center gap-1 py-1.5 rounded-2xl transition-all ${
                item.isActive
                  ? "text-[#7C3AED]"
                  : "text-slate-500 hover:text-[#172554]"
              }`}
            >
              {item.isActive && (
                <span className="absolute top-0.5 w-7 h-1 rounded-full bg-[#7C3AED]" />
              )}
              <div
                className={`p-1.5 rounded-xl transition-colors ${
                  item.isActive ? "bg-purple-50" : "bg-transparent"
                }`}
              >
                <Icon
                  className={`w-4.5 h-4.5 transition-transform ${
                    item.isActive ? "scale-110 stroke-[2.4]" : "stroke-[2]"
                  }`}
                />
              </div>
              <span
                className={`text-[10px] leading-none tracking-tight ${
                  item.isActive ? "font-extrabold" : "font-semibold"
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
