"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  ExternalLink,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  FileText,
  Link2,
} from "lucide-react";
import toast from "react-hot-toast";
import { Input } from "@/components/ui/input";
import DeleteConfirmDialog from "@/components/shared/DeleteConfirmDialog";
import DynamicPageFormDialog from "./DynamicPageFormDialog";
import {
  IDynamicPage,
  useDeleteDynamicPageMutation,
  useGetAdminPagesQuery,
  useUpdateDynamicPageMutation,
} from "@/redux/features/cms/cmsApi";

export default function DynamicPagesTab() {
  const { data: pagesRes, isLoading } = useGetAdminPagesQuery();
  const [updatePage] = useUpdateDynamicPageMutation();
  const [deletePage, { isLoading: isDeleting }] = useDeleteDynamicPageMutation();

  const pages: IDynamicPage[] = pagesRes?.data || [];

  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPage, setEditingPage] = useState<IDynamicPage | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (!search.trim()) return pages;
    const q = search.toLowerCase();
    return pages.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        (p.eyebrow || "").toLowerCase().includes(q)
    );
  }, [pages, search]);

  const handleTogglePublish = async (page: IDynamicPage) => {
    try {
      await updatePage({ id: page.id, isPublished: !page.isPublished }).unwrap();
      toast.success(
        !page.isPublished ? `"${page.title}" published live!` : `"${page.title}" moved to draft.`
      );
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to update page status.");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteId) return;
    try {
      await deletePage(deleteId).unwrap();
      toast.success("Dynamic page deleted.");
      setDeleteId(null);
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to delete page.");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search dynamic pages by title or slug..."
            className="pl-9 h-10 text-xs"
          />
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingPage(null);
            setDialogOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold shadow-sm transition cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Create Dynamic Page</span>
        </button>
      </div>

      {isLoading ? (
        <div className="p-10 text-center text-xs font-semibold text-slate-400 bg-white rounded-2xl border border-slate-200/80">
          Loading dynamic pages...
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-10 text-center text-xs font-semibold text-slate-500 bg-white rounded-2xl border border-slate-200/80">
          No dynamic pages found. Click &ldquo;Create Dynamic Page&rdquo; to add one.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((page) => (
            <div
              key={page.id}
              className="bg-white rounded-2xl border border-slate-200/85 p-5 shadow-xs flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-purple-50 text-[#7C3AED] flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-extrabold text-[#172554] truncate">
                        {page.title}
                      </h3>
                      <p className="text-[11px] font-mono text-slate-500 truncate">
                        /pages/{page.slug}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border shrink-0 ${
                      page.isPublished
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-amber-50 text-amber-700 border-amber-200"
                    }`}
                  >
                    {page.isPublished ? "Published" : "Draft"}
                  </span>
                </div>

                {page.subtitle && (
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {page.subtitle}
                  </p>
                )}

                <div className="flex items-center gap-3 text-[11px] text-slate-500 pt-1">
                  <span className="inline-flex items-center gap-1">
                    <Link2 className="w-3.5 h-3.5 text-[#7C3AED]" />
                    <span>{page._count?.footerLinks || 0} Footer Tag(s)</span>
                  </span>
                  {page.isPublished && (
                    <Link
                      href={`/pages/${page.slug}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 text-[#7C3AED] font-semibold hover:underline"
                    >
                      <span>Preview Live</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleTogglePublish(page)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
                >
                  {page.isPublished ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{page.isPublished ? "Unpublish" : "Publish"}</span>
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingPage(page);
                      setDialogOpen(true);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-purple-50 hover:text-[#7C3AED] text-xs font-bold text-slate-700 transition cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteId(page.id)}
                    className="p-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                    aria-label="Delete page"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <DynamicPageFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editingPage={editingPage}
      />

      <DeleteConfirmDialog
        open={Boolean(deleteId)}
        onOpenChange={(open) => {
          if (!open) setDeleteId(null);
        }}
        title="Delete Dynamic Page?"
        description="This page will be permanently deleted. Any footer links tagged to it will be unlinked."
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
