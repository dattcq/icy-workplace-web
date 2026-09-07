# SKILL BE-03: BẢO MẬT & ROW LEVEL SECURITY (SECURITY & RLS)

> **Phạm vi áp dụng**: Áp dụng cho Row Level Security (RLS) trên Supabase, Phân quyền người dùng (RBAC), Quản lý Service Role, và Phòng chống leo thang đặc quyền.

---

## 1. NGUYÊN TẮC BẤT DI BẤT DỊCH: BẬT RLS CHO 100% CÁC BẢNG

Mọi bảng mới tạo trong PostgreSQL/Supabase đều **bắt buộc phải bật Row Level Security**:

```sql
ALTER TABLE attendance_logs ENABLE ROW LEVEL SECURITY;
```

Nếu một bảng không bật RLS, bất kỳ ai có Anon Key (công khai trên client) đều có thể đọc/ghi toàn bộ dữ liệu của bảng đó. Đây là lỗi bảo mật cấp độ tối nghiêm trọng.

---

## 2. QUY CHUẨN THIẾT KẾ POLICIES (RLS POLICIES)

Mỗi bảng phải có chính sách rõ ràng cho từng hành động (`SELECT`, `INSERT`, `UPDATE`, `DELETE`):

```sql
-- 1. Xem: Người dùng chỉ được xem bản ghi của chính mình (hoặc Admin được xem tất cả)
CREATE POLICY "Users can view own attendance logs"
ON attendance_logs
FOR SELECT
TO authenticated
USING (
  auth.uid() = user_id 
  OR EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = auth.uid() AND profiles.role = 'ADMIN'
  )
);

-- 2. Thêm: Chỉ người dùng đã đăng nhập mới được tạo cho chính mình
CREATE POLICY "Users can insert own attendance logs"
ON attendance_logs
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- 3. Cập nhật: Chỉ Admin hoặc người quản lý được duyệt/chỉnh sửa
CREATE POLICY "Admins can update attendance logs"
ON attendance_logs
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = auth.uid() AND profiles.role = 'ADMIN'
  )
);
```

---

## 3. NGUYÊN TẮC SỬ DỤNG SERVICE ROLE VÀ ANON KEY

1. **Anon Key & Authenticated Session**:
   - Sử dụng cho 99% tác vụ thông thường. Mọi thao tác từ phía client hay Server Actions bình thường đều chạy dưới quyền của người dùng hiện tại (`auth.uid()`).
2. **Service Role Key (Bypass RLS)**:
   - **Chỉ sử dụng trong các background job nội bộ, webhook hệ thống hoặc seed script**: Ví dụ: Webhook thanh toán Stripe, tác vụ cron tính toán chốt lương cuối tháng.
   - **Nghiêm cấm lạm dụng Service Role để "chữa cháy"**: Agent không được dùng Service Role chỉ vì viết RLS policy bị lỗi hoặc lười phân quyền. Mọi lỗi RLS phải được sửa tận gốc ở policy thay vì dùng Service Role để bypass.
3. **Phòng chống leo thang quyền hạn (Privilege Escalation)**:
   - Khi người dùng cập nhật profile của mình, cấm không cho phép họ tự sửa cột `role` từ `STAFF` lên `ADMIN`. Phải dùng trigger hoặc tách riêng bảng phân quyền mà chỉ Admin mới có quyền cập nhật.
