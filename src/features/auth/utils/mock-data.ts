import type { Profile } from "@/types/database";

export const MOCK_SESSION_COOKIE_NAME = "icy_mock_session";

export interface MockAccount {
  id: string;
  email: string;
  passwords: string[];
  profile: Profile;
}

export const MOCK_USERS: MockAccount[] = [
  {
    id: "7aa6ccf4-a75d-44db-90c1-155d5124c3f7",
    email: "0333775388@icy.vn",
    passwords: ["icy.admin@666", "123456"],
    profile: {
      id: "7aa6ccf4-a75d-44db-90c1-155d5124c3f7",
      email: "0333775388@icy.vn",
      full_name: "Admin ICYCUBE",
      phone: "0333775388",
      role: "ADMIN",
      hourly_rate: 0,
      avatar_url: null,
      status: "ACTIVE",
      gender: "Nam",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  },
  {
    id: "mock-admin-001",
    email: "admin@icy.vn",
    passwords: ["123456", "AdminPassword123!"],
    profile: {
      id: "mock-admin-001",
      email: "admin@icy.vn",
      full_name: "Admin ICYCUBE",
      phone: "0901234567",
      role: "ADMIN",
      hourly_rate: 0,
      avatar_url: null,
      status: "ACTIVE",
      gender: "Nam",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  },
  {
    id: "mock-offline-002",
    email: "nv.offline@icy.vn",
    passwords: ["123456", "StaffPassword123!"],
    profile: {
      id: "mock-offline-002",
      email: "nv.offline@icy.vn",
      full_name: "Nguyễn Văn Offline",
      phone: "0902345678",
      role: "STAFF_OFFLINE",
      hourly_rate: 35000,
      avatar_url: null,
      status: "ACTIVE",
      gender: "Nam",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  },
  {
    id: "mock-online-003",
    email: "nv.online@icy.vn",
    passwords: ["123456", "StaffPassword123!"],
    profile: {
      id: "mock-online-003",
      email: "nv.online@icy.vn",
      full_name: "Trần Thị Online",
      phone: "0903456789",
      role: "STAFF_ONLINE",
      hourly_rate: 0,
      avatar_url: null,
      status: "ACTIVE",
      gender: "Nữ",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  },
  {
    id: "offline-004",
    email: "bich.le@icy.vn",
    passwords: ["123456", "icy@0904567890"],
    profile: {
      id: "offline-004",
      email: "bich.le@icy.vn",
      full_name: "Lê Thị Bích",
      phone: "0904567890",
      role: "STAFF_OFFLINE",
      hourly_rate: 38000,
      avatar_url: null,
      status: "ACTIVE",
      gender: "Nữ",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  },
  {
    id: "offline-005",
    email: "trong.tran@icy.vn",
    passwords: ["123456", "icy@0905678901"],
    profile: {
      id: "offline-005",
      email: "trong.tran@icy.vn",
      full_name: "Trần Đình Trọng",
      phone: "0905678901",
      role: "STAFF_OFFLINE",
      hourly_rate: 35000,
      avatar_url: null,
      status: "ACTIVE",
      gender: "Nam",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  },
];

export function isMockMode(): boolean {
  return process.env.NEXT_PUBLIC_USE_MOCK === "true";
}

export function findMockUserByEmail(identifier: string): MockAccount | undefined {
  const normalized = identifier.trim().toLowerCase();
  return MOCK_USERS.find(
    (u) =>
      u.email.toLowerCase() === normalized ||
      (u.profile.phone && u.profile.phone.trim().toLowerCase() === normalized)
  );
}

export function addOrUpdateMockUser(account: MockAccount): void {
  const existingIdx = MOCK_USERS.findIndex(
    (u) =>
      u.id === account.id ||
      (account.profile.phone && u.profile.phone === account.profile.phone)
  );
  if (existingIdx >= 0) {
    MOCK_USERS[existingIdx] = account;
  } else {
    MOCK_USERS.push(account);
  }
}

export function validateMockCredentials(
  identifier: string,
  password: string
): MockAccount | null {
  const user = findMockUserByEmail(identifier);
  if (!user) return null;

  const isValidPassword = user.passwords.includes(password.trim());
  return isValidPassword ? user : null;
}

export function removeMockUser(id: string): void {
  const idx = MOCK_USERS.findIndex((u) => u.id === id);
  if (idx >= 0) {
    MOCK_USERS.splice(idx, 1);
  }
}

export function cleanCorruptedMockUsers(): void {
  for (let i = MOCK_USERS.length - 1; i >= 0; i--) {
    const p = MOCK_USERS[i].profile;
    if (
      p.full_name.includes("(*)") ||
      p.full_name.includes("Họ và Tên") ||
      (p.phone && (p.phone.includes("(*)") || p.phone.includes("SốĐiệnThoại")))
    ) {
      MOCK_USERS.splice(i, 1);
    }
  }
}

export function getMockProfileById(id: string): Profile | null {
  const user = MOCK_USERS.find((u) => u.id === id);
  return user ? user.profile : null;
}
