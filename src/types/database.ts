export type UserRole = "ADMIN" | "STAFF_OFFLINE" | "STAFF_ONLINE";

export type TimekeepingStatus = "VALID" | "PENDING_APPROVAL" | "RESOLVED" | "REJECTED";

export type RequestType = "FORGOT_CHECKOUT" | "FORGOT_CHECKIN" | "WRONG_TIME" | "OTHER";

export type RequestStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  phone?: string | null;
  role: UserRole;
  hourly_rate: number;
  avatar_url?: string | null;
  status: "ACTIVE" | "INACTIVE";
  gender?: string | null;
  address?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Timekeeping {
  id: string;
  user_id: string;
  work_date: string; // YYYY-MM-DD
  check_in_at: string | null;
  lunch_start_at: string | null;
  lunch_end_at: string | null;
  check_out_at: string | null;
  total_work_minutes: number;
  status: TimekeepingStatus;
  is_auto_closed: boolean;
  notes?: string | null;
  created_at: string;
  updated_at: string;
  profile?: Profile;
}

export interface TimekeepingRequest {
  id: string;
  timekeeping_id?: string | null;
  user_id: string;
  request_type: RequestType;
  target_date: string;
  requested_check_in?: string | null;
  requested_lunch_start?: string | null;
  requested_lunch_end?: string | null;
  requested_check_out?: string | null;
  reason: string;
  admin_note?: string | null;
  status: RequestStatus;
  reviewed_by?: string | null;
  reviewed_at?: string | null;
  created_at: string;
  profile?: Profile;
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Partial<Profile> & { id: string; email: string; full_name: string; role: UserRole };
        Update: Partial<Profile>;
        Relationships: [];
      };
      timekeeping: {
        Row: Timekeeping;
        Insert: Partial<Timekeeping> & { user_id: string; work_date: string };
        Update: Partial<Timekeeping>;
        Relationships: [];
      };
      timekeeping_requests: {
        Row: TimekeepingRequest;
        Insert: Partial<TimekeepingRequest> & { user_id: string; request_type: RequestType; target_date: string; reason: string };
        Update: Partial<TimekeepingRequest>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      user_role: UserRole;
      timekeeping_status: TimekeepingStatus;
      request_type: RequestType;
      request_status: RequestStatus;
    };
    CompositeTypes: Record<string, never>;
  };
}

