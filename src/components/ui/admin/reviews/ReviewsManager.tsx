"use client";

import React, { useMemo, useState } from "react";
import {
  Star,
  Plus,
  Search,
  Eye,
  EyeOff,
  Pencil,
  Trash2,
  MessageSquareQuote,
  CheckCircle2,
  Clock,
} from "lucide-react";
import toast from "react-hot-toast";
import { Input } from "@/components/ui/input";
import DeleteConfirmDialog from "@/components/shared/DeleteConfirmDialog";
import ReviewFormDialog from "./ReviewFormDialog";
import {
  IReview,
  useDeleteReviewMutation,
  useGetAdminReviewsQuery,
  useUpdateReviewMutation,
} from "@/redux/features/review/reviewApi";

type FilterStatus = "ALL" | "PUBLISHED" | "HIDDEN";

export default function ReviewsManager() {
  const { data: reviewsRes, isLoading } = useGetAdminReviewsQuery();
  const [updateReview] = useUpdateReviewMutation();
  const [deleteReview, { isLoading: isDeleting }] = useDeleteReviewMutation();

  const reviews: IReview[] = reviewsRes?.data || [];

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterStatus>("ALL");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingReview, setEditingReview] = useState<IReview | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const stats = useMemo(() => {
    const published = reviews.filter((r) => r.showOnHome !== false).length;
    const hidden = reviews.length - published;
    return { total: reviews.length, published, hidden };
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    return reviews.filter((rev) => {
      const isVisible = rev.showOnHome !== false;
      if (filter === "PUBLISHED" && !isVisible) return false;
      if (filter === "HIDDEN" && isVisible) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        rev.name.toLowerCase().includes(q) ||
        rev.comment.toLowerCase().includes(q) ||
        (rev.roleLabel || "").toLowerCase().includes(q)
      );
    });
  }, [reviews, filter, search]);

  const handleToggleVisibility = async (rev: IReview) => {
    const nextVisible = !(rev.showOnHome !== false);
    try {
      await updateReview({ id: rev.id, showOnHome: nextVisible }).unwrap();
      toast.success(
        nextVisible
          ? "Review is now visible on the homepage!"
          : "Review hidden from the homepage."
      );
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to update visibility.");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteReview(deleteId).unwrap();
      toast.success("Review deleted.");
      setDeleteId(null);
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to delete review.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#172554] tracking-tight">
            Customer Reviews &amp; Website Testimonials
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Approve user-submitted reviews, edit copy or role badges, and control which stories appear on the homepage.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingReview(null);
            setDialogOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold shadow-sm transition cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Testimonial</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-[#7C3AED] flex items-center justify-center">
            <MessageSquareQuote className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-extrabold text-[#172554]">{stats.total}</div>
            <div className="text-xs text-slate-500 font-medium">Total Reviews</div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-extrabold text-emerald-700">{stats.published}</div>
            <div className="text-xs text-slate-500 font-medium">Showing on Website</div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-extrabold text-amber-700">{stats.hidden}</div>
            <div className="text-xs text-slate-500 font-medium">Pending / Hidden</div>
          </div>
        </div>
      </div>

      {/* Search & Status Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer name, role, or comment..."
            className="pl-9 h-10 text-xs"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {(["ALL", "PUBLISHED", "HIDDEN"] as FilterStatus[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                filter === tab
                  ? "bg-[#172554] text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {tab === "ALL" ? "All" : tab === "PUBLISHED" ? "On Website" : "Pending / Hidden"}
            </button>
          ))}
        </div>
      </div>

      {/* Reviews List */}
      {isLoading ? (
        <div className="p-10 text-center text-xs font-semibold text-slate-400 bg-white rounded-2xl border border-slate-200/80">
          Loading customer reviews...
        </div>
      ) : filteredReviews.length === 0 ? (
        <div className="p-10 text-center text-xs font-semibold text-slate-500 bg-white rounded-2xl border border-slate-200/80">
          No reviews match your filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredReviews.map((rev) => {
            const isVisible = rev.showOnHome !== false;
            return (
              <div
                key={rev.id}
                className="bg-white rounded-2xl border border-slate-200/85 p-5 shadow-xs flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-extrabold text-[#172554]">{rev.name}</h3>
                      <p className="text-[11px] font-medium text-slate-500">
                        {rev.roleLabel || "Verified Client"}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${
                        isVisible
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-amber-50 text-amber-700 border-amber-200"
                      }`}
                    >
                      {isVisible ? "Showing on Home" : "Hidden / Pending"}
                    </span>
                  </div>

                  <div className="flex items-center gap-0.5">
                    {[...Array(Math.min(5, Math.max(1, rev.rating || 5)))].map((_, idx) => (
                      <Star
                        key={idx}
                        className="w-3.5 h-3.5 text-[#F5B942] fill-[#F5B942]"
                      />
                    ))}
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleVisibility(rev)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                      isVisible
                        ? "bg-slate-100 hover:bg-slate-200 text-slate-700"
                        : "bg-emerald-600 hover:bg-emerald-700 text-white"
                    }`}
                  >
                    {isVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{isVisible ? "Hide from Website" : "Show on Website"}</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingReview(rev);
                        setDialogOpen(true);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-purple-50 hover:text-[#7C3AED] text-xs font-bold text-slate-700 transition cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteId(rev.id)}
                      className="p-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                      aria-label="Delete review"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ReviewFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editingReview={editingReview}
      />

      <DeleteConfirmDialog
        open={Boolean(deleteId)}
        onOpenChange={(open) => {
          if (!open) setDeleteId(null);
        }}
        title="Delete Customer Review?"
        description="This review will be permanently removed from the database."
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
