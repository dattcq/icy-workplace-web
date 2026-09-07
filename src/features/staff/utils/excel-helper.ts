import ExcelJS from "exceljs";
import * as XLSX from "xlsx";
import type { UserRole } from "@/types/database";

export interface ImportedStaffItem {
  fullName: string;
  phone: string;
  role: UserRole;
  hourlyRate: number;
  gender?: string;
  address?: string;
  email?: string;
}

export interface ParseExcelResult {
  success: boolean;
  validList: ImportedStaffItem[];
  invalidList: {
    rowIndex: number;
    fullName: string;
    phone: string;
    reason: string;
  }[];
  totalRows: number;
}

/**
 * Chuẩn hóa số điện thoại:
 * - Loại bỏ khoảng trắng và ký tự đặc biệt
 * - Xử lý trường hợp Excel tự ý cắt mất số 0 ở đầu (984... -> 0984...)
 * - Xử lý đầu số quốc tế +84 -> 0
 */
export function normalizePhoneNumber(rawPhone: string): string {
  let clean = String(rawPhone || "").trim().replace(/\s+/g, "").replace(/[^0-9+]/g, "");
  if (clean.startsWith("+84")) {
    clean = "0" + clean.slice(3);
  } else if (clean.startsWith("84") && clean.length === 11) {
    clean = "0" + clean.slice(2);
  } else if (clean.length === 9 && !clean.startsWith("0")) {
    clean = "0" + clean;
  }
  return clean;
}

/**
 * Kiểm tra số điện thoại hợp lệ (chuẩn 10 chữ số bắt đầu bằng 0)
 */
export function isValidVietnamesePhone(phone: string): boolean {
  return /^0(3|5|7|8|9)[0-9]{8}$/.test(phone) || /^0[0-9]{9}$/.test(phone);
}

/**
 * Tạo và tải về file Excel mẫu CHUYÊN NGHIỆP:
 * - Cài đặt định dạng Văn bản (Text) cho cột SĐT để Excel không tự ý cắt số 0 ở đầu
 * - Data Validation (Dropdown) cho cột Vai Trò & Giới Tính
 * - Tách phần Hướng dẫn sang Sheet riêng biệt để Sheet dữ liệu bắt đầu nhập từ dòng 5 đổ đi
 */
export async function downloadStaffTemplateExcel(): Promise<void> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "ICYCUBE Enterprise";
  workbook.lastModifiedBy = "ICYCUBE System";
  workbook.created = new Date();
  workbook.modified = new Date();

  const THEME = {
    primaryPurple: "4C1D95",  // Tím đậm hoàng gia
    lightPurple: "EDE9FE",    // Tím nhạt
    headerDark: "1E293B",     // Xanh than sang trọng
    borderGray: "CBD5E1",     // Viền xám mảnh
    textDark: "0F172A",       // Chữ tối
    textMuted: "64748B",      // Chữ phụ
  };

  const borderThin: Partial<ExcelJS.Borders> = {
    top: { style: "thin", color: { argb: THEME.borderGray } },
    left: { style: "thin", color: { argb: THEME.borderGray } },
    bottom: { style: "thin", color: { argb: THEME.borderGray } },
    right: { style: "thin", color: { argb: THEME.borderGray } },
  };

  // ============================================================
  // SHEET 1: DANH SÁCH NHÂN VIÊN
  // Dòng 1: Tiêu đề lớn
  // Dòng 2: Phụ đề
  // Dòng 3: Ngăn cách trống
  // Dòng 4: TIÊU ĐỀ CỘT
  // Dòng 5+: DỮ LIỆU NHÂN VIÊN (Bắt đầu nhập từ dòng 5)
  // ============================================================
  const wsData = workbook.addWorksheet("Danh Sách Nhân Viên", {
    views: [{ showGridLines: true }],
    properties: { tabColor: { argb: "10B981" } },
  });

  // Cột & Độ rộng chuẩn
  wsData.columns = [
    { key: "fullName", width: 28 },   // A: Họ và Tên
    { key: "phone", width: 22 },      // B: Số Điện Thoại (Định dạng Text @)
    { key: "role", width: 22 },       // C: Vai Trò (Dropdown)
    { key: "hourlyRate", width: 24 }, // D: Mức Lương Giờ
    { key: "gender", width: 16 },     // E: Giới Tính (Dropdown)
    { key: "address", width: 38 },    // F: Địa Chỉ
    { key: "email", width: 32 },      // G: Email Công Việc (Tùy chọn)
  ];

  // Cài đặt mặc định cột B (Số Điện Thoại) là định dạng Văn bản (Text - '@')
  // Tránh việc Excel tự động nhận diện là Number và làm mất số 0 ở đầu!
  wsData.getColumn(2).numFmt = "@";

  // 1. Tiêu đề lớn dòng 1
  wsData.mergeCells("A1:G1");
  const titleCell = wsData.getCell("A1");
  titleCell.value = "DANH SÁCH NHÂN SỰ CẦN IMPORT - HỆ THỐNG ICYCUBE";
  titleCell.font = { name: "Calibri", size: 14, bold: true, color: { argb: "FFFFFF" } };
  titleCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: THEME.primaryPurple } };
  titleCell.alignment = { vertical: "middle", horizontal: "center" };
  wsData.getRow(1).height = 34;

  // 2. Phụ đề dòng 2
  wsData.mergeCells("A2:G2");
  const subTitleCell = wsData.getCell("A2");
  subTitleCell.value = "(*) Bắt buộc điền Họ Tên & SĐT. Nhập liệu nhân viên từ DÒNG 5 trở đi. SĐT giữ nguyên số 0 ở đầu.";
  subTitleCell.font = { name: "Calibri", size: 10, italic: true, color: { argb: THEME.primaryPurple } };
  subTitleCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: THEME.lightPurple } };
  subTitleCell.alignment = { vertical: "middle", horizontal: "center" };
  wsData.getRow(2).height = 22;

  // 3. Dòng ngăn cách 3
  wsData.getRow(3).height = 8;

  // 4. Tiêu đề các cột dữ liệu (Dòng 4)
  const headerRow = wsData.getRow(4);
  headerRow.values = [
    "Họ và Tên (*)",
    "Số Điện Thoại (*)",
    "Vai Trò",
    "Mức Lương Giờ (VNĐ)",
    "Giới Tính",
    "Địa Chỉ",
    "Email Công Việc (Tùy chọn)",
  ];
  headerRow.height = 28;
  headerRow.eachCell((cell) => {
    cell.font = { name: "Calibri", size: 11, bold: true, color: { argb: "FFFFFF" } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: THEME.headerDark } };
    cell.alignment = { vertical: "middle", horizontal: "center" };
    cell.border = borderThin;
  });

  // 5. Ba hàng dữ liệu mẫu chuẩn (Dòng 5, 6, 7) - Giá trị SĐT được ép kiểu String chuẩn
  const sampleData = [
    ["Nguyễn Văn An", "0984123567", "NV Văn Phòng", 35000, "Nam", "Số 12 Cầu Giấy, Hà Nội", "an.nguyen@icy.vn"],
    ["Trần Thị Mai", "0912345678", "NV Từ Xa", 0, "Nữ", "Quận 1, TP. Hồ Chí Minh", "mai.tran@icy.vn"],
    ["Lê Hoàng Nam", "0978999888", "NV Văn Phòng", 40000, "Nam", "Hải Châu, Đà Nẵng", "nam.le@icy.vn"],
  ];

  sampleData.forEach((item, idx) => {
    const row = wsData.getRow(5 + idx);
    row.values = item;
    row.height = 24;
    row.eachCell((cell, colNumber) => {
      cell.font = { name: "Calibri", size: 11, color: { argb: THEME.textDark } };
      cell.border = borderThin;

      if (colNumber === 2) {
        // Cột SĐT: định dạng Văn bản (@) và kiểu String
        cell.numFmt = "@";
        cell.alignment = { vertical: "middle", horizontal: "center" };
      } else if (colNumber === 1 || colNumber === 6 || colNumber === 7) {
        cell.alignment = { vertical: "middle", horizontal: "left", indent: 1 };
      } else if (colNumber === 4) {
        cell.alignment = { vertical: "middle", horizontal: "right", indent: 1 };
        cell.numFmt = '#,##0 "đ"';
      } else {
        cell.alignment = { vertical: "middle", horizontal: "center" };
      }
    });
  });

  // 6. Cấu hình định dạng và Data Validation (Dropdown) cho các dòng từ 5 đến 500
  for (let r = 5; r <= 500; r++) {
    const row = wsData.getRow(r);

    // Cột B: Luôn ép định dạng Text (@) để người dùng gõ SĐT không bị mất số 0
    const phoneCell = row.getCell(2);
    phoneCell.numFmt = "@";
    phoneCell.dataValidation = {
      type: "textLength",
      operator: "equal",
      formulae: [10],
      allowBlank: true,
      showErrorMessage: true,
      errorTitle: "Độ dài SĐT không hợp lệ",
      error: "Số điện thoại bắt buộc phải có đúng 10 chữ số (bắt đầu bằng số 0, ví dụ: 0984123567)",
    };

    // Cột C: Dropdown Vai Trò
    const roleCell = row.getCell(3);
    roleCell.dataValidation = {
      type: "list",
      allowBlank: true,
      formulae: ['"NV Văn Phòng,NV Từ Xa"'],
      showErrorMessage: true,
      errorTitle: "Lựa chọn không hợp lệ",
      error: "Vui lòng chọn: NV Văn Phòng hoặc NV Từ Xa",
    };

    // Cột D: Format tiền tệ
    const salaryCell = row.getCell(4);
    salaryCell.numFmt = '#,##0 "đ"';

    // Cột E: Dropdown Giới Tính
    const genderCell = row.getCell(5);
    genderCell.dataValidation = {
      type: "list",
      allowBlank: true,
      formulae: ['"Nam,Nữ,Khác"'],
      showErrorMessage: true,
      errorTitle: "Lựa chọn không hợp lệ",
      error: "Vui lòng chọn: Nam, Nữ hoặc Khác",
    };
  }

  // ============================================================
  // SHEET 2: HƯỚNG DẪN & QUY ĐỊNH
  // ============================================================
  const wsGuide = workbook.addWorksheet("Hướng Dẫn Sử Dụng", {
    views: [{ showGridLines: true }],
    properties: { tabColor: { argb: "694E96" } },
  });

  wsGuide.columns = [
    { width: 5 },
    { width: 24 },
    { width: 16 },
    { width: 30 },
    { width: 44 },
  ];

  wsGuide.mergeCells("B2:E2");
  const guideTitle = wsGuide.getCell("B2");
  guideTitle.value = "HƯỚNG DẪN QUY CHUẨN IMPORT NHÂN SỰ ICYCUBE";
  guideTitle.font = { name: "Calibri", size: 14, bold: true, color: { argb: "FFFFFF" } };
  guideTitle.fill = { type: "pattern", pattern: "solid", fgColor: { argb: THEME.primaryPurple } };
  guideTitle.alignment = { vertical: "middle", indent: 1 };
  wsGuide.getRow(2).height = 32;

  const guideHeaders = wsGuide.getRow(4);
  guideHeaders.values = ["", "Tên Cột", "Bắt Buộc?", "Định Dạng / Lựa Chọn", "Mô Tả & Ý Nghĩa"];
  guideHeaders.height = 26;
  guideHeaders.eachCell((cell, colNumber) => {
    if (colNumber > 1) {
      cell.font = { name: "Calibri", size: 11, bold: true, color: { argb: "FFFFFF" } };
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: THEME.headerDark } };
      cell.alignment = { vertical: "middle", horizontal: "center" };
      cell.border = borderThin;
    }
  });

  const guideRowsData = [
    ["Họ và Tên (*)", "BẮT BUỘC", "Văn bản (Text)", "Họ và tên đầy đủ của nhân viên."],
    ["Số Điện Thoại (*)", "BẮT BUỘC", "10 chữ số (Định danh duy nhất)", "Dùng làm Tên đăng nhập. Phải giữ nguyên số 0 ở đầu."],
    ["Vai Trò", "TÙY CHỌN", "NV Văn Phòng / NV Từ Xa", "Chọn từ menu thả xuống. Mặc định: 'NV Văn Phòng'."],
    ["Mức Lương Giờ", "TÙY CHỌN", "Số tiền (VNĐ/giờ)", "Chỉ áp dụng với NV Văn phòng để tính lương chấm công."],
    ["Giới Tính", "TÙY CHỌN", "Nam / Nữ / Khác", "Chọn từ menu thả xuống."],
    ["Địa Chỉ", "TÙY CHỌN", "Văn bản (Text)", "Nơi ở, chi nhánh hoặc khu vực làm việc."],
    ["Email Công Việc", "TÙY CHỌN", "Email (Text)", "Để trống hệ thống sẽ tự sinh theo cú pháp: <SĐT>@icy.vn."],
  ];

  guideRowsData.forEach((rowItem, idx) => {
    const r = wsGuide.getRow(5 + idx);
    r.values = ["", ...rowItem];
    r.height = 22;
    r.eachCell((cell, colNumber) => {
      if (colNumber > 1) {
        cell.font = { name: "Calibri", size: 10, color: { argb: THEME.textDark } };
        cell.border = borderThin;
        if (colNumber === 3) {
          cell.alignment = { vertical: "middle", horizontal: "center" };
          cell.font = {
            name: "Calibri",
            size: 10,
            bold: true,
            color: { argb: rowItem[1] === "BẮT BUỘC" ? "DC2626" : THEME.textMuted },
          };
        } else {
          cell.alignment = { vertical: "middle", horizontal: "left", indent: 1 };
        }
      }
    });
  });

  wsGuide.mergeCells("B13:E13");
  const authBoxHeader = wsGuide.getCell("B13");
  authBoxHeader.value = "CHÍNH SÁCH TỰ ĐỘNG CẤP TÀI KHOẢN ĐĂNG NHẬP SAU KHI IMPORT";
  authBoxHeader.font = { name: "Calibri", size: 11, bold: true, color: { argb: THEME.primaryPurple } };
  authBoxHeader.fill = { type: "pattern", pattern: "solid", fgColor: { argb: THEME.lightPurple } };
  authBoxHeader.alignment = { vertical: "middle", indent: 1 };
  wsGuide.getRow(13).height = 26;

  const authRules = [
    "• Định danh duy nhất: Mỗi nhân viên gắn với 1 Số Điện Thoại duy nhất (không được trùng lặp).",
    "• Username (Tên đăng nhập): Chính là Số Điện Thoại của nhân viên (Ví dụ: 0984123567).",
    "• Mật khẩu đăng nhập mặc định: icy@<Số Điện Thoại> (Ví dụ: icy@0984123567).",
    "• Cổng đăng nhập: Nhân viên có thể sử dụng Số điện thoại hoặc Email để đăng nhập.",
  ];

  authRules.forEach((rule, idx) => {
    const rowNum = 14 + idx;
    wsGuide.mergeCells(`B${rowNum}:E${rowNum}`);
    const c = wsGuide.getCell(`B${rowNum}`);
    c.value = rule;
    c.font = { name: "Calibri", size: 10, color: { argb: THEME.textDark } };
    c.alignment = { vertical: "middle", indent: 1 };
    wsGuide.getRow(rowNum).height = 20;
  });

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "Mau_Import_Nhan_Vien_ICYCUBE.xlsx";
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

/**
 * Đọc file Excel với các quy chuẩn kiểm tra chặt chẽ:
 * 1. Bắt đầu import chính xác từ DÒNG 5 (bỏ qua banner và dòng tiêu đề cột)
 * 2. Tự động chuẩn hóa và khôi phục số 0 ở đầu SĐT nếu bị Excel cắt
 * 3. Bắt trùng SĐT trong file và bắt trùng SĐT với nhân sự đã có trong hệ thống
 * 4. Bắt buộc kiểm tra 2 trường: Họ Tên & Số Điện Thoại
 */
export async function parseStaffExcelFile(
  file: File,
  existingPhones: string[] = []
): Promise<ParseExcelResult> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const buffer = e.target?.result as ArrayBuffer;
        const workbook = XLSX.read(buffer, { type: "array" });

        const sheetName =
          workbook.SheetNames.find((s) =>
            s.toLowerCase().includes("nhân viên") || s.toLowerCase().includes("staff")
          ) || workbook.SheetNames[0];

        const worksheet = workbook.Sheets[sheetName];

        if (!worksheet) {
          resolve({
            success: false,
            validList: [],
            invalidList: [],
            totalRows: 0,
          });
          return;
        }

        const rawRows: any[][] = XLSX.utils.sheet_to_json(worksheet, {
          header: 1,
          blankrows: false,
        });

        if (rawRows.length <= 1) {
          resolve({
            success: true,
            validList: [],
            invalidList: [],
            totalRows: 0,
          });
          return;
        }

        // Dò tìm chính xác hàng chứa tiêu đề cột ("Họ và Tên (*)" hoặc "Họ và Tên")
        let headerRowIdx = -1;
        for (let i = 0; i < Math.min(rawRows.length, 10); i++) {
          const firstCell = String(rawRows[i]?.[0] || "").trim().toLowerCase();
          if (
            firstCell === "họ và tên (*)" ||
            firstCell === "họ và tên" ||
            firstCell === "họ tên" ||
            firstCell.startsWith("họ và tên")
          ) {
            headerRowIdx = i;
            break;
          }
        }

        // Nếu tìm thấy hàng tiêu đề (ví dụ Dòng 4 - index 3): bắt đầu đọc từ DÒNG 5 (index 4)
        // Nếu không tìm thấy, nếu có từ 5 dòng trở lên thì mặc định dòng 5 (index 4)
        let startIdx = 4;
        if (headerRowIdx >= 0) {
          startIdx = headerRowIdx + 1;
        } else if (rawRows.length > 4) {
          startIdx = 4;
        } else {
          startIdx = 1;
        }

        const validList: ImportedStaffItem[] = [];
        const invalidList: ParseExcelResult["invalidList"] = [];

        // Tập hợp để kiểm tra trùng SĐT trong chính file
        const seenPhonesInFile = new Set<string>();

        // Tập hợp SĐT đã có trong hệ thống (chuẩn hóa)
        const existingPhonesSet = new Set(
          existingPhones.map((p) => normalizePhoneNumber(p)).filter(Boolean)
        );

        for (let i = startIdx; i < rawRows.length; i++) {
          const row = rawRows[i];
          if (!row || row.length === 0) continue;

          const rawName = String(row[0] || "").trim();
          const rawPhone = String(row[1] || "").trim();

          // 1. Kiểm tra bỏ qua dòng tiêu đề hoặc dòng banner nếu có lẫn vào
          if (
            rawName.toLowerCase().includes("họ và tên") ||
            rawName.toLowerCase().includes("họ tên") ||
            rawName.startsWith("DANH SÁCH") ||
            rawName.startsWith("---") ||
            rawName.startsWith("(*)") ||
            rawPhone.toLowerCase().includes("số điện thoại") ||
            rawPhone.toLowerCase().includes("sđt") ||
            rawPhone.includes("(*)")
          ) {
            continue;
          }

          // Bỏ qua dòng trống hoàn toàn
          if (!rawName && !rawPhone) continue;

          const missingFields: string[] = [];

          // 2. Validate field 1: Họ và Tên (bắt buộc)
          if (!rawName) {
            missingFields.push("Thiếu Họ và Tên (bắt buộc)");
          }

          // 3. Validate field 2: Số Điện Thoại (bắt buộc & xử lý số 0)
          let cleanPhone = "";
          if (!rawPhone) {
            missingFields.push("Thiếu Số Điện Thoại (bắt buộc)");
          } else {
            // Tự động khôi phục số 0 ở đầu nếu bị Excel cắt mất
            cleanPhone = normalizePhoneNumber(rawPhone);

            // Kiểm tra độ dài & định dạng SĐT (10 chữ số)
            if (cleanPhone.length !== 10) {
              missingFields.push(
                `Số điện thoại "${rawPhone}" không đúng độ dài: phải gồm đúng 10 chữ số (hiện tại: ${cleanPhone.length} số)`
              );
            } else if (!isValidVietnamesePhone(cleanPhone)) {
              missingFields.push(
                `Số điện thoại "${cleanPhone}" không hợp lệ (phải bắt đầu bằng 03, 05, 07, 08, 09)`
              );
            } else {
              // 4. Bắt trùng SĐT
              // Trùng trong chính file:
              if (seenPhonesInFile.has(cleanPhone)) {
                missingFields.push(
                  `SĐT ${cleanPhone} bị trùng lặp với nhân sự khác trong file`
                );
              }
              // Trùng với nhân sự đã có trong hệ thống:
              else if (existingPhonesSet.has(cleanPhone)) {
                missingFields.push(
                  `SĐT ${cleanPhone} đã tồn tại trong hệ thống (thuộc nhân viên khác)`
                );
              }
            }
          }

          if (missingFields.length > 0) {
            invalidList.push({
              rowIndex: i + 1,
              fullName: rawName || "(Chưa có tên)",
              phone: cleanPhone || rawPhone || "(Chưa có SĐT)",
              reason: missingFields.join(", "),
            });
            continue;
          }

          // Ghi nhận SĐT đã duyệt trong file để bắt trùng với các dòng phía sau
          seenPhonesInFile.add(cleanPhone);

          const rawRole = String(row[2] || "").trim().toLowerCase();
          const rawHourlyRate = Number(row[3]) || 0;
          const rawGender = String(row[4] || "").trim();
          const rawAddress = String(row[5] || "").trim();
          const rawEmail = String(row[6] || "").trim();

          // Chuẩn hóa vai trò
          let role: UserRole = "STAFF_OFFLINE";
          if (
            rawRole.includes("từ xa") ||
            rawRole.includes("online") ||
            rawRole.includes("kpi")
          ) {
            role = "STAFF_ONLINE";
          } else if (rawRole.includes("admin") || rawRole.includes("quản trị")) {
            role = "ADMIN";
          }

          validList.push({
            fullName: rawName,
            phone: cleanPhone,
            role,
            hourlyRate: role === "STAFF_ONLINE" ? 0 : Math.max(0, rawHourlyRate),
            gender: rawGender || undefined,
            address: rawAddress || undefined,
            email: rawEmail || undefined,
          });
        }

        resolve({
          success: true,
          validList,
          invalidList,
          totalRows: validList.length + invalidList.length,
        });
      } catch (err) {
        reject(err);
      }
    };

    reader.onerror = (error) => reject(error);
    reader.readAsArrayBuffer(file);
  });
}
