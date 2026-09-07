# SKILL WEB-04: BIỂU MẪU VÀ XÁC THỰC DỮ LIỆU (FORM & VALIDATION)

> **Phạm vi áp dụng**: Áp dụng cho mọi biểu mẫu (Form), Schema validation Zod, Xử lý lỗi nhập liệu và Trải nghiệm người dùng khi nhập liệu.

---

## 1. NGUYÊN TẮC VÀNG: BẮT BUỘC DÙNG ZOD SCHEMA 2 ĐẦU (END-TO-END)

1. **Một nguồn chân lý duy nhất (Single Source of Truth)**: Định nghĩa Zod Schema trong thư mục `types/` hoặc `schema/` của feature. Schema này được dùng chung cho cả Form Client và Server Action.
2. **Type Inference**: Luôn suy diễn kiểu dữ liệu tự động từ Zod:
   ```ts
   import { z } from "zod";

   export const LoginSchema = z.object({
     email: z.string().email("Địa chỉ email không đúng định dạng"),
     password: z.string().min(6, "Mật khẩu tối thiểu phải từ 6 ký tự"),
   });

   export type LoginFormValues = z.infer<typeof LoginSchema>;
   ```
3. **Không bao giờ tin tưởng client**: Dù client đã validate, Server Action bắt buộc phải chạy lại `LoginSchema.safeParse(data)` trước khi tương tác với cơ sở dữ liệu.

---

## 2. TRẢI NGHIỆM NGƯỜI DÙNG KHI NHẬP LIỆU (UX RULES)

1. **Chống Double Submit (Bấm đúp liên tục)**:
   - Nút Submit phải được `disabled` và hiển thị trạng thái đang xử lý (`isSubmitting` hoặc `isPending`) khi request đang chạy.
   - Hiển thị spinner nhỏ bên trong nút hoặc đổi nhãn sang "Đang lưu...".
2. **Hiển thị lỗi ngữ cảnh (Contextual Inline Errors)**:
   - Hiển thị thông báo lỗi ngay dưới ô nhập liệu tương ứng, có icon cảnh báo và đổi viền ô sang màu đỏ (`border-destructive`).
   - Tự động cuộn (Auto-scroll) và `focus` vào ô nhập lỗi đầu tiên khi người dùng bấm Submit mà form chưa hợp lệ.
3. **Thông điệp lỗi tự nhiên, lịch sự (Tiếng Việt)**:
   - ❌ Tránh lỗi kỹ thuật: *"String must contain at least 1 character(s)"*, *"Invalid type"*.
   - ✅ Viết rõ ràng: *"Vui lòng nhập họ và tên của nhân viên"*, *"Số điện thoại phải bao gồm 10 chữ số hợp lệ"*.
4. **Tự động chuẩn hóa dữ liệu (Sanitization & Auto-trim)**:
   - Tự động `.trim()` các trường email, tên, số điện thoại để tránh lỗi khoảng trắng vô tình thừa ở đầu/cuối chuỗi.
