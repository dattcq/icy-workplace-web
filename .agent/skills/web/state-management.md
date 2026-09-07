# SKILL WEB-03: QUẢN LÝ TRẠNG THÁI DOANH NGHIỆP (STATE MANAGEMENT)

> **Phạm vi áp dụng**: Áp dụng cho phân loại State, đồng bộ dữ liệu Server - Client, Quản lý bộ lọc URL và Cập nhật tức thời (Optimistic Updates).

---

## 1. PHÂN ĐỊNH RÕ RÀNG CÁC LOẠI STATE

Để tránh tình trạng "State Hell" và desync dữ liệu, Agent phải phân loại state trước khi khai báo:

```text
┌─────────────────────────────────────────────────────────────┐
│ 1. SERVER STATE (Dữ liệu từ Supabase, API, DB)               │
│    -> Quản lý bởi Next.js Server Components, Server Actions │
│    -> Tái xác thực bằng revalidatePath / revalidateTag      │
└─────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────┐
│ 2. URL STATE (Trang, Bộ lọc, Tab, Sắp xếp)                  │
│    -> Quản lý bằng nuqs hoặc useSearchParams, useRouter      │
│    -> Chia sẻ được liên kết, giữ trạng thái khi F5           │
└─────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────┐
│ 3. FORM STATE (Dữ liệu đang nhập, lỗi validation)           │
│    -> Quản lý bởi React Hook Form + Zod                      │
└─────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────┐
│ 4. LOCAL UI STATE (Đóng mở modal, tooltip, dropdown toggle) │
│    -> Quản lý bởi useState / useReducer cục bộ              │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. QUY CHUẨN URL SEARCH PARAMS LÀ SINGLE SOURCE OF TRUTH

Khi xây dựng các tính năng có bộ lọc (filter), tìm kiếm (search), hoặc phân trang (pagination):
- **Không lưu bộ lọc trong `useState` cục bộ**: Vì khi người dùng F5 hoặc chia sẻ link, toàn bộ điều kiện lọc sẽ bị mất.
- **Bắt buộc đồng bộ vào URL**:
  - `?page=2&status=PENDING&q=NguyenVanA`
  - Đọc từ Server Component hoặc `useSearchParams` trên Client.
  - Sử dụng `useTransition` kết hợp debounce để không gây lag gõ phím.

---

## 3. MUTATION & CẬP NHẬT GIAO DIỆN TỨC THỜI (OPTIMISTIC UI)

Người dùng thật không thích cảm giác bấm nút và chờ 2 giây quay vòng mà không biết hệ thống đã nhận lệnh chưa.

### Quy tắc Optimistic Updates:
1. **Phản hồi tức thì**: Cập nhật trạng thái hiển thị ngay lập tức khi người dùng bấm thao tác (ví dụ: chuyển trạng thái "Đã duyệt").
2. **Gọi Server Action ngầm**: Thực thi Server Action trong `useTransition`.
3. **Rollback an toàn khi lỗi**: Nếu Server Action trả về thất bại (`error`), khôi phục lại trạng thái cũ và hiển thị thông báo lỗi (Toast Notification) rõ ràng.

```tsx
// Pattern chuẩn cho Optimistic Action:
const [optimisticStatus, setOptimisticStatus] = useOptimistic(
  currentStatus,
  (state, newStatus) => newStatus
);

const handleAction = async (newStatus: string) => {
  startTransition(async () => {
    setOptimisticStatus(newStatus);
    const res = await updateStatusAction(recordId, newStatus);
    if (!res.success) {
      toast.error(res.error.message || "Thao tác không thành công");
    }
  });
};
```
