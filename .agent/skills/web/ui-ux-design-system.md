# SKILL WEB-02: THIẾT KẾ UI/UX VÀ HỆ THỐNG GIAO DIỆN (UI/UX DESIGN SYSTEM)

> **Phạm vi áp dụng**: Áp dụng cho mọi thành phần giao diện người dùng, thông điệp Microcopy, hệ thống màu sắc, Typography, Responsive và Quản lý trạng thái hiển thị.

---

## 1. NGUYÊN TẮC BẮT BUỘC: TƯ DUY NGƯỜI DÙNG THẬT & MICROCOPY

### 🚫 Nghiêm cấm đưa "Ghi chú của Coder" lên giao diện người dùng:
AI Agent khi sinh giao diện thường mắc lỗi sao chép nguyên văn tóm tắt yêu cầu (Prompt/Jira spec) hoặc hướng dẫn kỹ thuật lên màn hình. Đây là hành vi bị cấm:
- ❌ **Sai phạm điển hình**: 
  - *"Hệ thống quản trị nội bộ: Chấm công 3 nút linh hoạt, quản lý nhân sự & duyệt KPI Video tự động."* -> Đây là văn phong checklist tính năng của dev, không phải thông điệp thương hiệu cho người dùng.
  - *"Ấn nút này để kích hoạt hook useAttendance"* -> Ghi chú kỹ thuật lộ cho dev.
  - *"Form test mock data bypass"* -> Lối đi tắt cẩu thả.
- ✅ **Chuẩn mực cho người dùng thật**:
  - *"Hệ thống quản trị và vận hành doanh nghiệp ICYCUBE"*
  - *"Nền tảng quản lý nhân sự và chấm công trực tuyến"*
  - *"Vui lòng chọn ca làm việc của bạn để tiến hành điểm danh"*

### Bộ từ điển Microcopy chuẩn cho sản phẩm Enterprise:
| Ngữ Cảnh | ❌ Không Viết (Kiểu Dev / Cẩu Thả) | ✅ Phải Viết (Chuẩn Người Dùng Doanh Nghiệp) |
| :--- | :--- | :--- |
| **Đăng nhập lỗi** | Lỗi auth code 401 hoặc null user | Thông tin đăng nhập không chính xác. Vui lòng kiểm tra lại email hoặc mật khẩu. |
| **Không có dữ liệu** | No data returned from query | Chưa có dữ liệu ghi nhận trong khoảng thời gian này. |
| **Nút bấm xác nhận** | Submit / Click me / OK | Lưu thay đổi / Xác nhận điểm danh / Cập nhật hồ sơ |
| **Đang xử lý** | Pending API call... | Đang lưu thông tin... / Đang xử lý yêu cầu... |
| **Lỗi hệ thống** | Error: Uncaught fetch fail in line 23 | Không thể kết nối đến máy chủ. Vui lòng thử lại sau giây lát. |

---

## 2. QUY CHUẨN 4 TRẠNG THÁI BẮT BUỘC CỦA MỌI MÀN HÌNH (THE 4 UI STATES)

Bất kỳ màn hình hay khối dữ liệu nào cũng phải xử lý trọn vẹn 4 trạng thái:

```mermaid
stateDiagram-v2
    [*] --> Loading: Khởi tạo tải dữ liệu
    Loading --> Empty: Dữ liệu trả về rỗng (length === 0)
    Loading --> Error: Xảy ra sự cố mạng hoặc phân quyền
    Loading --> Success: Dữ liệu tải thành công
    Empty --> Loading: Tải lại / Tìm kiếm mới
    Error --> Loading: Nhấn Thử Lại (Retry)
    Success --> [*]
```

1. **Loading State (Đang tải)**:
   - Sử dụng **Skeleton** mô phỏng đúng cấu trúc khung xương của thành phần sắp hiển thị.
   - Tránh dùng spinner quay tít toàn màn hình gây giật mắt hoặc che khuất ngữ cảnh.
2. **Empty State (Trống / Chưa có dữ liệu)**:
   - Minh họa trực quan (icon nhẹ nhàng) kèm thông điệp rõ ràng: lý do trống và hành động đề xuất (ví dụ nút: "Thêm nhân viên đầu tiên").
3. **Error State (Sự cố / Lỗi)**:
   - Thông báo rõ ràng, không làm crash toàn trang (có Error Boundary).
   - Luôn cung cấp nút **"Thử lại" (Retry action)**.
4. **Success / Content State (Hiển thị dữ liệu)**:
   - Hiển thị mạch lạc, có phân trang, định dạng ngày tháng và tiền tệ theo chuẩn Việt Nam (`vi-VN`).

---

## 3. DESIGN SYSTEM: RADIX UI & TAILWIND CSS

1. **Màu sắc & Nhận diện thương hiệu**:
   - Tôn trọng tông màu chủ đạo của dự án (ví dụ ICYCUBE: màu tím thương hiệu `#694E96`, màu vàng điểm nhấn `#F5BA41`, nền trung tính sạch sẽ).
   - Hỗ trợ tốt cả Light Mode và Dark Mode qua các class `dark:...`.
2. **Khả năng truy cập (Accessibility - A11y)**:
   - Mọi nút bấm (Button) chỉ chứa icon phải có thuộc tính `aria-label`.
   - Các trường nhập liệu phải có `id` khớp với `htmlFor` của thẻ `<label>`.
   - Độ tương phản chữ (Contrast Ratio) đạt chuẩn WCAG AA.
3. **Responsive Mobile-First**:
   - Giao diện phải hiển thị hoàn hảo trên cả điện thoại (màn hình hẹp 360px - 430px) và màn hình desktop rộng (1440px+).
   - Các bảng dữ liệu lớn (Table) trên mobile phải chuyển đổi thành dạng danh sách thẻ (Card view) hoặc hỗ trợ cuộn ngang mượt mà có chỉ dẫn.
