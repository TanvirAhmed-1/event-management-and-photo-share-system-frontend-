"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCreateAdminUserMutation } from "@/redux/features/user/userApi";
import { ShieldCheck, Loader2, Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";

interface CreateAdminDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  actorRole?: string;
}

export default function CreateAdminDialog({
  open,
  onOpenChange,
  actorRole,
}: CreateAdminDialogProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"ADMIN" | "SUPER_ADMIN">("ADMIN");
  const [showPass, setShowPass] = useState(false);

  const [createAdmin, { isLoading }] = useCreateAdminUserMutation();
  const isSuperAdmin = actorRole === "SUPER_ADMIN";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }

    try {
      const res = await createAdmin({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        role: isSuperAdmin ? role : "ADMIN",
      }).unwrap();

      toast.success(res.message || "Admin account created!");
      setName("");
      setEmail("");
      setPhone("");
      setPassword("");
      setRole("ADMIN");
      onOpenChange(false);
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to create admin account.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-[#172554]">
            <ShieldCheck className="w-5 h-5 text-[#7C3AED]" />
            <span>Create New Admin Account</span>
          </DialogTitle>
          <DialogDescription>
            Add a verified Admin or Super Admin team member directly from the console.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-3.5 pt-1">
          <div className="space-y-1">
            <Label className="text-xs font-bold text-[#172554]">Full Name *</Label>
            <Input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Mahmudul Hasan"
              className="h-10 text-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs font-bold text-[#172554]">Email Address *</Label>
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin2@eventora.com.bd"
                className="h-10 text-xs"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-bold text-[#172554]">Phone Number *</Label>
              <Input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="017XXXXXXXX"
                className="h-10 text-xs font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs font-bold text-[#172554]">Password *</Label>
              <div className="relative">
                <Input
                  type={showPass ? "text" : "password"}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="h-10 pr-9 text-xs"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-bold text-[#172554]">Admin Role *</Label>
              {isSuperAdmin ? (
                <Select
                  value={role}
                  onValueChange={(v) => setRole(v as "ADMIN" | "SUPER_ADMIN")}
                >
                  <SelectTrigger className="w-full h-10 text-xs font-bold">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ADMIN">ADMIN (Operations &amp; Finance)</SelectItem>
                    <SelectItem value="SUPER_ADMIN">SUPER_ADMIN (Full Access)</SelectItem>
                  </SelectContent>
                </Select>
              ) : (
                <div className="h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center text-xs font-bold text-[#E2136E]">
                  ADMIN (Operations &amp; Finance)
                </div>
              )}
            </div>
          </div>

          <DialogFooter className="pt-2">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="min-h-[40px] px-4 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="min-h-[40px] px-5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{isLoading ? "Creating..." : "Create Admin Account"}</span>
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
