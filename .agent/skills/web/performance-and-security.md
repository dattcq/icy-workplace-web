# SKILL WEB-05: HIỆU NĂNG VÀ AN TOÀN BẢO MẬT PHÍA WEB (PERFORMANCE & SECURITY)

> **Phạm vi áp dụng**: Tối ưu tốc độ tải trang, Core Web Vitals, Ngăn ngừa lỗ hổng bảo mật Client-side, Bảo vệ biến môi trường.

---

## 1. BẢO VỆ BẢO MẬT PHÍA CLIENT (CLIENT-SIDE SECURITY)

### 🚫 Quy tắc bất di bất dịch về biến môi trường (Environment Variables):
- **Tuyệt đối không bao giờ gán tiền tố `NEXT_PUBLIC_` cho các khóa bí mật**:
  - ❌ `NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY` (VI PHẠM BẢO MẬT CỰC KỲ NGHIÊM TRỌNG).
  - ❌ `NEXT_PUBLIC_DATABASE_PASSWORD`.
  - ✅ Chỉ các thông tin công khai (như `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`) mới được phép có tiền tố này.
- Mọi thao tác dùng quyền cao (Admin service role) bắt buộc phải nằm trong các file Server Action hoặc Route Handler riêng biệt (chạy phía server).

### Ngăn chặn tấn công XSS & Injection:
- **Hạn chế tối đa `dangerouslySetInnerHTML`**: Nếu buộc phải render nội dung HTML từ rich-text editor, bắt buộc phải dùng thư viện lọc mã độc như `DOMPurify` trước khi đưa vào DOM.
- **Không nhúng trực tiếp chuỗi URL không được kiểm duyệt vào thẻ `<a>` hoặc `<iframe>`**: Ngăn chặn các URL dạng `javascript:alert(1)`.

---

## 2. TỐI ƯU HIỆU NĂNG & CORE WEB VITALS

1. **Chống giật khung hình (Zero Cumulative Layout Shift - CLS)**:
   - Mọi hình ảnh phải dùng component `Image` từ `next/image`, luôn chỉ định rõ thuộc tính `width`, `height` hoặc `fill` kèm vùng chứa có `aspect-ratio`.
   - Với ảnh Hero hoặc Avatar trên Header ở vị trí first-fold (trên màn hình đầu tiên), hãy thêm thuộc tính `priority`.
2. **Tối ưu Bundle Size (Code Splitting)**:
   - Các modal nặng, biểu đồ phức tạp (Recharts, Chart.js), hoặc bộ soạn thảo văn bản phong phú cần được tải lười (Lazy loading) bằng `dynamic(() => import(...), { ssr: false })`.
3. **Phân trang & Virtualization**:
   - Không bao giờ tải 1,000 bản ghi cùng lúc về giao diện. Mọi danh sách phải có phân trang (Pagination) hoặc cuộn vô tận có kiểm soát (Virtual Scrolling / Infinite Scroll).
