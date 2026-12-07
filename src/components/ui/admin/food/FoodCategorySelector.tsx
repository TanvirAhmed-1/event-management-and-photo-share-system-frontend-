"use client";

import React, { useState } from "react";
import { FolderPlus } from "lucide-react";
import { useCreateFoodCategoryMutation } from "@/redux/features/food/foodApi";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import toast from "react-hot-toast";

interface FoodCategorySelectorProps {
  categoryId: string;
  onCategoryChange: (id: string) => void;
  categories: { id: string; name: string }[];
  onCategoryCreated: () => Promise<unknown>;
  showNewCategory: boolean;
  onToggleNewCategory: () => void;
  onCloseNewCategory: () => void;
}

export default function FoodCategorySelector({
  categoryId,
  onCategoryChange,
  categories,
  onCategoryCreated,
  showNewCategory,
  onToggleNewCategory,
  onCloseNewCategory,
}: FoodCategorySelectorProps) {
  const [newCategoryName, setNewCategoryName] = useState("");
  const [createCategory, { isLoading: isCreatingCategory }] =
    useCreateFoodCategoryMutation();

  const handleCreateQuickCategory = async () => {
    const trimmed = newCategoryName.trim();
    if (trimmed.length < 2) {
      toast.error("Category name must be at least 2 characters.");
      return;
    }
    try {
      const res = await createCategory({ name: trimmed }).unwrap();
      toast.success(`Category "${trimmed}" created!`);
      setNewCategoryName("");
      onCloseNewCategory();
      await onCategoryCreated();
      if (res?.data?.id) {
        onCategoryChange(res.data.id);
      }
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to create category");
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <Label className="text-xs">Category *</Label>
        <button
          type="button"
          onClick={onToggleNewCategory}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#7C3AED] hover:underline"
        >
          <FolderPlus className="w-3 h-3" />
          <span>{showNewCategory ? "Cancel" : "+ New Category"}</span>
        </button>
      </div>

      {showNewCategory && (
        <div className="flex items-center gap-2 p-2.5 rounded-xl bg-violet-50/70 border border-violet-200">
          <Input
            type="text"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            placeholder="New food category name..."
            className="h-8 text-xs bg-white"
          />
          <button
            type="button"
            onClick={handleCreateQuickCategory}
            disabled={isCreatingCategory}
            className="px-3 h-8 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold shrink-0 disabled:opacity-50"
          >
            {isCreatingCategory ? "..." : "Create"}
          </button>
        </div>
      )}

      <Select value={categoryId} onValueChange={onCategoryChange}>
        <SelectTrigger className="h-9 text-xs">
          <SelectValue placeholder="Select category..." />
        </SelectTrigger>
        <SelectContent>
          {categories.map((c) => (
            <SelectItem key={c.id} value={c.id}>
              {c.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
