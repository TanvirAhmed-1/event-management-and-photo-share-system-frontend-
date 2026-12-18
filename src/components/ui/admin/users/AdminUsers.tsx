"use client";

import React, { useState } from "react";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import { setUsersFilter } from "@/redux/features/admin/adminSlice";
import {
  useGetAllUsersAdminQuery,
  useToggleUserActiveAdminMutation,
  useUpdateUserPackageAdminMutation,
  useUpdateUserRoleAdminMutation,
} from "@/redux/features/user/userApi";
import { useGetAllPackagesQuery } from "@/redux/features/package/packageApi";
import { Users, Search, CheckCircle, XCircle, ShieldPlus, Download } from "lucide-react";
import { exportRowsToCsv } from "@/lib/csvExport";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import TablePagination, { paginateItems } from "@/components/shared/TablePagination";
import CreateAdminDialog from "./CreateAdminDialog";
import UserRoleSelect from "./UserRoleSelect";
import toast from "react-hot-toast";

export default function AdminUsers() {
  const { user: currentUser } = useAppSelector((state) => state.auth);
  const { data: usersRes, isLoading, refetch } = useGetAllUsersAdminQuery(undefined);
  const { data: packagesRes } = useGetAllPackagesQuery(undefined);
  const [toggleActive] = useToggleUserActiveAdminMutation();
  const [updatePackage] = useUpdateUserPackageAdminMutation();
  const [updateUserRole] = useUpdateUserRoleAdminMutation();

  const [roleFilter, setRoleFilter] = useState<"ALL" | "ADMINS" | "USERS">("ALL");
  const [createAdminOpen, setCreateAdminOpen] = useState(false);

  const dispatch = useAppDispatch();
  const { search, page: currentPage } = useAppSelector(
    (state) => state.admin.usersFilter
  );
  const setSearch = (val: string) =>
    dispatch(setUsersFilter({ search: val, page: 1 }));
  const setCurrentPage = (page: number) =>
    dispatch(setUsersFilter({ page }));

  const users = usersRes?.data || [];
  const packages = packagesRes?.data || [];

  const handleToggle = async (userId: string, name: string) => {
    try {
      const res = await toggleActive(userId).unwrap();
      toast.success(
        `${name}'s status updated to ${res.data.isActive ? "ACTIVE" : "INACTIVE"}`
      );
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to toggle user status");
    }
  };

  const handlePackageChange = async (userId: string, packageId: string) => {
    try {
      await updatePackage({ id: userId, packageId }).unwrap();
      toast.success("User storage plan updated successfully!");
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to update package");
    }
  };

  const handleRoleChange = async (
    userId: string,
    name: string,
    role: "USER" | "VENDOR" | "ADMIN" | "SUPER_ADMIN"
  ) => {
    try {
      await updateUserRole({ id: userId, role }).unwrap();
      toast.success(`Updated ${name}'s role to ${role}!`);
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to update user role");
    }
  };

  const filtered = users.filter((u: any) => {
    const isAdminAccount = u.role === "SUPER_ADMIN" || u.role === "ADMIN";
    if (roleFilter === "ADMINS" && !isAdminAccount) return false;
    if (roleFilter === "USERS" && isAdminAccount) return false;

    const q = search.toLowerCase();
    return (
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.phone?.toLowerCase().includes(q)
    );
  });

  const { paginatedItems: paginatedUsers, safePage } = paginateItems(
    filtered,
    currentPage
  );

  const isActorSuperAdmin = currentUser?.role === "SUPER_ADMIN";

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-[#172554] flex items-center gap-2">
            <Users className="w-5 h-5 text-[#7C3AED]" />
            Users, Organizers &amp; Admin Team
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Create Admin accounts, manage roles, assign storage plans, and toggle access.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              type="text"
              placeholder="Search name, email, phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9 text-xs bg-slate-50 w-60"
            />
          </div>

          <button
            type="button"
            onClick={() => exportRowsToCsv("eventora-users.csv", ["Name", "Email", "Phone", "Role", "Active"], filtered.map((u: any) => [u.name, u.email, u.phone, u.role, u.isActive ? "Active" : "Inactive"]))}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[#172554] text-xs font-bold transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#7C3AED]" />
            <span>CSV</span>
          </button>

          {isActorSuperAdmin && (
            <button
              type="button"
              onClick={() => setCreateAdminOpen(true)}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-extrabold shadow-xs transition cursor-pointer"
            >
              <ShieldPlus className="w-4 h-4" />
              <span>Create Admin</span>
            </button>
          )}
        </div>
      </div>

      {/* Role Filter Pills */}
      <div className="flex flex-wrap items-center gap-1.5">
        {[
          { id: "ALL", label: `All Accounts (${users.length})` },
          {
            id: "ADMINS",
            label: `Admins (${users.filter((u: any) => u.role === "SUPER_ADMIN" || u.role === "ADMIN").length})`,
          },
          {
            id: "USERS",
            label: `Hosts & Customers (${users.filter((u: any) => u.role !== "SUPER_ADMIN" && u.role !== "ADMIN").length})`,
          },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setRoleFilter(tab.id as any);
              setCurrentPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
              roleFilter === tab.id
                ? "bg-[#172554] text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="py-12 text-center text-xs text-slate-400">Loading users...</div>
      ) : filtered.length === 0 ? (
        <div className="py-12 text-center text-xs text-slate-400">No users found.</div>
      ) : (
        <>
          <div className="rounded-xl border border-slate-200/80 overflow-x-auto">
            <Table className="text-xs">
              <TableHeader className="bg-slate-50/90">
                <TableRow className="hover:bg-slate-50/90">
                  <TableHead>User</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Assigned Plan</TableHead>
                  <TableHead>Storage Usage</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedUsers.map((u: any) => {
                  const isSelf = u.id === currentUser?.id;
                  const roleLocked = isSelf || !isActorSuperAdmin;
                  return (
                    <TableRow key={u.id}>
                      <TableCell className="py-3">
                        <div className="font-bold text-[#172554]">
                          {u.name}
                          {isSelf && (
                            <span className="ml-1.5 text-[10px] font-extrabold text-[#7C3AED]">
                              (You)
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">{u.email}</div>
                      </TableCell>
                      <TableCell className="py-3 text-slate-600 font-mono">{u.phone}</TableCell>
                      <TableCell className="py-3">
                        <UserRoleSelect
                          role={u.role}
                          roleLocked={roleLocked}
                          isActorSuperAdmin={isActorSuperAdmin}
                          onChange={(val) => handleRoleChange(u.id, u.name, val)}
                        />
                      </TableCell>
                      <TableCell className="py-3">
                        <Select
                          value={u.packageId || "none"}
                          onValueChange={(val) =>
                            handlePackageChange(u.id, val === "none" ? "" : val)
                          }
                          className="w-44"
                        >
                          <SelectTrigger className="h-8 text-xs">
                            <SelectValue placeholder="No Active Plan" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">No Active Plan</SelectItem>
                            {packages.map((pkg: any) => (
                              <SelectItem key={pkg.id} value={pkg.id}>
                                {pkg.name} (
                                {pkg.storageLimitMB >= 1000
                                  ? `${(pkg.storageLimitMB / 1000).toFixed(0)} GB`
                                  : `${pkg.storageLimitMB} MB`}
                                )
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="py-3 font-mono text-[11px] text-slate-600">
                        {(u.usedStorageMB || 0).toFixed(1)} MB /{" "}
                        {u.package?.storageLimitMB ? `${u.package.storageLimitMB} MB` : "—"}
                      </TableCell>
                      <TableCell className="py-3 text-right">
                        <button
                          onClick={() => handleToggle(u.id, u.name)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer ${
                            u.isActive
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-red-50 text-red-700 border border-red-200"
                          }`}
                        >
                          {u.isActive ? (
                            <CheckCircle className="w-3 h-3" />
                          ) : (
                            <XCircle className="w-3 h-3" />
                          )}
                          <span>{u.isActive ? "ACTIVE" : "INACTIVE"}</span>
                        </button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
          <div className="mt-4">
            <TablePagination
              currentPage={safePage}
              totalItems={filtered.length}
              onPageChange={setCurrentPage}
            />
          </div>
        </>
      )}

      <CreateAdminDialog
        open={createAdminOpen}
        onOpenChange={setCreateAdminOpen}
        actorRole={currentUser?.role}
      />
    </div>
  );
}
