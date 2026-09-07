import { NextResponse, type NextRequest } from "next/server";
import { TimekeepingService } from "@/features/timekeeping/services/timekeeping-service";

export async function GET(request: NextRequest) {
  return handleAutoCheckout(request);
}

export async function POST(request: NextRequest) {
  return handleAutoCheckout(request);
}

async function handleAutoCheckout(request: NextRequest) {
  try {
    // Kiểm tra bảo mật Cron Secret (nếu cấu hình)
    const authHeader = request.headers.get("authorization");
    const searchSecret = request.nextUrl.searchParams.get("secret");
    const cronSecret = process.env.CRON_SECRET || "icy_cron_secret_key_2026";

    const isAuthorized =
      authHeader === `Bearer ${cronSecret}` || searchSecret === cronSecret;

    // Trong môi trường development cho phép trigger trực tiếp để kiểm thử
    const isDev = process.env.NODE_ENV !== "production";

    if (!isAuthorized && !isDev) {
      return NextResponse.json(
        { success: false, message: "Không có quyền kích hoạt Cron Job này." },
        { status: 401 }
      );
    }

    // Thực hiện tự động đóng ca 23:59
    const result = await TimekeepingService.runAutoCheckoutCron();

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      processedCount: result.processedCount,
      message: `Đã tự động đóng ${result.processedCount} ca làm việc lúc 23:59. Các ca này được đánh dấu trạng thái Chờ Duyệt (PENDING_APPROVAL).`,
      records: result.records,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.message || "Xảy ra lỗi trong quá trình tự động đóng ca 23:59.",
      },
      { status: 500 }
    );
  }
}
