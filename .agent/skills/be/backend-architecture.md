# SKILL BE-01: KIẾN TRÚC BACKEND DOANH NGHIỆP (BACKEND ARCHITECTURE)

> **Phạm vi áp dụng**: Áp dụng cho Server Actions, API Route Handlers, Phân tầng dịch vụ (Service Layer), và Tương tác Supabase/Database.

---

## 1. MÔ HÌNH PHÂN TẦNG CHUẨN DOANH NGHIỆP (LAYERED ARCHITECTURE)

Tuyệt đối không nhồi nhét toàn bộ logic nghiệp vụ, gọi database và xử lý phản hồi vào trong cùng một file Controller hay Server Action. Kiến trúc backend tuân thủ 3 tầng nghiêm ngặt:

```text
┌─────────────────────────────────────────────────────────────┐
│ 1. TRANSPORT LAYER (Server Actions / Route Handlers)        │
│    - Tiếp nhận Input (FormData / JSON payload)               │
│    - Xác thực định dạng bằng Zod Schema                      │
│    - Kiểm tra Session / User Token hiện tại                  │
│    - Chuyển tiếp vào Service Layer                           │
│    - Đóng gói Response theo chuẩn Envelope                   │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. DOMAIN SERVICE LAYER (Nghiệp vụ cốt lõi)                 │
│    - Thực thi business rules (Tính công, Phạt, Duyệt KPI)   │
│    - Kiểm tra điều kiện logic (Check ca làm việc, Trùng giờ) │
│    - Điều phối nhiều tác vụ và Transactions (gọi Data Layer)│
│    - Ghi log kiểm toán (Audit Trail)                        │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│ 3. DATA ACCESS LAYER (Supabase Repositories / Client)       │
│    - Khởi tạo Supabase Server Client (Cookie-based hoặc RLS)│
│    - Thực thi truy vấn SQL / RPC Functions                   │
│    - Trả về dữ liệu thô (Raw Entities) hoặc Database Error   │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. QUY CHUẨN TỔ CHỨC FILE BACKEND THEO FEATURE

```text
src/features/attendance/
├── actions/
│   └── attendance-actions.ts    # Transport Layer (Server Actions cho UI)
├── services/
│   └── attendance-service.ts    # Domain Service Layer (Logic chấm công, check vị trí)
├── types/
│   └── attendance-types.ts      # DTOs, Payload types, Database models
└── utils/
    └── geo-distance.ts          # Hàm tiện ích tính khoảng cách GPS
```

---

## 3. NGUYÊN TẮC THIẾT KẾ XỬ LÝ IDEMPOTENCY

1. **Thao tác thanh toán / Chấm công / Duyệt đơn**:
   - Phải hỗ trợ cơ chế Idempotent (không bị tạo 2 bản ghi nếu người dùng mạng lag bấm liên tiếp 2 lần).
   - Sử dụng khóa duy nhất (Unique Constraint) trong cơ sở dữ liệu: ví dụ `UNIQUE(user_id, work_date, check_type)`.
   - Nếu bản ghi đã tồn tại, trả về kết quả thành công của bản ghi trước đó thay vì báo lỗi 500 sập hệ thống.
