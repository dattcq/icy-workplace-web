/**
 * Helper định dạng thời gian và ngày tháng chuẩn Việt Nam (GMT+7)
 * Tự động nhận diện ISO Timestamp hoặc chuỗi HH:mm
 */
export function formatTimeVN(timestampOrTimeStr?: string | null): string {
  if (!timestampOrTimeStr) return "--:--";
  
  // Nếu là ISO Timestamp từ Postgres TIMESTAMPTZ (ví dụ: 2026-09-07T09:15:00+00:00)
  if (timestampOrTimeStr.includes("T")) {
    const d = new Date(timestampOrTimeStr);
    if (!isNaN(d.getTime())) {
      return d.toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Ho_Chi_Minh",
      });
    }
  }

  // Nếu là chuỗi thời gian HH:mm hoặc HH:mm:ss
  if (timestampOrTimeStr.includes(":")) {
    return timestampOrTimeStr.slice(0, 5);
  }

  return timestampOrTimeStr;
}

export function formatDateVN(dateStr?: string | null): string {
  if (!dateStr) return "--";
  if (dateStr.includes("-")) {
    const parts = dateStr.slice(0, 10).split("-");
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
  }
  return dateStr;
}

/**
 * Lấy ngày hôm nay định dạng YYYY-MM-DD chuẩn múi giờ Việt Nam (GMT+7)
 */
export function getTodayDateVN(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
}

