# SKILL BE-02: THIẾT KẾ CƠ SỞ DỮ LIỆU & MIGRATIONS (DATABASE & MIGRATIONS)

> **Phạm vi áp dụng**: Áp dụng cho thiết kế bảng PostgreSQL, Viết file Migrations Supabase, Indexing và Ràng buộc toàn vẹn dữ liệu.

---

## 1. QUY CHUẨN ĐẶT TÊN & KIỂU DỮ LIỆU (POSTGRESQL CONVENTIONS)

1. **Quy ước đặt tên**:
   - Tên bảng: Chữ thường dạng số nhiều hoặc số ít thống nhất, ngăn cách bởi dấu gạch dưới (`snake_case`), ví dụ: `profiles`, `attendance_logs`, `kpi_submissions`.
   - Tên cột: `snake_case`, ví dụ: `user_id`, `check_in_time`, `is_approved`.
   - Khóa ngoại: Tên bảng số ít + `_id`, ví dụ: `user_id`, `company_id`.
2. **Khóa chính (Primary Key)**:
   - Sử dụng kiểu `UUID` kèm giá trị mặc định `DEFAULT gen_random_uuid()`. Tránh dùng số tự tăng tuần tự (`SERIAL`) trên bảng phân tán để chống đoán ID (ID Enumeration Attack).
3. **Dấu vết thời gian (Audit Timestamps)**:
   - Mọi bảng bắt buộc phải có 2 cột:
     ```sql
     created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
     updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
     ```
   - Kèm trigger tự động cập nhật `updated_at` mỗi khi có thao tác `UPDATE`.

---

## 2. RÀNG BUỘC TOÀN VẸN DỮ LIỆU & INDEXING

1. **Ràng buộc khóa ngoại (Foreign Key Constraints)**:
   - Luôn định nghĩa rõ hành vi `ON DELETE`:
     - `ON DELETE CASCADE`: Chỉ dùng khi bảng con phụ thuộc 100% vào bảng cha (ví dụ chi tiết đơn hàng).
     - `ON DELETE RESTRICT`: Dùng cho các thực thể quan trọng như `user_id`, ngăn chặn việc vô tình xóa tài khoản làm hỏng toàn bộ lịch sử chấm công / hóa đơn.
2. **Chiến lược đánh chỉ mục (Indexing Strategy)**:
   - Mọi cột khóa ngoại tham chiếu (`FOREIGN KEY`) **phải được đánh Index** (PostgreSQL không tự tạo index cho FK).
   - Đánh index cho các cột thường xuyên nằm trong mệnh đề `WHERE`, `ORDER BY` (ví dụ: `created_at DESC`, `status`).
   - Đánh chỉ mục từng phần (Partial Index) cho các trạng thái hay lọc:
     ```sql
     CREATE INDEX idx_pending_kpi ON kpi_submissions (created_at DESC) WHERE status = 'PENDING';
     ```

---

## 3. NGUYÊN TẮC VIẾT MIGRATION AN TOÀN

1. **Không sửa đổi trực tiếp các file migration đã commit vào Git**: Mỗi thay đổi schema phải được tạo dưới dạng file migration mới có mốc thời gian tăng dần (`supabase/migrations/YYYYMMDDHHMMSS_ten_thay_doi.sql`).
2. **Khả năng chạy lại (Idempotency)**:
   - Sử dụng cú pháp `CREATE TABLE IF NOT EXISTS`, `ADD COLUMN IF NOT EXISTS`.
3. **Tránh Downtime**:
   - Khi thêm cột mới có `NOT NULL`, luôn cung cấp `DEFAULT` hợp lệ để tránh khóa bảng (table lock) dài hạn.
