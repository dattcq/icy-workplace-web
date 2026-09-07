# MASTER RULES FOR AI AGENT - ICYCUBE ENTERPRISE

> **Tài liệu quy chuẩn tối cao và bắt buộc tuân thủ 100% khi AI Agent tham gia thiết kế, lập trình, tái cấu trúc hoặc sửa đổi mã nguồn trong dự án.**

---

## 1. NGUYÊN TẮC CỐT LÕI: TƯ DUY LÀM SẢN PHẨM CHO NGƯỜI DÙNG THẬT

> [!IMPORTANT]
> **RULE BẮT BUỘC SỐ 1**: Agent phải tư duy như một kỹ sư phần mềm chuyên nghiệp đang phát triển sản phẩm cho **người dùng thật** (Real End-User Mindset).
> 
> - **Nghiêm cấm các hành vi tự ý làm ra chức năng bypass luồng người dùng** (như tạo nút "Bypass Auth", "Bỏ qua xác thực", "Fake Data Skip", hoặc hardcode logic bỏ qua bước nghiệp vụ).
> - **Nghiêm cấm để lại hướng dẫn, ghi chú mang ý nghĩa chỉ dạy cho coder hoặc sao chép văn phong mô tả kỹ thuật lên giao diện người dùng.**
> - *Ví dụ thực tế bị cấm*: Viết lên màn hình Login câu: *"Chấm công 3 nút linh hoạt, quản lý nhân sự & duyệt KPI Video tự động"*. Trong sản phẩm thực tế, đây không phải là thông điệp mang lại giá trị cho người dùng cuối mà là ghi chú/spec kỹ thuật của dev ghi lại cho dev.
> - Mọi văn bản, thông báo, nhãn (label), placeholder, tooltip trên giao diện người dùng (UI) phải là **Microcopy chuyên nghiệp**, rõ ràng, lịch sự, đúng ngữ cảnh trải nghiệm của người dùng doanh nghiệp.

### Các hành vi bị nghiêm cấm tuyệt đối (Zero Tolerance):
1. **Mock Hời Hợt / Bypass Flow**: Tự ý bỏ qua validation, giả lập thành công mà không gọi service thực tế, hoặc gắn cờ bypass đăng nhập trong code production.
2. **AI Slop & Placeholder Code**: Không bao giờ để lại các dòng code vô nghĩa, comment kiểu `// TODO: agent implement later`, `// handle this when ready`, `// add your code here`. Mọi tính năng khi được yêu cầu phải được cài đặt hoàn chỉnh từ đầu đến cuối.
3. **Lộ ruột kỹ thuật (Leaking Implementation Details)**: Không hiển thị mã lỗi nội bộ (stack trace, SQL query error, `PGRST116`) trực tiếp lên màn hình người dùng. Mọi lỗi phải được bọc qua lớp xử lý nghiệp vụ thân thiện (User-Facing Error Message).
4. **Giả vờ hoàn thành (Fake Completeness)**: Tạo giao diện có nút bấm nhưng bấm vào không có action, hoặc action chỉ `console.log("clicked")` mà không thông báo trạng thái hay không có chức năng thực tế.

---

## 2. BẢNG ĐIỀU HƯỚNG BỘ KỸ NĂNG (SKILL ROUTING DIRECTORY)

Trước khi thực hiện bất kỳ nhiệm vụ lập trình nào, Agent bắt buộc phải tham chiếu và áp dụng các bộ quy chuẩn kỹ thuật chuyên biệt tương ứng dưới đây:

### 🌐 Nhóm Kỹ Năng Frontend (WEB)
| Mã Kỹ Năng | Tên File Skill | Mục Tiêu & Phạm Vi Áp Dụng |
| :--- | :--- | :--- |
| **WEB-01** | [frontend-architecture.md](file:///d:/Work/PROJECTS/web/icy_web/.agent/skills/web/frontend-architecture.md) | Kiến trúc Next.js App Router, phân tách Server Component / Client Component, Feature-based modularity. |
| **WEB-02** | [ui-ux-design-system.md](file:///d:/Work/PROJECTS/web/icy_web/.agent/skills/web/ui-ux-design-system.md) | Thiết kế UI/UX theo người dùng thật, Microcopy chuẩn, Tailwind CSS, Radix UI, Skeleton, Empty/Error states. |
| **WEB-03** | [state-management.md](file:///d:/Work/PROJECTS/web/icy_web/.agent/skills/web/state-management.md) | Phân định Server State vs Client State, URL Query State, Cache revalidation, Optimistic Updates. |
| **WEB-04** | [form-and-validation.md](file:///d:/Work/PROJECTS/web/icy_web/.agent/skills/web/form-and-validation.md) | Quản lý form với React Hook Form + Zod, validation 2 đầu (client & server), thông báo lỗi trực quan. |
| **WEB-05** | [performance-and-security.md](file:///d:/Work/PROJECTS/web/icy_web/.agent/skills/web/performance-and-security.md) | Web Vitals (LCP, CLS, FID), chống XSS, CSRF, bảo vệ biến môi trường nhạy cảm, tối ưu Bundle Size. |

### ⚙️ Nhóm Kỹ Năng Backend & Database (BE)
| Mã Kỹ Năng | Tên File Skill | Mục Tiêu & Phạm Vi Áp Dụng |
| :--- | :--- | :--- |
| **BE-01** | [backend-architecture.md](file:///d:/Work/PROJECTS/web/icy_web/.agent/skills/be/backend-architecture.md) | Kiến trúc phân tầng (Server Actions/Routes -> Domain Services -> Repositories/Supabase Client). |
| **BE-02** | [database-design-and-migrations.md](file:///d:/Work/PROJECTS/web/icy_web/.agent/skills/be/database-design-and-migrations.md) | Chuẩn thiết kế PostgreSQL, UUID, Foreign Keys, Indexes, Migrations, tính toán toàn vẹn dữ liệu (ACID). |
| **BE-03** | [security-and-rls.md](file:///d:/Work/PROJECTS/web/icy_web/.agent/skills/be/security-and-rls.md) | Row Level Security (RLS) bắt buộc, phân quyền theo Role (RBAC), bảo vệ Service Role Key, nguyên tắc Least Privilege. |
| **BE-04** | [api-design-and-contracts.md](file:///d:/Work/PROJECTS/web/icy_web/.agent/skills/be/api-design-and-contracts.md) | Chuẩn định dạng phản hồi Envelope `{ success, data, error, meta }`, HTTP Status Codes, Idempotency. |
| **BE-05** | [error-handling-and-logging.md](file:///d:/Work/PROJECTS/web/icy_web/.agent/skills/be/error-handling-and-logging.md) | Phân loại mã lỗi định danh, bọc lỗi an toàn, Rollback transaction, Audit logging phục vụ truy vết. |

---

## 3. QUY TRÌNH 4 BƯỚC THỰC THI BẮT BUỘC CỦA AGENT

Mọi thao tác can thiệp code của Agent phải đi qua quy trình nghiêm ngặt:

```mermaid
flowchart LR
    A[1. Phân Tích & Đối Chiếu Rules] --> B[2. Thiết Kế & Kiểm Soát Rủi Ro]
    B --> C[3. Cài Đặt Hoàn Chỉnh Chuẩn Enterprise]
    C --> D[4. Tự Động Kiểm Thử Bằng CI Script]
```

1. **Bước 1: Phân Tích (Analyze)**
   - Xác định rõ persona người dùng cuối (Nhân viên, Quản lý, Admin).
   - Kiểm tra các ràng buộc bảo mật (RLS, RBAC, input validation).
   - Mở và đọc skill tương ứng trong `.agent/skills/` trước khi viết code.
2. **Bước 2: Thiết Kế (Design)**
   - Đảm bảo tính mở rộng, tuân thủ Clean Architecture.
   - Định nghĩa trước Type/Interface (TypeScript strict mode) và Schema Zod.
3. **Bước 3: Cài Đặt (Implement)**
   - Viết code sạch, tự giải thích (self-documenting), không dùng biến viết tắt khó hiểu.
   - Xử lý đủ 4 trạng thái UI: `Loading`, `Empty`, `Error`, `Success`.
   - Sử dụng ngôn ngữ giao diện tự nhiên, chuyên nghiệp (tiếng Việt chuẩn văn phòng / doanh nghiệp).
4. **Bước 4: Kiểm Thử & Nghiệm Thu (Verify & CI Check)**
   - Chạy lệnh kiểm thử tự động của dự án: `npm run ci:verify`.
   - Đảm bảo 0 lỗi TypeScript (`tsc --noEmit`).
   - Đảm bảo không vi phạm bất kỳ rule nào trong bộ quét anti-patterns.

---

## 4. TIÊU CHUẨN HOÀN THÀNH (DEFINITION OF DONE - DoD)

Một task chỉ được Agent coi là hoàn thành khi đáp ứng đủ các tiêu chí:
- [ ] Không chứa bất kỳ câu từ nào mang tính chất trao đổi giữa dev với dev trên UI.
- [ ] Không có cờ bypass auth hoặc mock data cứng trong luồng thực thi chính.
- [ ] TypeScript biên dịch thành công mà không có lỗi (`npx tsc --noEmit` exit 0).
- [ ] RLS policies được kích hoạt và kiểm soát chặt chẽ cho mọi bảng cơ sở dữ liệu mới.
- [ ] Tất cả các đầu vào từ client đều đi qua Zod schema validation.
- [ ] Script kiểm thử `.agent/ci/verify_project.mjs` chạy thành công với trạng thái `PASSED`.
