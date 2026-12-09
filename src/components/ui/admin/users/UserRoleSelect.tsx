"use client";

import React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface UserRoleSelectProps {
  role: string;
  roleLocked: boolean;
  isActorSuperAdmin: boolean;
  onChange: (role: "USER" | "VENDOR" | "ADMIN" | "SUPER_ADMIN") => void;
}

export default function UserRoleSelect({
  role,
  roleLocked,
  isActorSuperAdmin,
  onChange,
}: UserRoleSelectProps) {
  if (roleLocked) {
    return (
      <span
        className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
          role === "SUPER_ADMIN"
            ? "bg-purple-50 border-purple-200 text-[#7C3AED]"
            : "bg-slate-50 border-slate-200 text-slate-700"
        }`}
      >
        {role}
      </span>
    );
  }

  return (
    <Select value={role} onValueChange={(val) => onChange(val as any)}>
      <SelectTrigger
        className={`h-8 w-36 text-[11px] font-bold ${
          role === "SUPER_ADMIN"
            ? "bg-purple-50 border-purple-200 text-[#7C3AED]"
            : role === "ADMIN"
            ? "bg-pink-50 border-pink-200 text-[#E2136E]"
            : "bg-slate-50 text-slate-700"
        }`}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="USER">USER</SelectItem>
        <SelectItem value="VENDOR">VENDOR</SelectItem>
        <SelectItem value="ADMIN">ADMIN</SelectItem>
        {isActorSuperAdmin && (
          <SelectItem value="SUPER_ADMIN">SUPER_ADMIN</SelectItem>
        )}
      </SelectContent>
    </Select>
  );
}
