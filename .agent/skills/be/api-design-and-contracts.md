# SKILL BE-04: THIẾT KẾ API VÀ HỢP ĐỒNG DỮ LIỆU (API DESIGN & CONTRACTS)

> **Phạm vi áp dụng**: Chuẩn hóa cấu trúc phản hồi của Server Actions và Route Handlers, Định dạng dữ liệu trao đổi (DTOs), Mã phản hồi HTTP và Phân trang.

---

## 1. ĐỊNH DẠNG PHẢN HỒI CHUẨN DOANH NGHIỆP (ENVELOPE PATTERN)

Mọi Server Action và API Route Handler đều bắt buộc phải trả về dữ liệu theo cấu trúc bọc (Envelope Pattern) đồng nhất. Không bao giờ trả về dữ liệu trần (raw payload) hoặc ném unhandled error ra ngoài:

### Cấu trúc TypeScript chuẩn:
```ts
export type ApiResponse<T> =
  | {
      success: true;
      data: T;
      error: null;
      meta?: {
        timestamp: string;
        page?: number;
        limit?: number;
        total?: number;
      };
    }
  | {
      success: false;
      data: null;
      error: {
        code: string;       // Mã lỗi định danh, ví dụ: 'E_UNAUTHORIZED'
        message: string;    // Thông điệp thân thiện với người dùng (tiếng Việt)
        details?: unknown;  // Chi tiết lỗi validation (tùy chọn)
      };
      meta?: {
        timestamp: string;
      };
    };
```

### Triển khai trong Server Action:
```ts
export async function createAttendanceAction(
  formData: FormData
): Promise<ApiResponse<AttendanceRecord>> {
  try {
    const validated = AttendanceInputSchema.safeParse(Object.fromEntries(formData));
    if (!validated.success) {
      return {
        success: false,
        data: null,
        error: {
          code: "E_VALIDATION_FAILED",
          message: "Dữ liệu chấm công không hợp lệ. Vui lòng kiểm tra lại.",
          details: validated.error.flatten().fieldErrors,
        },
      };
    }

    const record = await attendanceService.checkIn(validated.data);
    return {
      success: true,
      data: record,
      error: null,
      meta: { timestamp: new Date().toISOString() },
    };
  } catch (err: any) {
    return {
      success: false,
      data: null,
      error: {
        code: err.code || "E_INTERNAL_SERVER",
        message: "Không thể thực hiện chấm công vào lúc này. Vui lòng thử lại sau.",
      },
    };
  }
}
```

---

## 2. QUY CHUẨN PHÂN TRANG (PAGINATION STANDARD)

Khi trả về danh sách, luôn tuân thủ chuẩn:
```json
{
  "success": true,
  "data": [ ... ],
  "error": null,
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 154,
    "totalPages": 8,
    "hasNextPage": true,
    "hasPrevPage": false,
    "timestamp": "2026-09-04T10:30:00Z"
  }
}
```
Tránh trả về mảng vô tận không có metadata phân trang, dẫn đến việc client không biết tổng số trang hoặc số lượng kết quả.
