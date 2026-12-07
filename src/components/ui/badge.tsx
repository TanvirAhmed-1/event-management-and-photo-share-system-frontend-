import * as React from "react";
import { cn } from "@/utils/cn";

type BadgeVariant =
  | "default"
  | "secondary"
  | "destructive"
  | "outline"
  | "success"
  | "warning"
  | "violet";

const BADGE_VARIANTS: Record<BadgeVariant, string> = {
  default: "border-transparent bg-[#172554] text-white shadow-2xs",
  secondary: "border-slate-200 bg-slate-100 text-slate-700",
  destructive: "border-rose-200 bg-rose-50 text-rose-700",
  outline: "border-slate-200 bg-white text-slate-700",
  success: "border-emerald-200 bg-emerald-50 text-emerald-700",
  warning: "border-amber-200 bg-amber-50 text-amber-800",
  violet: "border-purple-200 bg-purple-50 text-[#6D28D9]",
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold transition-colors focus:outline-none",
        BADGE_VARIANTS[variant],
        className
      )}
      {...props}
    />
  );
}

export { Badge };
