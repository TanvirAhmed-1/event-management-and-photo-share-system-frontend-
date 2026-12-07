"use client";

import React, { useState } from "react";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import { setBlogsFilter } from "@/redux/features/admin/adminSlice";
import {
  useGetAllBlogsQuery,
  useCreateBlogMutation,
  useUpdateBlogMutation,
  useTogglePublishBlogMutation,
  useDeleteBlogMutation,
} from "@/redux/features/blog/blogApi";
import { BookOpen, Plus, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import DeleteConfirmDialog from "@/components/shared/DeleteConfirmDialog";
import toast from "react-hot-toast";
import BlogsTable from "./BlogsTable";
import BlogEditorSheet, { BlogFormState } from "./BlogEditorSheet";

const INITIAL_FORM: BlogFormState = {
  title: "",
  slug: "",
  category: "Event Planning",
  coverImage: "",
  excerpt: "",
  content: "",
  tagsText: "",
  metaTitle: "",
  metaDescription: "",
  isPublished: true,
};

export default function AdminBlogs() {
  const { data: res, isLoading, refetch } = useGetAllBlogsQuery({ includeDrafts: true });
  const [createBlog, { isLoading: isCreating }] = useCreateBlogMutation();
  const [updateBlog, { isLoading: isUpdating }] = useUpdateBlogMutation();
  const [togglePublish] = useTogglePublishBlogMutation();
  const [deleteBlog] = useDeleteBlogMutation();

  const dispatch = useAppDispatch();
  const { search, page: currentPage } = useAppSelector(
    (state) => state.admin.blogsFilter
  );
  const setSearch = (val: string) =>
    dispatch(setBlogsFilter({ search: val, page: 1 }));
  const setCurrentPage = (page: number) =>
    dispatch(setBlogsFilter({ page }));

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [form, setForm] = useState<BlogFormState>(INITIAL_FORM);

  const blogs = res?.data || [];

  const resetForm = () => {
    setEditingId(null);
    setForm(INITIAL_FORM);
  };

  const openCreate = () => {
    resetForm();
    setSheetOpen(true);
  };

  const openEdit = (b: any) => {
    setEditingId(b.id);
    setForm({
      title: b.title || "",
      slug: b.slug || "",
      category: b.category || "Event Planning",
      coverImage: b.coverImage || "",
      excerpt: b.excerpt || "",
      content: b.content || "",
      tagsText: Array.isArray(b.tags) ? b.tags.join(", ") : "",
      metaTitle: b.metaTitle || "",
      metaDescription: b.metaDescription || "",
      isPublished: Boolean(b.isPublished),
    });
    setSheetOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim() || form.content === "<p></p>") {
      toast.error("Please provide a title and article content.");
      return;
    }

    const payload = {
      title: form.title.trim(),
      slug: form.slug.trim() || undefined,
      category: form.category,
      coverImage: form.coverImage.trim() || undefined,
      excerpt: form.excerpt.trim() || undefined,
      content: form.content,
      tags: form.tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      metaTitle: form.metaTitle.trim() || form.title.trim(),
      metaDescription: form.metaDescription.trim() || form.excerpt.trim() || undefined,
      isPublished: form.isPublished,
    };

    try {
      if (editingId) {
        await updateBlog({ id: editingId, data: payload }).unwrap();
        toast.success("Blog article updated!");
      } else {
        await createBlog(payload).unwrap();
        toast.success("Blog article published!");
      }
      setSheetOpen(false);
      resetForm();
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to save blog article");
    }
  };

  const handleToggle = async (id: string) => {
    try {
      const result = await togglePublish(id).unwrap();
      toast.success(result?.message || "Updated status!");
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to toggle publish state");
    }
  };

  const handleDelete = (id: string, itemTitle: string) => {
    setDeleteTarget({ id, title: itemTitle });
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteBlog(deleteTarget.id).unwrap();
      toast.success("Blog article deleted");
      setDeleteTarget(null);
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to delete blog article");
    } finally {
      setIsDeleting(false);
    }
  };

  const filtered = blogs.filter(
    (b: any) =>
      b.title?.toLowerCase().includes(search.toLowerCase()) ||
      b.category?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-lg font-bold text-[#172554] flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#7C3AED]" />
            SEO Blog &amp; Editorial Studio (TipTap)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Write rich SEO articles for Eventora using the TipTap WYSIWYG editor.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              type="text"
              placeholder="Search articles..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9 text-xs bg-slate-50 w-56"
            />
          </div>

          <button
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold shadow-xs transition"
          >
            <Plus className="w-4 h-4" />
            <span>Write Article</span>
          </button>
        </div>
      </div>

      <BlogsTable
        isLoading={isLoading}
        blogs={filtered}
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        onTogglePublish={handleToggle}
        onEdit={openEdit}
        onDelete={handleDelete}
      />

      <BlogEditorSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        editingId={editingId}
        form={form}
        onChangeForm={setForm}
        isSaving={isCreating || isUpdating}
        onSubmit={handleSubmit}
      />

      <DeleteConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Blog Article?"
        description={`Are you sure you want to delete "${deleteTarget?.title || ""}"? This action cannot be undone.`}
        isLoading={isDeleting}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
