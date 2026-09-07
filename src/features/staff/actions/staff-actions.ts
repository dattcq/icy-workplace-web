"use server";

import { revalidatePath } from "next/cache";
import type { Profile, UserRole } from "@/types/database";
import {
  isMockMode,
  MOCK_USERS,
  addOrUpdateMockUser,
  removeMockUser,
  cleanCorruptedMockUsers,
} from "@/features/auth/utils/mock-data";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/features/auth/actions/auth-actions";
import { normalizePhoneNumber, isValidVietnamesePhone } from "../utils/excel-helper";

export interface CreateStaffInput {
  fullName: string;
  phone: string;
  role: UserRole;
  hourlyRate?: number;
  gender?: string;
  address?: string;
  email?: string;
}

/**
 * Lấy danh sách toàn bộ nhân sự hệ thống
 * Tự động lọc bỏ các bản ghi rác/dòng tiêu đề nếu từng bị import nhầm
 */
export async function getStaffListServer(): Promise<Profile[]> {
  const { user } = await getCurrentUser();
  if (!user) return [];

  const filterBogus = (profiles: Profile[]) =>
    profiles.filter(
      (p) =>
        !p.full_name.includes("(*)") &&
        !p.full_name.includes("Họ và Tên") &&
        !(p.phone && (p.phone.includes("(*)") || p.phone.includes("SốĐiệnThoại")))
    );

  if (isMockMode()) {
    cleanCorruptedMockUsers();
    return filterBogus(MOCK_USERS.map((u) => u.profile));
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (error || !data) {
      return filterBogus(MOCK_USERS.map((u) => u.profile));
    }

    return filterBogus(data as Profile[]);
  } catch {
    return filterBogus(MOCK_USERS.map((u) => u.profile));
  }
}

/**
 * Thêm 1 nhân viên mới trực tiếp từ web
 * - Validate bắt buộc Họ tên & Số điện thoại
 * - Kiểm tra định dạng 10 chữ số
 * - Bắt trùng số điện thoại
 * - Tự động tạo tài khoản đăng nhập với Username = SĐT, Mật khẩu = icy@<SĐT>
 */
export async function addSingleStaffServer(
  input: CreateStaffInput
): Promise<{ success: boolean; profile?: Profile; message: string }> {
  try {
    const { profile: adminProfile } = await getCurrentUser();
    if (!adminProfile || adminProfile.role !== "ADMIN") {
      return { success: false, message: "Bạn không có quyền quản trị để thực hiện thao tác này." };
    }

    const trimmedName = input.fullName.trim();
    const cleanPhone = normalizePhoneNumber(input.phone);

    // 1. Validate 2 trường bắt buộc
    if (!trimmedName) {
      return { success: false, message: "Họ và tên nhân viên là bắt buộc." };
    }
    if (!cleanPhone) {
      return { success: false, message: "Số điện thoại nhân viên là bắt buộc." };
    }

    // 2. Kiểm tra độ dài & định dạng SĐT
    if (cleanPhone.length !== 10) {
      return {
        success: false,
        message: `Số điện thoại "${input.phone}" không đúng độ dài: phải gồm đúng 10 chữ số (hiện tại có ${cleanPhone.length} số).`,
      };
    }
    if (!isValidVietnamesePhone(cleanPhone)) {
      return {
        success: false,
        message: `Số điện thoại "${cleanPhone}" không hợp lệ. Vui lòng nhập đúng 10 chữ số bắt đầu bằng 0 (ví dụ: 0984123567).`,
      };
    }

    // 3. Bắt trùng Số điện thoại trong hệ thống
    const currentStaffList = await getStaffListServer();
    const isPhoneExisted = currentStaffList.some(
      (s) => s.phone && normalizePhoneNumber(s.phone) === cleanPhone
    );
    if (isPhoneExisted) {
      return {
        success: false,
        message: `Số điện thoại ${cleanPhone} đã tồn tại trong hệ thống (thuộc nhân viên khác). Mỗi nhân viên phải có 1 số điện thoại duy nhất.`,
      };
    }

    const generatedEmail = input.email?.trim() || `${cleanPhone}@icy.vn`;
    const defaultPassword = `icy@${cleanPhone}`;
    const newId = `staff-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    const newProfile: Profile = {
      id: newId,
      email: generatedEmail,
      full_name: trimmedName,
      phone: cleanPhone,
      role: input.role,
      hourly_rate: input.role === "STAFF_ONLINE" ? 0 : Number(input.hourlyRate || 0),
      avatar_url: null,
      status: "ACTIVE",
      gender: input.gender?.trim() || null,
      address: input.address?.trim() || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    if (isMockMode()) {
      addOrUpdateMockUser({
        id: newId,
        email: generatedEmail,
        passwords: ["123456", defaultPassword],
        profile: newProfile,
      });

      revalidatePath("/admin/staff");
      return {
        success: true,
        profile: newProfile,
        message: `Đã thêm nhân viên ${trimmedName}. Tài khoản: ${cleanPhone} | Mật khẩu: ${defaultPassword}`,
      };
    }

    // Supabase Mode
    try {
      const { createAdminClient } = await import("@/lib/supabase/admin");
      const adminClient = createAdminClient();

      const { data: newUser, error: createAuthError } =
        await adminClient.auth.admin.createUser({
          email: generatedEmail,
          password: defaultPassword,
          email_confirm: true,
          user_metadata: {
            full_name: trimmedName,
            role: input.role,
            hourly_rate: input.role === "STAFF_ONLINE" ? 0 : Number(input.hourlyRate || 0),
            phone: cleanPhone,
            gender: input.gender?.trim() || null,
            address: input.address?.trim() || null,
          },
        });

      if (createAuthError || !newUser?.user) {
        return {
          success: false,
          message: createAuthError?.message || "Không thể tạo tài khoản xác thực cho nhân viên.",
        };
      }

      // Thử lưu đầy đủ các trường (bao gồm gender, address nếu bảng đã có cột)
      const profilePayload: Record<string, any> = {
        id: newUser.user.id,
        email: generatedEmail,
        full_name: trimmedName,
        phone: cleanPhone,
        role: input.role,
        hourly_rate: input.role === "STAFF_ONLINE" ? 0 : Number(input.hourlyRate || 0),
        status: "ACTIVE",
        gender: input.gender?.trim() || null,
        address: input.address?.trim() || null,
      };

      let { data: updatedProfile, error: upsertError } = await (
        adminClient.from("profiles") as any
      )
        .upsert(profilePayload)
        .select()
        .single();

      // Nếu bảng profiles trên Supabase chưa tạo cột address hoặc gender (báo lỗi schema cache)
      // Tự động bỏ 2 cột này và upsert lại (dữ liệu vẫn được bảo toàn trong user_metadata)
      if (
        upsertError &&
        (upsertError.message?.includes("column") ||
          upsertError.code === "PGRST204" ||
          upsertError.message?.includes("schema cache") ||
          upsertError.message?.includes("address") ||
          upsertError.message?.includes("gender"))
      ) {
        delete profilePayload.gender;
        delete profilePayload.address;
        const retry = await (adminClient.from("profiles") as any)
          .upsert(profilePayload)
          .select()
          .single();
        updatedProfile = retry.data;
        upsertError = retry.error;
      }

      if (upsertError) {
        // Rollback tài khoản Auth nếu không thể lưu hồ sơ
        try {
          await adminClient.auth.admin.deleteUser(newUser.user.id);
        } catch {
          // ignore
        }
        return { success: false, message: upsertError.message || "Không thể lưu hồ sơ nhân viên." };
      }

      revalidatePath("/admin/staff");
      return {
        success: true,
        profile: {
          ...(updatedProfile as unknown as Profile),
          gender: input.gender?.trim() || null,
          address: input.address?.trim() || null,
        },
        message: `Đã thêm nhân viên ${trimmedName}. Tài khoản: ${cleanPhone} | Mật khẩu: ${defaultPassword}`,
      };
    } catch (dbErr: any) {
      return { success: false, message: dbErr.message || "Lỗi khi kết nối cơ sở dữ liệu Supabase." };
    }
  } catch (error: any) {
    return { success: false, message: error.message || "Đã xảy ra lỗi khi thêm nhân viên." };
  }
}

/**
 * Import danh sách nhân viên hàng loạt từ file Excel
 * - Kiểm tra bắt buộc Họ tên & SĐT
 * - Tự động chuẩn hóa SĐT, giữ nguyên số 0 ở đầu
 * - Bắt trùng SĐT trong file và trong hệ thống
 */
export async function importStaffBatchServer(
  staffList: CreateStaffInput[]
): Promise<{ success: boolean; count: number; skippedCount: number; message: string }> {
  try {
    const { profile: adminProfile } = await getCurrentUser();
    if (!adminProfile || adminProfile.role !== "ADMIN") {
      return { success: false, count: 0, skippedCount: 0, message: "Bạn không có quyền thực hiện import." };
    }

    if (!staffList || staffList.length === 0) {
      return { success: false, count: 0, skippedCount: 0, message: "Danh sách nhân viên import trống." };
    }

    // Lấy toàn bộ SĐT hiện có trong hệ thống để đối chiếu trùng
    const currentStaffList = await getStaffListServer();
    const systemPhones = new Set(
      currentStaffList.map((s) => (s.phone ? normalizePhoneNumber(s.phone) : "")).filter(Boolean)
    );

    const batchSeenPhones = new Set<string>();
    let successCount = 0;
    let skippedCount = 0;

    for (const item of staffList) {
      const trimmedName = item.fullName.trim();
      const cleanPhone = normalizePhoneNumber(item.phone);

      // Bỏ qua dòng tiêu đề hoặc không hợp lệ nếu lọt qua
      if (
        !trimmedName ||
        !cleanPhone ||
        trimmedName.includes("(*)") ||
        trimmedName.includes("Họ và Tên") ||
        cleanPhone.includes("(*)") ||
        cleanPhone.includes("SốĐiệnThoại")
      ) {
        skippedCount++;
        continue;
      }

      // Kiểm tra định dạng SĐT
      if (!isValidVietnamesePhone(cleanPhone)) {
        skippedCount++;
        continue;
      }

      // Kiểm tra trùng SĐT trong hệ thống hoặc trùng trong chính mẻ import
      if (systemPhones.has(cleanPhone) || batchSeenPhones.has(cleanPhone)) {
        skippedCount++;
        continue;
      }

      batchSeenPhones.add(cleanPhone);
      systemPhones.add(cleanPhone);

      const generatedEmail = item.email?.trim() || `${cleanPhone}@icy.vn`;
      const defaultPassword = `icy@${cleanPhone}`;
      const newId = `staff-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

      const newProfile: Profile = {
        id: newId,
        email: generatedEmail,
        full_name: trimmedName,
        phone: cleanPhone,
        role: item.role,
        hourly_rate: item.role === "STAFF_ONLINE" ? 0 : Number(item.hourlyRate || 0),
        avatar_url: null,
        status: "ACTIVE",
        gender: item.gender?.trim() || null,
        address: item.address?.trim() || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      if (isMockMode()) {
        addOrUpdateMockUser({
          id: newId,
          email: generatedEmail,
          passwords: ["123456", defaultPassword],
          profile: newProfile,
        });
        successCount++;
      } else {
        try {
          const { createAdminClient } = await import("@/lib/supabase/admin");
          const adminClient = createAdminClient();

          const { data: newUser, error: createAuthError } =
            await adminClient.auth.admin.createUser({
              email: generatedEmail,
              password: defaultPassword,
              email_confirm: true,
              user_metadata: {
                full_name: trimmedName,
                role: item.role,
                hourly_rate: item.role === "STAFF_ONLINE" ? 0 : Number(item.hourlyRate || 0),
                phone: cleanPhone,
                gender: item.gender?.trim() || null,
                address: item.address?.trim() || null,
              },
            });

          if (!createAuthError && newUser?.user) {
            const batchProfilePayload: Record<string, any> = {
              id: newUser.user.id,
              email: generatedEmail,
              full_name: trimmedName,
              phone: cleanPhone,
              role: item.role,
              hourly_rate: item.role === "STAFF_ONLINE" ? 0 : Number(item.hourlyRate || 0),
              status: "ACTIVE",
              gender: item.gender?.trim() || null,
              address: item.address?.trim() || null,
            };

            let { error: batchUpsertError } = await (adminClient.from("profiles") as any).upsert(batchProfilePayload);

            // Fallback nếu profiles table chưa có cột address hoặc gender
            if (
              batchUpsertError &&
              (batchUpsertError.message?.includes("column") ||
                batchUpsertError.code === "PGRST204" ||
                batchUpsertError.message?.includes("schema cache") ||
                batchUpsertError.message?.includes("address") ||
                batchUpsertError.message?.includes("gender"))
            ) {
              delete batchProfilePayload.gender;
              delete batchProfilePayload.address;
              const retryRes = await (adminClient.from("profiles") as any).upsert(batchProfilePayload);
              batchUpsertError = retryRes.error;
            }

            if (!batchUpsertError) {
              successCount++;
            } else {
              // Rollback auth user nếu không lưu được profile
              try {
                await adminClient.auth.admin.deleteUser(newUser.user.id);
              } catch {
                // ignore
              }
              skippedCount++;
            }
          } else {
            skippedCount++;
          }
        } catch {
          skippedCount++;
        }
      }
    }

    revalidatePath("/admin/staff");
    return {
      success: true,
      count: successCount,
      skippedCount,
      message:
        skippedCount > 0
          ? `Đã import thành công ${successCount} nhân viên. Bỏ qua ${skippedCount} nhân viên (do thiếu dữ liệu hoặc trùng SĐT).`
          : `Đã import thành công toàn bộ ${successCount} nhân viên vào hệ thống.`,
    };
  } catch (error: any) {
    return { success: false, count: 0, skippedCount: 0, message: error.message || "Lỗi khi import danh sách nhân viên." };
  }
}

export interface UpdateStaffInput {
  full_name?: string;
  phone?: string;
  role?: UserRole;
  hourly_rate?: number;
  gender?: string;
  address?: string;
  email?: string;
  status?: "ACTIVE" | "INACTIVE";
}

/**
 * Cập nhật toàn bộ thông tin hoặc trạng thái hoạt động của nhân viên
 */
export async function updateStaffServer(
  staffId: string,
  updates: UpdateStaffInput
): Promise<{ success: boolean; message: string }> {
  try {
    const { profile: adminProfile } = await getCurrentUser();
    if (!adminProfile || adminProfile.role !== "ADMIN") {
      return { success: false, message: "Không có quyền quản trị viên." };
    }

    if (adminProfile.id === staffId && updates.status === "INACTIVE") {
      return { success: false, message: "Bạn không thể vô hiệu hóa tài khoản quản trị của chính mình." };
    }

    // Nếu cập nhật SĐT, kiểm tra độ dài và trùng lặp
    let cleanPhone: string | undefined;
    if (updates.phone !== undefined) {
      cleanPhone = normalizePhoneNumber(updates.phone);
      if (!cleanPhone) {
        return { success: false, message: "Số điện thoại không được để trống." };
      }
      if (cleanPhone.length !== 10) {
        return {
          success: false,
          message: `Số điện thoại "${updates.phone}" không đúng độ dài: phải gồm đúng 10 chữ số.`,
        };
      }
      if (!isValidVietnamesePhone(cleanPhone)) {
        return {
          success: false,
          message: `Số điện thoại "${cleanPhone}" không hợp lệ. Vui lòng nhập đúng 10 chữ số bắt đầu bằng 0.`,
        };
      }

      const currentStaffList = await getStaffListServer();
      const isDuplicate = currentStaffList.some(
        (s) => s.id !== staffId && s.phone && normalizePhoneNumber(s.phone) === cleanPhone
      );
      if (isDuplicate) {
        return {
          success: false,
          message: `Số điện thoại ${cleanPhone} đã được sử dụng bởi nhân viên khác.`,
        };
      }
    }

    if (isMockMode()) {
      const user = MOCK_USERS.find((u) => u.id === staffId);
      if (user) {
        if (updates.full_name) user.profile.full_name = updates.full_name.trim();
        if (cleanPhone) user.profile.phone = cleanPhone;
        if (updates.role) {
          user.profile.role = updates.role;
          if (updates.role === "STAFF_ONLINE") {
            user.profile.hourly_rate = 0;
          }
        }
        if (typeof updates.hourly_rate === "number") {
          user.profile.hourly_rate = updates.role === "STAFF_ONLINE" ? 0 : updates.hourly_rate;
        }
        if (updates.status) user.profile.status = updates.status;
        if (typeof updates.gender === "string") user.profile.gender = updates.gender.trim() || null;
        if (typeof updates.address === "string") user.profile.address = updates.address.trim() || null;
        if (typeof updates.email === "string") user.profile.email = updates.email.trim();
        user.profile.updated_at = new Date().toISOString();
      }
      revalidatePath("/admin/staff");
      return { success: true, message: "Cập nhật hồ sơ nhân sự thành công." };
    }

    // Supabase Mode
    const supabase = await createClient();
    const dbPayload: Record<string, any> = {
      updated_at: new Date().toISOString(),
    };

    if (updates.full_name !== undefined) dbPayload.full_name = updates.full_name.trim();
    if (cleanPhone !== undefined) dbPayload.phone = cleanPhone;
    if (updates.role !== undefined) dbPayload.role = updates.role;
    if (updates.hourly_rate !== undefined || updates.role !== undefined) {
      dbPayload.hourly_rate = updates.role === "STAFF_ONLINE" ? 0 : Number(updates.hourly_rate || 0);
    }
    if (updates.status !== undefined) dbPayload.status = updates.status;
    if (updates.gender !== undefined) dbPayload.gender = updates.gender?.trim() || null;
    if (updates.address !== undefined) dbPayload.address = updates.address?.trim() || null;
    if (updates.email !== undefined) dbPayload.email = updates.email?.trim();

    let { error } = await (supabase.from("profiles") as any)
      .update(dbPayload)
      .eq("id", staffId);

    // Fallback nếu bảng profiles chưa có cột gender hoặc address
    if (
      error &&
      (error.message?.includes("column") ||
        error.code === "PGRST204" ||
        error.message?.includes("schema cache") ||
        error.message?.includes("address") ||
        error.message?.includes("gender"))
    ) {
      delete dbPayload.gender;
      delete dbPayload.address;
      const retry = await (supabase.from("profiles") as any)
        .update(dbPayload)
        .eq("id", staffId);
      error = retry.error;
    }

    if (error) {
      return { success: false, message: error.message || "Không thể cập nhật hồ sơ trên Supabase." };
    }

    // Đồng bộ user_metadata trên Supabase Auth
    try {
      const { createAdminClient } = await import("@/lib/supabase/admin");
      const adminClient = createAdminClient();
      const metaUpdates: Record<string, any> = {};
      if (updates.full_name) metaUpdates.full_name = updates.full_name.trim();
      if (cleanPhone) metaUpdates.phone = cleanPhone;
      if (updates.role) metaUpdates.role = updates.role;
      if (dbPayload.hourly_rate !== undefined) metaUpdates.hourly_rate = dbPayload.hourly_rate;
      if (updates.gender !== undefined) metaUpdates.gender = updates.gender?.trim() || null;
      if (updates.address !== undefined) metaUpdates.address = updates.address?.trim() || null;

      const authUpdatePayload: any = { user_metadata: metaUpdates };
      if (updates.email) authUpdatePayload.email = updates.email.trim();

      await adminClient.auth.admin.updateUserById(staffId, authUpdatePayload);
    } catch {
      // Bỏ qua nếu lỗi sync metadata phụ
    }

    revalidatePath("/admin/staff");
    return { success: true, message: "Cập nhật hồ sơ nhân sự thành công." };
  } catch (error: any) {
    return { success: false, message: error.message || "Đã xảy ra lỗi khi cập nhật." };
  }
}

/**
 * Xóa một nhân viên khỏi hệ thống (Dành cho Admin)
 * Không thể tự xóa chính tài khoản Admin hiện tại
 */
export async function deleteStaffServer(
  staffId: string
): Promise<{ success: boolean; message: string }> {
  try {
    const { profile: adminProfile } = await getCurrentUser();
    if (!adminProfile || adminProfile.role !== "ADMIN") {
      return { success: false, message: "Không có quyền quản trị viên." };
    }

    if (adminProfile.id === staffId) {
      return { success: false, message: "Bạn không thể xóa tài khoản của chính mình." };
    }

    if (isMockMode()) {
      removeMockUser(staffId);
      revalidatePath("/admin/staff");
      return { success: true, message: "Đã xóa nhân viên khỏi hệ thống." };
    }

    try {
      const { createAdminClient } = await import("@/lib/supabase/admin");
      const adminClient = createAdminClient();
      await adminClient.auth.admin.deleteUser(staffId);
    } catch {
      const supabase = await createClient();
      const { error } = await supabase.from("profiles").delete().eq("id", staffId);
      if (error) {
        return { success: false, message: error.message || "Không thể xóa nhân viên." };
      }
    }

    revalidatePath("/admin/staff");
    return { success: true, message: "Đã xóa nhân viên khỏi hệ thống." };
  } catch (error: any) {
    return { success: false, message: error.message || "Lỗi khi xóa nhân sự." };
  }
}
