"use client";

import React, { useState } from "react";
import { MessageSquare, Loader2, Send } from "lucide-react";
import toast from "react-hot-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCreateInquiryMutation } from "@/redux/features/inquiry/inquiryApi";

interface RequestQuoteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultPackageName?: string;
  defaultEventType?: string;
}

export default function RequestQuoteDialog({
  open,
  onOpenChange,
  defaultPackageName,
  defaultEventType,
}: RequestQuoteDialogProps) {
  const [createInquiry, { isLoading }] = useCreateInquiryMutation();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [guestCount, setGuestCount] = useState("150");
  const [budget, setBudget] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) {
      toast.error("Please fill in your name, phone number, and message.");
      return;
    }

    try {
      await createInquiry({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        eventType: defaultEventType || "Wedding / Celebration",
        packageName: defaultPackageName || undefined,
        eventDate: eventDate || undefined,
        guestCount: Number(guestCount) || undefined,
        budget: budget.trim() || undefined,
        message: message.trim(),
      }).unwrap();

      toast.success("Quote request submitted! Our event planner will call you shortly.");
      setName("");
      setPhone("");
      setEmail("");
      setMessage("");
      onOpenChange(false);
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to send quote request.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg rounded-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-extrabold text-[#172554]">
            <MessageSquare className="w-5 h-5 text-[#7C3AED]" />
            <span>Request a Custom Quote / Talk to Planner</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            {defaultPackageName
              ? `Inquiring about "${defaultPackageName}". Prefer discussing offline or paying at our office? Leave your details.`
              : "Share your event date and guest count — our senior planner will reach out with a tailored BDT quotation."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-3.5 mt-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs font-bold text-slate-700">Your Name *</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Tanvir Ahmed"
                className="h-10 text-xs"
                required
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-bold text-slate-700">Phone / WhatsApp *</Label>
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="017XX-XXXXXX"
                className="h-10 text-xs"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <Label className="text-xs font-bold text-slate-700">Event Date</Label>
              <Input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="h-10 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-bold text-slate-700">Est. Guests</Label>
              <Input
                type="number"
                min={10}
                value={guestCount}
                onChange={(e) => setGuestCount(e.target.value)}
                className="h-10 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-bold text-slate-700">Budget (BDT)</Label>
              <Input
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="e.g. 2,00,000"
                className="h-10 text-xs"
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label className="text-xs font-bold text-slate-700">Email (Optional)</Label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="h-10 text-xs"
            />
          </div>

          <div className="space-y-1">
            <Label className="text-xs font-bold text-slate-700">Event Requirements *</Label>
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
              placeholder="Tell us about your venue, preferred stage theme, catering, or photography..."
              className="text-xs resize-none"
              required
            />
          </div>

          <DialogFooter className="gap-2 pt-2">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold shadow-sm transition cursor-pointer disabled:opacity-60"
            >
              {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              <span>Send Quote Request</span>
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
