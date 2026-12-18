"use client";

import React, { useEffect, useState } from "react";
import { Star, Loader2, Eye, EyeOff } from "lucide-react";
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
import {
  IReview,
  useCreateReviewMutation,
  useUpdateReviewMutation,
} from "@/redux/features/review/reviewApi";

interface ReviewFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingReview: IReview | null;
}

export default function ReviewFormDialog({
  open,
  onOpenChange,
  editingReview,
}: ReviewFormDialogProps) {
  const [createReview, { isLoading: isCreating }] = useCreateReviewMutation();
  const [updateReview, { isLoading: isUpdating }] = useUpdateReviewMutation();

  const [name, setName] = useState("");
  const [roleLabel, setRoleLabel] = useState("Verified Client");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [showOnHome, setShowOnHome] = useState(true);

  useEffect(() => {
    if (editingReview) {
      setName(editingReview.name || "");
      setRoleLabel(editingReview.roleLabel || "Verified Client");
      setRating(editingReview.rating || 5);
      setComment(editingReview.comment || "");
      setShowOnHome(editingReview.showOnHome ?? true);
    } else {
      setName("");
      setRoleLabel("Wedding Host • Dhaka");
      setRating(5);
      setComment("");
      setShowOnHome(true);
    }
  }, [editingReview, open]);

  const isSaving = isCreating || isUpdating;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !comment.trim()) {
      toast.error("Reviewer name and comment are required.");
      return;
    }

    try {
      if (editingReview) {
        await updateReview({
          id: editingReview.id,
          name: name.trim(),
          roleLabel: roleLabel.trim() || "Verified Client",
          rating,
          comment: comment.trim(),
          showOnHome,
        }).unwrap();
        toast.success("Review updated successfully!");
      } else {
        const fd = new FormData();
        fd.append("name", name.trim());
        fd.append("roleLabel", roleLabel.trim() || "Verified Client");
        fd.append("rating", String(rating));
        fd.append("comment", comment.trim());
        fd.append("showOnHome", String(showOnHome));
        await createReview(fd).unwrap();
        toast.success("Testimonial added!");
      }
      onOpenChange(false);
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to save review.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg rounded-3xl">
        <DialogHeader>
          <DialogTitle className="text-lg font-extrabold text-[#172554]">
            {editingReview ? "Edit Customer Review" : "Add Featured Testimonial"}
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Customize how this review appears in &ldquo;What Our Customers Say&rdquo; on the website.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-700">Customer Name *</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Farhan & Nusrat"
                className="h-10 text-xs"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-700">Role / Event Tag</Label>
              <Input
                value={roleLabel}
                onChange={(e) => setRoleLabel(e.target.value)}
                placeholder="e.g. Wedding Host • Dhaka"
                className="h-10 text-xs"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-slate-700">Star Rating</Label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1.5 rounded-lg hover:bg-amber-50 transition cursor-pointer"
                  aria-label={`Set rating ${star}`}
                >
                  <Star
                    className={`w-5 h-5 ${
                      star <= rating
                        ? "text-[#F5B942] fill-[#F5B942]"
                        : "text-slate-300"
                    }`}
                  />
                </button>
              ))}
              <span className="text-xs font-bold text-slate-600 ml-2">
                {rating} / 5
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-slate-700">Review Comment *</Label>
            <Textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
              placeholder="Write the customer experience..."
              className="text-xs resize-none"
              required
            />
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
            <div>
              <div className="text-xs font-extrabold text-[#172554]">
                Show on Website Homepage
              </div>
              <div className="text-[11px] text-slate-500">
                Toggle whether visitors see this in &ldquo;What Our Customers Say&rdquo;.
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowOnHome((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                showOnHome
                  ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                  : "bg-slate-200 text-slate-600 border border-slate-300"
              }`}
            >
              {showOnHome ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>{showOnHome ? "Visible" : "Hidden"}</span>
            </button>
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
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold shadow-sm transition cursor-pointer disabled:opacity-60"
            >
              {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{editingReview ? "Save Changes" : "Publish Testimonial"}</span>
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
