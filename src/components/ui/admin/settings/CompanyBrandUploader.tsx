"use client";

import React, { useRef, useState } from "react";
import { Upload, Loader2, X, Image as ImageIcon } from "lucide-react";
import toast from "react-hot-toast";
import { useAppSelector } from "@/redux/hook";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface CompanyBrandUploaderProps {
  label: string;
  helperText?: string;
  value: string;
  onChange: (url: string) => void;
  placeholder?: string;
}

export default function CompanyBrandUploader({
  label,
  helperText,
  value,
  onChange,
  placeholder = "https://...",
}: CompanyBrandUploaderProps) {
  const { token } = useAppSelector((state) => state.auth);
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      toast.error("Image must be smaller than 4MB.");
      return;
    }

    setUploading(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
      const fd = new FormData();
      fd.append("image", file);
      const res = await fetch(`${apiUrl}/upload/image`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: fd,
      });
      const json = await res.json();
      if (!res.ok || !json?.data?.url) {
        throw new Error(json?.message || "Upload failed");
      }
      onChange(json.data.url);
      toast.success(`${label} uploaded!`);
    } catch (err: any) {
      toast.error(err?.message || "Failed to upload image.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
      <div className="flex items-center justify-between gap-2">
        <div>
          <Label className="text-xs font-bold text-[#172554]">{label}</Label>
          {helperText && <p className="text-[10px] text-slate-500">{helperText}</p>}
        </div>
        <div className="flex items-center gap-1.5">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={handleUpload}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[11px] font-bold transition cursor-pointer disabled:opacity-50"
          >
            {uploading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}
            <span>{uploading ? "Uploading..." : "Upload"}</span>
          </button>
          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-rose-600 cursor-pointer"
              aria-label={`Clear ${label}`}
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="w-14 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
          {value ? (
            <img src={value} alt={label} className="w-full h-full object-contain p-1" />
          ) : (
            <ImageIcon className="w-4 h-4 text-slate-300" />
          )}
        </div>
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="h-9 text-xs bg-white"
        />
      </div>
    </div>
  );
}
