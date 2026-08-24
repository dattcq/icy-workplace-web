-- ==============================================================================
-- ICY WORKPLACE - FULL SCHEMA BOOTSTRAP (ALL-IN-ONE CONSOLIDATED SCRIPT)
-- Use this file to execute all Phase 1 migrations at once in Supabase SQL Editor
-- ==============================================================================

-- ==============================================================================
-- 1. MODULE 1: AUTH, ROLES & PROFILES
-- ==============================================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('ADMIN', 'STAFF_OFFLINE', 'STAFF_ONLINE');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE user_status AS ENUM ('ACTIVE', 'INACTIVE');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    phone TEXT,
    role user_role NOT NULL DEFAULT 'STAFF_OFFLINE',
    hourly_rate NUMERIC NOT NULL DEFAULT 30000,
    avatar_url TEXT,
    status user_status NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_status ON public.profiles(status);

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tr_profiles_updated_at ON public.profiles;
CREATE TRIGGER tr_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
    user_full_name TEXT;
    assigned_role public.user_role;
    user_hourly_rate NUMERIC;
BEGIN
    user_full_name := COALESCE(
        NEW.raw_user_meta_data->>'full_name',
        split_part(NEW.email, '@', 1)
    );

    BEGIN
        assigned_role := COALESCE(
            (NEW.raw_user_meta_data->>'role')::public.user_role,
            'STAFF_OFFLINE'::public.user_role
        );
    EXCEPTION WHEN OTHERS THEN
        assigned_role := 'STAFF_OFFLINE'::public.user_role;
    END;

    user_hourly_rate := COALESCE(
        (NEW.raw_user_meta_data->>'hourly_rate')::NUMERIC,
        30000
    );

    INSERT INTO public.profiles (
        id, email, full_name, phone, role, hourly_rate, status
    ) VALUES (
        NEW.id, NEW.email, user_full_name, NEW.raw_user_meta_data->>'phone',
        assigned_role, user_hourly_rate, 'ACTIVE'
    )
    ON CONFLICT (id) DO UPDATE SET
        email = EXCLUDED.email,
        full_name = EXCLUDED.full_name,
        updated_at = timezone('utc'::text, now());

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS tr_on_auth_user_created ON auth.users;
CREATE TRIGGER tr_on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'ADMIN' AND status = 'ACTIVE'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Profiles are readable by authenticated users" ON public.profiles;
CREATE POLICY "Profiles are readable by authenticated users"
    ON public.profiles FOR SELECT
    TO authenticated
    USING (true);

DROP POLICY IF EXISTS "Users can update their own non-sensitive profile info" ON public.profiles;
CREATE POLICY "Users can update their own non-sensitive profile info"
    ON public.profiles FOR UPDATE
    TO authenticated
    USING (auth.uid() = id)
    WITH CHECK (
        auth.uid() = id
        AND (
            public.is_admin()
            OR (
                role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid())
                AND hourly_rate = (SELECT p.hourly_rate FROM public.profiles p WHERE p.id = auth.uid())
            )
        )
    );

DROP POLICY IF EXISTS "Admins have full access to profiles" ON public.profiles;
CREATE POLICY "Admins have full access to profiles"
    ON public.profiles FOR ALL
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- ==============================================================================
-- 2. MODULE 2: TIMEKEEPING CORE & T1 + T2 CALCULATION
-- ==============================================================================
DO $$ BEGIN
    CREATE TYPE timekeeping_status AS ENUM ('VALID', 'PENDING_APPROVAL', 'RESOLVED', 'REJECTED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS public.timekeeping (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    work_date DATE NOT NULL DEFAULT CURRENT_DATE,
    check_in_at TIMESTAMPTZ,
    lunch_start_at TIMESTAMPTZ,
    lunch_end_at TIMESTAMPTZ,
    check_out_at TIMESTAMPTZ,
    total_work_minutes INTEGER NOT NULL DEFAULT 0,
    status timekeeping_status NOT NULL DEFAULT 'VALID',
    is_auto_closed BOOLEAN NOT NULL DEFAULT FALSE,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    CONSTRAINT unique_user_work_date UNIQUE (user_id, work_date)
);

CREATE INDEX IF NOT EXISTS idx_timekeeping_user_date ON public.timekeeping(user_id, work_date DESC);
CREATE INDEX IF NOT EXISTS idx_timekeeping_work_date ON public.timekeeping(work_date DESC);
CREATE INDEX IF NOT EXISTS idx_timekeeping_status ON public.timekeeping(status);

DROP TRIGGER IF EXISTS tr_timekeeping_updated_at ON public.timekeeping;
CREATE TRIGGER tr_timekeeping_updated_at
    BEFORE UPDATE ON public.timekeeping
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE OR REPLACE FUNCTION public.calculate_timekeeping_minutes()
RETURNS TRIGGER AS $$
DECLARE
    t1_minutes NUMERIC := 0;
    t2_minutes NUMERIC := 0;
    total_minutes NUMERIC := 0;
BEGIN
    IF NEW.check_in_at IS NOT NULL THEN
        IF NEW.lunch_start_at IS NOT NULL AND NEW.lunch_end_at IS NOT NULL THEN
            IF NEW.lunch_start_at > NEW.check_in_at THEN
                t1_minutes := EXTRACT(EPOCH FROM (NEW.lunch_start_at - NEW.check_in_at)) / 60;
            END IF;

            IF NEW.check_out_at IS NOT NULL AND NEW.check_out_at > NEW.lunch_end_at THEN
                t2_minutes := EXTRACT(EPOCH FROM (NEW.check_out_at - NEW.lunch_end_at)) / 60;
            END IF;

            total_minutes := t1_minutes + t2_minutes;

        ELSIF NEW.lunch_start_at IS NOT NULL AND NEW.lunch_end_at IS NULL THEN
            IF NEW.lunch_start_at > NEW.check_in_at THEN
                total_minutes := EXTRACT(EPOCH FROM (NEW.lunch_start_at - NEW.check_in_at)) / 60;
            END IF;

        ELSIF NEW.check_out_at IS NOT NULL THEN
            IF NEW.check_out_at > NEW.check_in_at THEN
                total_minutes := EXTRACT(EPOCH FROM (NEW.check_out_at - NEW.check_in_at)) / 60;
            END IF;
        ELSE
            total_minutes := 0;
        END IF;
    END IF;

    NEW.total_work_minutes := GREATEST(0, ROUND(total_minutes)::INTEGER);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tr_calculate_timekeeping_minutes ON public.timekeeping;
CREATE TRIGGER tr_calculate_timekeeping_minutes
    BEFORE INSERT OR UPDATE OF check_in_at, lunch_start_at, lunch_end_at, check_out_at ON public.timekeeping
    FOR EACH ROW EXECUTE FUNCTION public.calculate_timekeeping_minutes();

ALTER TABLE public.timekeeping ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own timekeeping" ON public.timekeeping;
CREATE POLICY "Users can view their own timekeeping"
    ON public.timekeeping FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Users can insert their own timekeeping" ON public.timekeeping;
CREATE POLICY "Users can insert their own timekeeping"
    ON public.timekeeping FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Users can update their own timekeeping for current date" ON public.timekeeping;
CREATE POLICY "Users can update their own timekeeping for current date"
    ON public.timekeeping FOR UPDATE
    TO authenticated
    USING (
        (auth.uid() = user_id AND work_date = CURRENT_DATE)
        OR public.is_admin()
    )
    WITH CHECK (
        (auth.uid() = user_id AND work_date = CURRENT_DATE)
        OR public.is_admin()
    );

DROP POLICY IF EXISTS "Admins have full delete access on timekeeping" ON public.timekeeping;
CREATE POLICY "Admins have full delete access on timekeeping"
    ON public.timekeeping FOR DELETE
    TO authenticated
    USING (public.is_admin());

-- ==============================================================================
-- 3. MODULE 3: TIMEKEEPING REQUESTS & AUTO-APPROVAL WORKFLOW
-- ==============================================================================
DO $$ BEGIN
    CREATE TYPE request_type AS ENUM ('FORGOT_CHECKOUT', 'FORGOT_CHECKIN', 'WRONG_TIME', 'OTHER');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE request_status AS ENUM ('PENDING', 'APPROVED', 'REJECTED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS public.timekeeping_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    timekeeping_id UUID REFERENCES public.timekeeping(id) ON DELETE SET NULL,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    request_type request_type NOT NULL DEFAULT 'FORGOT_CHECKOUT',
    target_date DATE NOT NULL,
    requested_check_in TIMESTAMPTZ,
    requested_lunch_start TIMESTAMPTZ,
    requested_lunch_end TIMESTAMPTZ,
    requested_check_out TIMESTAMPTZ,
    reason TEXT NOT NULL,
    admin_note TEXT,
    status request_status NOT NULL DEFAULT 'PENDING',
    reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_timekeeping_requests_user ON public.timekeeping_requests(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_timekeeping_requests_status ON public.timekeeping_requests(status);
CREATE INDEX IF NOT EXISTS idx_timekeeping_requests_target_date ON public.timekeeping_requests(target_date DESC);

DROP TRIGGER IF EXISTS tr_timekeeping_requests_updated_at ON public.timekeeping_requests;
CREATE TRIGGER tr_timekeeping_requests_updated_at
    BEFORE UPDATE ON public.timekeeping_requests
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE OR REPLACE FUNCTION public.process_approved_timekeeping_request()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'APPROVED' AND (OLD.status IS DISTINCT FROM 'APPROVED') THEN
        IF NEW.timekeeping_id IS NOT NULL THEN
            UPDATE public.timekeeping
            SET
                check_in_at = COALESCE(NEW.requested_check_in, check_in_at),
                lunch_start_at = COALESCE(NEW.requested_lunch_start, lunch_start_at),
                lunch_end_at = COALESCE(NEW.requested_lunch_end, lunch_end_at),
                check_out_at = COALESCE(NEW.requested_check_out, check_out_at),
                status = 'RESOLVED',
                notes = COALESCE(notes || ' | ', '') || 'Duyệt giải trình: ' || NEW.reason,
                updated_at = timezone('utc'::text, now())
            WHERE id = NEW.timekeeping_id;
        ELSE
            INSERT INTO public.timekeeping (
                user_id, work_date, check_in_at, lunch_start_at,
                lunch_end_at, check_out_at, status, notes
            ) VALUES (
                NEW.user_id, NEW.target_date, NEW.requested_check_in,
                NEW.requested_lunch_start, NEW.requested_lunch_end,
                NEW.requested_check_out, 'RESOLVED',
                'Bổ sung qua giải trình: ' || NEW.reason
            )
            ON CONFLICT (user_id, work_date) DO UPDATE SET
                check_in_at = COALESCE(EXCLUDED.check_in_at, public.timekeeping.check_in_at),
                lunch_start_at = COALESCE(EXCLUDED.lunch_start_at, public.timekeeping.lunch_start_at),
                lunch_end_at = COALESCE(EXCLUDED.lunch_end_at, public.timekeeping.lunch_end_at),
                check_out_at = COALESCE(EXCLUDED.check_out_at, public.timekeeping.check_out_at),
                status = 'RESOLVED',
                notes = COALESCE(public.timekeeping.notes || ' | ', '') || 'Duyệt giải trình: ' || NEW.reason,
                updated_at = timezone('utc'::text, now());
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS tr_process_approved_timekeeping_request ON public.timekeeping_requests;
CREATE TRIGGER tr_process_approved_timekeeping_request
    AFTER UPDATE OF status ON public.timekeeping_requests
    FOR EACH ROW EXECUTE FUNCTION public.process_approved_timekeeping_request();

ALTER TABLE public.timekeeping_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own requests, Admins view all" ON public.timekeeping_requests;
CREATE POLICY "Users can view their own requests, Admins view all"
    ON public.timekeeping_requests FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Users can create their own requests" ON public.timekeeping_requests;
CREATE POLICY "Users can create their own requests"
    ON public.timekeeping_requests FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Admins or owners can update pending requests" ON public.timekeeping_requests;
CREATE POLICY "Admins or owners can update pending requests"
    ON public.timekeeping_requests FOR UPDATE
    TO authenticated
    USING (
        (auth.uid() = user_id AND status = 'PENDING')
        OR public.is_admin()
    )
    WITH CHECK (
        (auth.uid() = user_id AND status = 'PENDING')
        OR public.is_admin()
    );
