# SKILL WEB-01: KIẾN TRÚC FRONTEND DOANH NGHIỆP (FRONTEND ARCHITECTURE)

> **Phạm vi áp dụng**: Áp dụng cho toàn bộ cấu trúc dự án Next.js App Router, quản lý Component, Phân tầng logic và Tổ chức thư mục.

---

## 1. NGUYÊN TẮC KIẾN TRÚC TỔ CHỨC THƯ MỤC (FEATURE-BASED)

Dự án tuân thủ cấu trúc **Feature-driven Architecture** (theo tính năng nghiệp vụ), không gom toàn bộ file vào một thư mục dùng chung khổng lồ:

```text
src/
├── app/                        # Next.js App Router (Chỉ định nghĩa Route, Layout, Page wrapper)
│   ├── (auth)/login/page.tsx
│   └── (dashboard)/attendance/page.tsx
├── features/                   # Từng module nghiệp vụ khép kín
│   ├── auth/
│   │   ├── actions/            # Server Actions phục vụ riêng cho module
│   │   ├── components/         # UI components chỉ dùng trong module
│   │   ├── hooks/              # Custom hooks nghiệp vụ
│   │   ├── services/           # Logic giao tiếp API / Data fetching
│   │   ├── types/              # TypeScript types & interfaces
│   │   └── utils/              # Helper functions đặc thù
│   └── attendance/             # Module chấm công...
├── components/                 # UI components dùng chung toàn hệ thống (Shadcn/UI, Design System)
│   ├── ui/                     # Button, Dialog, Input, Dropdown, Table...
│   └── shared/                 # Navbar, Sidebar, PageHeader, EmptyState, DataTable...
├── lib/                        # Thư viện dùng chung cấu hình (supabase, utils, constants)
└── types/                      # Type dùng chung toàn ứng dụng (Database, UserSession, v.v.)
```

---

## 2. RANH GIỚI SERVER COMPONENT (RSC) & CLIENT COMPONENT

Next.js App Router ưu tiên tối đa Server Components để giảm kích thước bundle JavaScript gửi về client:

### Quy tắc bất di bất dịch:
1. **Mặc định là Server Component**: Mọi file trong `app/` và `components/` là Server Component trừ khi bắt buộc có tương tác người dùng.
2. **Chỉ dùng `"use client"` khi thực sự cần**:
   - Có sử dụng React Hooks: `useState`, `useEffect`, `useTransition`, `useRef`.
   - Có event listener: `onClick`, `onChange`, `onSubmit`.
   - Có sử dụng API trình duyệt: `window`, `localStorage`, `navigator`.
   - Có sử dụng thư viện UI bên ngoài phụ thuộc client context (Radix dialog, Sonner toast).
3. **Đẩy Client Component xuống lá cây (Leaves of DOM Tree)**:
   - *Không* đặt `"use client"` ở cấp độ `layout.tsx` hoặc `page.tsx` nếu bên trong chỉ có 1 nút bấm cần tương tác. Hãy tách riêng nút bấm đó thành component con có `"use client"`.

```tsx
// ❌ SAI: Biến toàn bộ trang thành Client Component chỉ vì 1 nút bấm
// app/(dashboard)/page.tsx
"use client";
export default function Page() {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <ServerDataList /> {/* Bị ép chạy trên Client */}
      <button onClick={() => setOpen(true)}>Thao tác</button>
    </div>
  );
}

// ✅ ĐÚNG: Giữ Page là Server Component, đẩy Client Component ra riêng
// app/(dashboard)/page.tsx
export default async function Page() {
  const data = await getDashboardData();
  return (
    <div>
      <ServerDataList data={data} />
      <ActionModalButton />
    </div>
  );
}
```

---

## 3. TÁCH BẠCH GIAO DIỆN (UI) VÀ LOGIC NGHIỆP VỤ (SEPARATION OF CONCERNS)

1. **Pure Presentation Components**: Các component trình bày chỉ nhận `props` và render JSX, không tự ý chèn logic gọi API hoặc mutate dữ liệu phức tạp.
2. **Custom Hooks / Server Actions**: Đưa toàn bộ luồng xử lý dữ liệu phức tạp, debounce, kiểm tra quyền vào Custom Hook hoặc Server Action chuyên biệt.
3. **Tuyệt đối không hardcode logic nghiệp vụ trong thẻ JSX**: Tránh viết inline callback hàng chục dòng bên trong thuộc tính `onClick`.
