"use client";

import React, { useState } from "react";
import {
  Plus, Pencil, Trash2, Eye, EyeOff, FileText, Link as LinkIcon, Check, X,
} from "lucide-react";
import toast from "react-hot-toast";
import { Input } from "@/components/ui/input";
import DeleteConfirmDialog from "@/components/shared/DeleteConfirmDialog";
import FooterLinkDialog from "./FooterLinkDialog";
import {
  IDynamicPage,
  IFooterLinkItem,
  IFooterSectionItem,
  useCreateFooterSectionMutation,
  useDeleteFooterLinkMutation,
  useDeleteFooterSectionMutation,
  useGetAdminFooterQuery,
  useGetAdminPagesQuery,
  useUpdateFooterSectionMutation,
} from "@/redux/features/cms/cmsApi";

export default function FooterManagerTab() {
  const { data: footerRes, isLoading } = useGetAdminFooterQuery();
  const { data: pagesRes } = useGetAdminPagesQuery();
  const [createSection, { isLoading: isCreatingSection }] = useCreateFooterSectionMutation();
  const [updateSection] = useUpdateFooterSectionMutation();
  const [deleteSection, { isLoading: isDeletingSection }] = useDeleteFooterSectionMutation();
  const [deleteLink] = useDeleteFooterLinkMutation();

  const sections: IFooterSectionItem[] = footerRes?.data || [];
  const pages: IDynamicPage[] = pagesRes?.data || [];

  const [newSectionTitle, setNewSectionTitle] = useState("");
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [editingSectionTitle, setEditingSectionTitle] = useState("");
  const [deleteSectionId, setDeleteSectionId] = useState<string | null>(null);

  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<IFooterSectionItem | null>(null);
  const [editingLink, setEditingLink] = useState<IFooterLinkItem | null>(null);

  const handleAddSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSectionTitle.trim()) return;
    try {
      await createSection({ title: newSectionTitle.trim() }).unwrap();
      toast.success(`Footer column "${newSectionTitle.trim()}" created!`);
      setNewSectionTitle("");
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to create column.");
    }
  };

  const handleSaveSectionTitle = async (id: string) => {
    if (!editingSectionTitle.trim()) return;
    try {
      await updateSection({ id, title: editingSectionTitle.trim() }).unwrap();
      toast.success("Footer column title updated!");
      setEditingSectionId(null);
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to update column.");
    }
  };

  const handleToggleSection = async (sec: IFooterSectionItem) => {
    try {
      await updateSection({ id: sec.id, isActive: !sec.isActive }).unwrap();
      toast.success(!sec.isActive ? "Column visible in footer." : "Column hidden from footer.");
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to update column.");
    }
  };

  const handleRemoveLink = async (id: string) => {
    try {
      await deleteLink(id).unwrap();
      toast.success("Link removed from footer.");
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to remove link.");
    }
  };

  const handleConfirmDeleteSection = async () => {
    if (!deleteSectionId) return;
    try {
      await deleteSection(deleteSectionId).unwrap();
      toast.success("Footer column deleted.");
      setDeleteSectionId(null);
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to delete column.");
    }
  };

  return (
    <div className="space-y-5">
      {/* Add New Footer Column Title */}
      <form
        onSubmit={handleAddSection}
        className="flex flex-col sm:flex-row sm:items-center gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs"
      >
        <div className="flex-1">
          <Input
            value={newSectionTitle}
            onChange={(e) => setNewSectionTitle(e.target.value)}
            placeholder="New Footer Column Title (e.g. Company, Legal, Support)..."
            className="h-10 text-xs"
          />
        </div>
        <button
          type="submit"
          disabled={isCreatingSection || !newSectionTitle.trim()}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold shadow-sm transition cursor-pointer disabled:opacity-50"
        >
          <Plus className="w-4 h-4" />
          <span>Add Footer Title</span>
        </button>
      </form>

      {isLoading ? (
        <div className="p-10 text-center text-xs font-semibold text-slate-400 bg-white rounded-2xl border border-slate-200/80">
          Loading footer layout...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {sections.map((sec) => (
            <div
              key={sec.id}
              className="bg-white rounded-2xl border border-slate-200/85 p-5 shadow-xs space-y-4"
            >
              {/* Column Title Header */}
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                {editingSectionId === sec.id ? (
                  <div className="flex items-center gap-1.5 flex-1">
                    <Input
                      value={editingSectionTitle}
                      onChange={(e) => setEditingSectionTitle(e.target.value)}
                      className="h-8 text-xs font-bold"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveSectionTitle(sec.id)}
                      className="p-1.5 rounded-lg bg-emerald-600 text-white cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingSectionId(null)}
                      className="p-1.5 rounded-lg bg-slate-200 text-slate-700 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#172554]">
                      {sec.title}
                    </h3>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        sec.isActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {sec.isActive ? "Active" : "Hidden"}
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleToggleSection(sec)}
                    className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
                    title={sec.isActive ? "Hide column" : "Show column"}
                  >
                    {sec.isActive ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSectionId(sec.id);
                      setEditingSectionTitle(sec.title);
                    }}
                    className="p-1.5 rounded-lg hover:bg-purple-50 text-slate-600 hover:text-[#7C3AED] cursor-pointer"
                    title="Rename column"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteSectionId(sec.id)}
                    className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-600 cursor-pointer"
                    title="Delete column"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Tagged Pages & Links under this Column Title */}
              <div className="space-y-2">
                {sec.links.length === 0 ? (
                  <p className="text-xs text-slate-400 italic py-2">
                    No pages or links tagged under this column yet.
                  </p>
                ) : (
                  sec.links.map((lnk) => (
                    <div
                      key={lnk.id}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/70"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {lnk.page ? (
                          <FileText className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />
                        ) : (
                          <LinkIcon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        )}
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#172554] truncate">
                            {lnk.label}
                          </div>
                          <div className="text-[10px] font-mono text-slate-500 truncate">
                            {lnk.page ? `/pages/${lnk.page.slug}` : lnk.customUrl}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveSection(sec);
                            setEditingLink(lnk);
                            setLinkModalOpen(true);
                          }}
                          className="p-1.5 rounded-lg hover:bg-white text-slate-600 hover:text-[#7C3AED] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveLink(lnk.id)}
                          className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setActiveSection(sec);
                  setEditingLink(null);
                  setLinkModalOpen(true);
                }}
                className="w-full py-2 rounded-xl border border-dashed border-purple-300 bg-purple-50/50 hover:bg-purple-50 text-[#7C3AED] text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tag Page / Link Under &ldquo;{sec.title}&rdquo;</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {activeSection && (
        <FooterLinkDialog
          open={linkModalOpen}
          onOpenChange={setLinkModalOpen}
          sectionId={activeSection.id}
          sectionTitle={activeSection.title}
          pages={pages}
          editingLink={editingLink}
        />
      )}
      <DeleteConfirmDialog
        open={Boolean(deleteSectionId)}
        onOpenChange={(open) => !open && setDeleteSectionId(null)}
        title="Delete Footer Column?"
        description="Deleting this footer column will also remove all links tagged inside it."
        isLoading={isDeletingSection}
        onConfirm={handleConfirmDeleteSection}
      />
    </div>
  );
}
