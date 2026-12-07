"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Edit3, Trash2, ExternalLink, Clock, ImageIcon } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import TablePagination, { paginateItems } from "@/components/shared/TablePagination";

interface BlogsTableProps {
  isLoading: boolean;
  blogs: any[];
  currentPage: number;
  onPageChange: (page: number) => void;
  onTogglePublish: (id: string) => void;
  onEdit: (blog: any) => void;
  onDelete: (id: string, title: string) => void;
}

export default function BlogsTable({
  isLoading,
  blogs,
  currentPage,
  onPageChange,
  onTogglePublish,
  onEdit,
  onDelete,
}: BlogsTableProps) {
  const { paginatedItems: paginatedBlogs, safePage } = paginateItems(
    blogs,
    currentPage
  );

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-16 rounded-xl bg-slate-100 animate-pulse motion-preset-fade"
          />
        ))}
      </div>
    );
  }

  if (blogs.length === 0) {
    return (
      <div className="py-12 text-center text-xs text-slate-400">
        No blog articles yet. Click &ldquo;Write Article&rdquo; to create one with TipTap.
      </div>
    );
  }

  return (
    <>
      <div className="rounded-xl border border-slate-200/80 overflow-hidden">
        <Table className="text-xs">
          <TableHeader className="bg-slate-50/90">
            <TableRow className="hover:bg-slate-50/90">
              <TableHead>Cover</TableHead>
              <TableHead>Title &amp; Slug</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Read Time</TableHead>
              <TableHead>Published</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedBlogs.map((b: any) => (
              <TableRow key={b.id}>
                <TableCell className="py-2.5">
                  <div className="relative w-14 h-10 rounded-lg overflow-hidden bg-slate-100 border border-slate-200">
                    {b.coverImage ? (
                      <Image
                        src={b.coverImage}
                        alt={b.title}
                        fill
                        className="object-cover"
                        sizes="56px"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400">
                        <ImageIcon className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell className="py-3">
                  <div className="font-bold text-[#172554] line-clamp-1">{b.title}</div>
                  <div className="text-[11px] font-mono text-slate-400">/blog/{b.slug}</div>
                </TableCell>
                <TableCell className="py-3">
                  <span className="px-2.5 py-1 rounded-full bg-purple-50 text-[#7C3AED] font-semibold text-[11px]">
                    {b.category}
                  </span>
                </TableCell>
                <TableCell className="py-3 text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {b.readingTimeMin || 3} min
                  </span>
                </TableCell>
                <TableCell className="py-3">
                  <Switch
                    checked={Boolean(b.isPublished)}
                    onCheckedChange={() => onTogglePublish(b.id)}
                  />
                </TableCell>
                <TableCell className="py-3 text-right">
                  <div className="inline-flex items-center gap-1">
                    <Link
                      href={`/blog/${b.slug}`}
                      target="_blank"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-[#7C3AED] hover:bg-purple-50 transition"
                      title="View live post"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Link>
                    <button
                      onClick={() => onEdit(b)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition"
                      title="Edit with TipTap"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDelete(b.id, b.title)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <div className="mt-4">
        <TablePagination
          currentPage={safePage}
          totalItems={blogs.length}
          onPageChange={onPageChange}
        />
      </div>
    </>
  );
}
