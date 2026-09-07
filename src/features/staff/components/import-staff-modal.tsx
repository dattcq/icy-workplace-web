"use client";

import { useState, useRef } from "react";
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
  FileSpreadsheet,
  Download,
  Upload,
  CheckCircle2,
  AlertCircle,
  FileCheck,
  X,
  KeyRound,
} from "lucide-react";
import {
  downloadStaffTemplateExcel,
  parseStaffExcelFile,
  type ImportedStaffItem,
} from "../utils/excel-helper";
import { importStaffBatchServer } from "../actions/staff-actions";
import { formatVND } from "@/lib/utils";

interface ImportStaffModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  existingPhones?: string[];
}

export function ImportStaffModal({
  isOpen,
  onClose,
  onSuccess,
  existingPhones = [],
}: ImportStaffModalProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [validList, setValidList] = useState<ImportedStaffItem[]>([]);
  const [invalidList, setInvalidList] = useState<
    { rowIndex: number; fullName: string; phone: string; reason: string }[]
  >([]);
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith(".xlsx") && !file.name.endsWith(".xls")) {
      toast.error("Vui lòng chọn file định dạng Excel (.xlsx hoặc .xls).");
      return;
    }

    setSelectedFile(file);
    setIsParsing(true);
    try {
      const result = await parseStaffExcelFile(file, existingPhones);
      setValidList(result.validList);
      setInvalidList(result.invalidList);

      if (result.validList.length === 0 && result.invalidList.length === 0) {
        toast.warning("File Excel không có dữ liệu nhân viên hợp lệ.");
      } else {
        toast.info(
          `Đã đọc ${result.totalRows} dòng: ${result.validList.length} hợp lệ, ${result.invalidList.length} lỗi.`
        );
      }
    } catch {
      toast.error("Không thể đọc nội dung file Excel. Vui lòng kiểm tra lại định dạng file.");
    } finally {
      setIsParsing(false);
    }
  };

  const handleConfirmImport = async () => {
    if (validList.length === 0) {
      toast.error("Không có nhân viên hợp lệ để import.");
      return;
    }

    setIsImporting(true);
    try {
      const res = await importStaffBatchServer(validList);
      if (res.success) {
        toast.success(res.message, {
          description: "Tài khoản các nhân viên đã được tạo: Username = SĐT, Mật khẩu = icy@<SĐT>",
          duration: 6000,
        });
        handleReset();
        onSuccess();
        onClose();
      } else {
        toast.error(res.message);
      }
    } catch {
      toast.error("Đã xảy ra lỗi khi import. Vui lòng thử lại.");
    } finally {
      setIsImporting(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setValidList([]);
    setInvalidList([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl bg-white dark:bg-[#1C1C1C] border border-gray-200 dark:border-[#2C2C2C] text-gray-900 dark:text-white p-6 rounded-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
            <FileSpreadsheet className="w-5 h-5" />
            <DialogTitle className="text-lg font-bold">Import Danh Sách Nhân Viên Từ Excel</DialogTitle>
          </div>
          <DialogDescription className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Tải lên file Excel để tạo hàng loạt hồ sơ nhân viên và cấp tài khoản đăng nhập tự động.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          {/* Hướng dẫn & Nút tải mẫu */}
          <div className="p-4 rounded-2xl bg-gray-50 dark:bg-[#141418] border border-gray-200 dark:border-[#2A2A30] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
            <div className="space-y-1">
              <p className="font-semibold text-gray-900 dark:text-white">
                Chưa có file Excel đúng định dạng chuẩn?
              </p>
              <p className="text-gray-500 dark:text-gray-400 text-[11px]">
                Sử dụng file mẫu có sẵn cấu trúc: Họ tên (*), SĐT (*), Vai trò, Lương giờ, Giới tính, Địa chỉ.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={downloadStaffTemplateExcel}
              className="rounded-xl border border-emerald-400 dark:border-emerald-700 text-emerald-700 dark:text-emerald-400 bg-white dark:bg-[#1A1A1E] hover:bg-emerald-50 dark:hover:bg-emerald-950/40 hover:text-emerald-800 dark:hover:text-emerald-200 text-xs h-9 px-3 flex items-center gap-1.5 shrink-0 transition font-medium"
            >
              <Download className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Tải File Mẫu (.xlsx)</span>
            </Button>
          </div>

          {/* Quy tắc tài khoản đăng nhập */}
          <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-xs flex items-start gap-2.5">
            <KeyRound className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-[11px] text-amber-900 dark:text-amber-300 space-y-0.5">
              <p>
                <strong>Quy tắc cấp tài khoản tự động:</strong> Mỗi nhân sự sau khi import thành công sẽ có:
              </p>
              <p>
                • <strong>Username</strong>: Số điện thoại (ví dụ: <code className="bg-amber-100 dark:bg-amber-900/60 px-1 py-0.5 rounded">0984123567</code>)
              </p>
              <p>
                • <strong>Mật khẩu</strong>: <code className="bg-amber-100 dark:bg-amber-900/60 px-1 py-0.5 rounded font-bold">icy@&lt;SĐT&gt;</code> (ví dụ: <code className="bg-amber-100 dark:bg-amber-900/60 px-1 py-0.5 rounded">icy@0984123567</code>)
              </p>
            </div>
          </div>

          {/* Vùng tải lên file */}
          <div className="border-2 border-dashed border-gray-200 dark:border-[#2E2E34] hover:border-emerald-500 rounded-2xl p-6 text-center transition">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".xlsx,.xls"
              className="hidden"
              id="staff-excel-file"
            />
            {selectedFile ? (
              <div className="flex flex-col items-center justify-center gap-2">
                <FileCheck className="w-10 h-10 text-emerald-600" />
                <p className="font-semibold text-sm text-gray-900 dark:text-white">
                  {selectedFile.name}
                </p>
                <p className="text-xs text-gray-400">
                  Kích thước: {(selectedFile.size / 1024).toFixed(1)} KB
                </p>
                <div className="flex items-center gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded-xl text-xs h-8 px-3"
                  >
                    Chọn file khác
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleReset}
                    className="rounded-xl text-xs h-8 px-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
                  >
                    <X className="w-3.5 h-3.5 mr-1" />
                    Hủy file
                  </Button>
                </div>
              </div>
            ) : (
              <label
                htmlFor="staff-excel-file"
                className="flex flex-col items-center justify-center gap-2 cursor-pointer"
              >
                <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600">
                  <Upload className="w-6 h-6" />
                </div>
                <p className="font-semibold text-sm text-gray-900 dark:text-white">
                  Bấm để chọn file Excel hoặc kéo thả vào đây
                </p>
                <p className="text-xs text-gray-400">
                  Định dạng hỗ trợ: .xlsx, .xls
                </p>
              </label>
            )}
          </div>

          {/* Cảnh báo dòng lỗi (nếu có) */}
          {invalidList.length > 0 && (
            <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 space-y-1.5 text-xs text-red-700 dark:text-red-300">
              <div className="flex items-center gap-1.5 font-semibold">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>Phát hiện {invalidList.length} dòng không hợp lệ (sẽ bị bỏ qua):</span>
              </div>
              <ul className="list-disc pl-5 text-[11px] space-y-0.5">
                {invalidList.map((err, idx) => (
                  <li key={idx}>
                    Dòng {err.rowIndex}: {err.fullName} - {err.phone} ({err.reason})
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Bảng xem trước dữ liệu hợp lệ */}
          {validList.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-900 dark:text-white flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Danh sách hợp lệ sẵn sàng import ({validList.length} nhân viên):
                </span>
              </div>

              <div className="max-h-48 overflow-y-auto rounded-xl border border-gray-200 dark:border-[#2E2E34]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50 dark:bg-[#141418] border-b border-gray-200 dark:border-[#2E2E34] text-gray-500 font-semibold sticky top-0">
                    <tr>
                      <th className="py-2 px-3">Họ và Tên</th>
                      <th className="py-2 px-3">SĐT (Username)</th>
                      <th className="py-2 px-3">Vai Trò</th>
                      <th className="py-2 px-3">Lương Giờ</th>
                      <th className="py-2 px-3">Giới Tính</th>
                      <th className="py-2 px-3">Địa Chỉ</th>
                      <th className="py-2 px-3">Email</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-[#262626]">
                    {validList.map((item, idx) => (
                      <tr key={idx} className="hover:bg-gray-50/50 dark:hover:bg-[#202020]/50">
                        <td className="py-2 px-3 font-medium text-gray-900 dark:text-white">
                          {item.fullName}
                        </td>
                        <td className="py-2 px-3 font-mono text-gray-600 dark:text-gray-300">
                          {item.phone}
                        </td>
                        <td className="py-2 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              item.role === "STAFF_OFFLINE"
                                ? "bg-[#F5BA41]/10 text-[#996500] dark:text-[#F5BA41]"
                                : item.role === "STAFF_ONLINE"
                                ? "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400"
                                : "bg-purple-50 text-purple-700"
                            }`}
                          >
                            {item.role === "STAFF_OFFLINE"
                              ? "NV Văn Phòng"
                              : item.role === "STAFF_ONLINE"
                              ? "NV Từ Xa"
                              : "Admin"}
                          </span>
                        </td>
                        <td className="py-2 px-3 font-mono">
                          {item.hourlyRate > 0 ? `${formatVND(item.hourlyRate)}/h` : "Khoán"}
                        </td>
                        <td className="py-2 px-3 text-gray-500">{item.gender || "--"}</td>
                        <td className="py-2 px-3 text-gray-500 max-w-[120px] truncate">
                          {item.address || "--"}
                        </td>
                        <td className="py-2 px-3 text-gray-500 max-w-[140px] truncate">
                          {item.email || `${item.phone}@icy.vn`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <DialogFooter className="pt-3 flex flex-row items-center justify-end gap-2 border-t border-gray-100 dark:border-[#2A2A2A]">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isImporting || isParsing}
              className="rounded-xl text-xs h-10 px-4"
            >
              Hủy
            </Button>
            <Button
              type="button"
              onClick={handleConfirmImport}
              disabled={isImporting || isParsing || validList.length === 0}
              className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs h-10 px-5 flex items-center gap-1.5"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>
                {isImporting
                  ? "Đang import..."
                  : `Xác Nhận Import (${validList.length} Nhân Viên)`}
              </span>
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
