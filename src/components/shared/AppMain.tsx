"use client";

import React from "react";
import { usePathname } from "next/navigation";

export default function AppMain({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = Boolean(pathname?.startsWith("/admin"));

  return (
    <main
      className={
        isAdminRoute
          ? "flex-grow flex flex-col relative z-10"
          : "flex-grow flex flex-col relative z-10 pb-20 lg:pb-0"
      }
    >
      {children}
    </main>
  );
}
