# SKILL BE-05: XỬ LÝ LỖI VÀ GHI NHẬT KÝ KIỂM TOÁN (ERROR HANDLING & LOGGING)

> **Phạm vi áp dụng**: Áp dụng cho chuẩn hóa lỗi hệ thống, Bảo mật thông tin lỗi, Rollback giao dịch và Ghi nhật ký kiểm toán (Audit Trail).

---

## 1. PHÂN LOẠI MÃ LỖI ĐỊNH DANH (ERROR TAXONOMY)

Tuyệt đối không dùng thông báo lỗi mơ hồ hoặc quăng lỗi thô (`throw new Error("fail")`). Mọi lỗi nghiệp vụ phải được gán mã định danh rõ ràng:

| Mã Lỗi (Code) | Ý Nghĩa Nghiệp Vụ | Thông Điệp Cho Người Dùng Thật |
| :--- | :--- | :--- |
| `E_AUTH_UNAUTHENTICATED` | Chưa đăng nhập hoặc phiên hết hạn | Phiên làm việc đã hết hạn. Vui lòng đăng nhập lại để tiếp tục. |
| `E_AUTH_FORBIDDEN` | Không đủ quyền hạn thao tác | Bạn không có quyền thực hiện thao tác này. Vui lòng liên hệ quản trị viên. |
| `E_VALIDATION_FAILED` | Dữ liệu đầu vào không hợp lệ | Dữ liệu nhập vào chưa đúng yêu cầu. Vui lòng kiểm tra các mục được đánh dấu. |
| `E_ENTITY_NOT_FOUND` | Không tìm thấy bản ghi | Dữ liệu bạn yêu cầu không tồn tại hoặc đã bị xóa. |
| `E_CONFLICT_DUPLICATE` | Trùng lặp dữ liệu (ví dụ đã chấm công) | Bạn đã thực hiện điểm danh cho ca này rồi. Không thể chấm công lại. |
| `E_DATABASE_ERROR` | Sự cố tầng lưu trữ cơ sở dữ liệu | Hệ thống tạm thời không thể lưu dữ liệu. Vui lòng thử lại sau vài giây. |

---

## 2. NGUYÊN TẮC BẢO MẬT KHI XỬ LÝ LỖI (ERROR MASKING)

1. **Không làm rò rỉ Stack Trace ra Client**:
   - Ở môi trường Production, client chỉ nhận được `code` và `message` thân thiện.
   - Stack trace và chi tiết câu query SQL chỉ được ghi vào console máy chủ hoặc dịch vụ giám sát lỗi (như Sentry / Datadog).
2. **Không ghi Log thông tin nhạy cảm (PII / Secrets)**:
   - Nghiêm cấm ghi log mật khẩu (`password`), mã OTP, số thẻ tín dụng hoặc token bí mật vào log.
   - Luôn làm sạch dữ liệu trước khi log:
     ```ts
     const safeLogPayload = { ...payload, password: "[REDACTED]" };
     ```

---

## 3. TOÀN VẸN GIAO DỊCH & ROLLBACK (TRANSACTION SAFETY)

1. **Thao tác nhiều bước liên hoàn**:
   - Khi một nghiệp vụ đòi hỏi ghi vào nhiều bảng (ví dụ: tạo đơn xin nghỉ phép -> trừ ngày phép trong profile -> gửi thông báo), bắt buộc phải thực thi bên trong một Database Transaction hoặc PostgreSQL RPC Function (`BEGIN ... COMMIT / ROLLBACK`).
   - Nếu một bước thất bại, toàn bộ các bước trước đó phải được tự động hoàn tác để tránh tình trạng dữ liệu mồ côi (orphaned records).
