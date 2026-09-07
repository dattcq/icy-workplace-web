"use client";

import { useState, useEffect } from "react";
import type { Profile, UserRole } from "@/types/database";
import { formatVND } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  Search,
  Filter,
  ShieldCheck,
  UserCheck,
  Globe,
  DollarSign,
  Edit2,
  Check,
  UserPlus,
  FileSpreadsheet,
  Trash2,
} from "lucide-react";
import {
  getStaffListServer,
  updateStaffServer,
  deleteStaffServer,
} from "../actions/staff-actions";
import { AddStaffModal } from "./add-staff-modal";
import { EditStaffModal } from "./edit-staff-modal";
import { ImportStaffModal } from "./import-staff-modal";

interface StaffListTableProps {
  currentAdminProfile?: Profile | null;
}

export function StaffListTable({ currentAdminProfile }: StaffListTableProps) {
  const [staffList, setStaffList] = useState<Profile[]>([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("ALL");

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<Profile | null>(null);

  const loadStaff = async () => {
    const list = await getStaffListServer();
    setStaffList(list);
  };

  useEffect(() => {
    loadStaff();
  }, []);

  const filteredStaff = staffList.filter((staff) => {
    const cleanSearch = search.trim().toLowerCase();
    const matchesSearch =
      !cleanSearch ||
      staff.full_name.toLowerCase().includes(cleanSearch) ||
      staff.email.toLowerCase().includes(cleanSearch) ||
      (staff.phone && staff.phone.includes(cleanSearch));
    const matchesRole = roleFilter === "ALL" || staff.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const totalAdmin = staffList.filter((s) => s.role === "ADMIN").length;
  const totalOffline = staffList.filter((s) => s.role === "STAFF_OFFLINE").length;
  const totalOnline = staffList.filter((s) => s.role === "STAFF_ONLINE").length;

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case "ADMIN":
        return (
          <span className="inline-flex items-center whitespace-nowrap gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#694E96]/10 text-[#694E96] dark:text-[#A78EC6] border border-[#694E96]/20 w-fit">
            <ShieldCheck className="w-3 h-3" />
            Quản trị viên
          </span>
        );
      case "STAFF_OFFLINE":
        return (
          <span className="inline-flex items-center whitespace-nowrap gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#F5BA41]/10 text-[#996500] dark:text-[#F5BA41] border border-[#F5BA41]/20 w-fit">
            <UserCheck className="w-3 h-3" />
            NV Văn Phòng
          </span>
        );
      case "STAFF_ONLINE":
        return (
          <span className="inline-flex items-center whitespace-nowrap gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800/40 w-fit">
            <Globe className="w-3 h-3" />
            NV Từ Xa
          </span>
        );
    }
  };

  const handleOpenEdit = (staff: Profile) => {
    setEditingStaff(staff);
  };

  const handleDeleteStaff = async (staff: Profile) => {
    if (
      !confirm(
        `Bạn có chắc chắn muốn xóa nhân viên "${staff.full_name}" (${staff.phone || staff.email}) khỏi hệ thống?`
      )
    ) {
      return;
    }

    try {
      const res = await deleteStaffServer(staff.id);
      if (res.success) {
        toast.success(res.message);
        await loadStaff();
      } else {
        toast.error(res.message);
      }
    } catch {
      toast.error("Đã xảy ra lỗi khi xóa nhân viên.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl border border-gray-200 dark:border-[#2C2C2C] p-4 shadow-sm">
          <p className="text-xs text-gray-500 dark:text-gray-400">Tổng nhân sự</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
            {staffList.length}
          </p>
        </div>
        <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl border border-gray-200 dark:border-[#2C2C2C] p-4 shadow-sm">
          <p className="text-xs text-gray-500 dark:text-gray-400">Quản trị viên</p>
          <p className="text-2xl font-bold text-[#694E96] dark:text-[#A78EC6] mt-1">
            {totalAdmin}
          </p>
        </div>
        <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl border border-gray-200 dark:border-[#2C2C2C] p-4 shadow-sm">
          <p className="text-xs text-gray-500 dark:text-gray-400">NV Văn phòng (Chấm công)</p>
          <p className="text-2xl font-bold text-[#F5BA41] mt-1">
            {totalOffline}
          </p>
        </div>
        <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl border border-gray-200 dark:border-[#2C2C2C] p-4 shadow-sm">
          <p className="text-xs text-gray-500 dark:text-gray-400">NV Từ xa (Khoán KPI)</p>
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">
            {totalOnline}
          </p>
        </div>
      </div>

      {/* Action and Filter Bar */}
      <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl border border-gray-200 dark:border-[#2C2C2C] p-4 shadow-sm flex flex-col lg:flex-row items-center justify-between gap-4">
        {/* Left: Search & Role Filter */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Tìm theo tên, email, SĐT..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-10 pl-9 pr-3 rounded-xl border border-gray-200 dark:border-[#2E2E34] bg-gray-50/50 dark:bg-[#141418] text-xs sm:text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#694E96] transition"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-gray-400 shrink-0" />
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="h-10 px-3 rounded-xl border border-gray-200 dark:border-[#2E2E34] bg-gray-50/50 dark:bg-[#141418] text-xs sm:text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#694E96] transition w-full sm:w-auto"
            >
              <option value="ALL">Tất cả vai trò</option>
              <option value="ADMIN">Quản trị viên (Admin)</option>
              <option value="STAFF_OFFLINE">Nhân viên Văn phòng</option>
              <option value="STAFF_ONLINE">Nhân viên Từ xa (Online)</option>
            </select>
          </div>
        </div>

        {/* Right: Action Buttons (Import, Thêm mới) */}
        <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto justify-end">
          {/* Nút 1: Import Excel (Bên trong modal đã tích hợp nút tải file mẫu chuẩn) */}
          <Button
            type="button"
            variant="outline"
            onClick={() => setIsImportModalOpen(true)}
            className="h-10 rounded-xl border border-emerald-400/80 dark:border-emerald-700 text-emerald-700 dark:text-emerald-400 bg-emerald-50/40 dark:bg-emerald-950/20 hover:bg-emerald-100/70 dark:hover:bg-emerald-900/40 hover:text-emerald-800 dark:hover:text-emerald-200 text-xs px-4 flex items-center gap-1.5 transition font-semibold"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Import Excel</span>
          </Button>

          {/* Nút 2: Thêm trực tiếp trên web (only admin) */}
          <Button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="h-10 rounded-xl bg-[#694E96] hover:bg-[#543C7A] text-white text-xs px-4 flex items-center gap-1.5 shadow-sm transition font-semibold"
          >
            <UserPlus className="w-4 h-4" />
            <span>Thêm Nhân Viên</span>
          </Button>
        </div>
      </div>

      {/* Staff Table */}
      <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl border border-gray-200 dark:border-[#2C2C2C] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-gray-50 dark:bg-[#141414] border-b border-gray-200 dark:border-[#2C2C2C] text-gray-600 dark:text-gray-400 font-semibold">
              <tr>
                <th className="py-3.5 px-4 whitespace-nowrap">Họ và Tên</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Vai Trò</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Giới Tính</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Số Điện Thoại (Username)</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Mức Lương Giờ</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Trạng Thái</th>
                <th className="py-3.5 px-4 whitespace-nowrap text-right">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-[#262626]">
              {filteredStaff.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-gray-500">
                    Không tìm thấy nhân sự phù hợp với điều kiện tìm kiếm.
                  </td>
                </tr>
              ) : (
                filteredStaff.map((staff) => {
                  const isSelf = currentAdminProfile && staff.id === currentAdminProfile.id;

                  return (
                    <tr
                      key={staff.id}
                      className="hover:bg-gray-50/50 dark:hover:bg-[#202020]/50 transition"
                    >
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-gray-900 dark:text-white">
                              {staff.full_name}
                            </p>
                            {isSelf && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#694E96]/15 text-[#694E96] dark:text-[#C5B3E6]">
                                Bạn
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-400">{staff.email}</p>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">{getRoleBadge(staff.role)}</td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {staff.gender ? (
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${
                              staff.gender.toLowerCase() === "nam"
                                ? "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800/50"
                                : staff.gender.toLowerCase() === "nữ"
                                ? "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/50"
                                : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700"
                            }`}
                          >
                            {staff.gender}
                          </span>
                        ) : (
                          <span className="text-xs text-gray-400 italic">--</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-gray-600 dark:text-gray-300 font-mono whitespace-nowrap">
                        {staff.phone || "Chưa cập nhật"}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-gray-900 dark:text-white whitespace-nowrap">
                        {staff.role === "STAFF_ONLINE" ? (
                          <span className="text-xs text-gray-400 font-normal">
                            Khoán SP (KPI)
                          </span>
                        ) : staff.hourly_rate > 0 ? (
                          <span>{formatVND(staff.hourly_rate)}/h</span>
                        ) : (
                          <span className="text-xs text-gray-400 font-normal">
                            0 đ/h
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {staff.status === "ACTIVE" ? (
                          <span className="inline-flex items-center whitespace-nowrap px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40">
                            Đang hoạt động
                          </span>
                        ) : (
                          /* Trạng thái Ngừng hoạt động: hiển thị màu đỏ theo yêu cầu */
                          <span className="inline-flex items-center whitespace-nowrap px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800/40">
                            Ngừng hoạt động
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-right">
                        {/* Admin không có thao tác chỉnh sửa chính bản thân mình */}
                        {isSelf ? (
                          <span className="text-xs text-gray-400 italic pr-2">
                            Tài khoản hiện tại
                          </span>
                        ) : (
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleOpenEdit(staff)}
                              className="h-8 px-2 text-gray-600 hover:text-[#694E96] dark:text-gray-400 dark:hover:text-[#A78EC6]"
                              title="Chỉnh sửa nhân viên"
                            >
                              <Edit2 className="w-3.5 h-3.5 mr-1" />
                              Sửa
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDeleteStaff(staff)}
                              className="h-8 px-2 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30"
                              title="Xóa nhân viên khỏi hệ thống"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Chỉnh Sửa Hồ Sơ Nhân Viên */}
      <EditStaffModal
        isOpen={!!editingStaff}
        staff={editingStaff}
        onClose={() => setEditingStaff(null)}
        onSuccess={() => loadStaff()}
        existingPhones={staffList.map((s) => s.phone || "").filter(Boolean)}
      />

      {/* Modal Thêm Nhân Viên Mới (Thêm từng người một) */}
      <AddStaffModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={() => loadStaff()}
        existingPhones={staffList.map((s) => s.phone || "").filter(Boolean)}
      />

      {/* Modal Import Excel */}
      <ImportStaffModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onSuccess={() => loadStaff()}
        existingPhones={staffList.map((s) => s.phone || "").filter(Boolean)}
      />
    </div>
  );
}
