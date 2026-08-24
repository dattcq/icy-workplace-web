-- ==============================================================================
-- MODULE 3: TIMEKEEPING REQUESTS & AUTO-APPROVAL WORKFLOW
-- File: supabase/migrations/003_timekeeping_requests.sql
-- ==============================================================================

-- 1. Custom ENUM Types for Requests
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

-- 2. Table: timekeeping_requests (Time correction & missed checkout appeals)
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

-- 3. Performance Indexes
CREATE INDEX IF NOT EXISTS idx_timekeeping_requests_user ON public.timekeeping_requests(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_timekeeping_requests_status ON public.timekeeping_requests(status);
CREATE INDEX IF NOT EXISTS idx_timekeeping_requests_target_date ON public.timekeeping_requests(target_date DESC);

-- 4. Triggers for Timekeeping Requests

-- A. Auto-update 'updated_at'
DROP TRIGGER IF EXISTS tr_timekeeping_requests_updated_at ON public.timekeeping_requests;
CREATE TRIGGER tr_timekeeping_requests_updated_at
    BEFORE UPDATE ON public.timekeeping_requests
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- B. Auto-process Approved Timekeeping Request
-- When an admin marks a request as 'APPROVED', update or create the timekeeping record
CREATE OR REPLACE FUNCTION public.process_approved_timekeeping_request()
RETURNS TRIGGER AS $$
BEGIN
    -- Only act when status changes to 'APPROVED'
    IF NEW.status = 'APPROVED' AND (OLD.status IS DISTINCT FROM 'APPROVED') THEN
        -- If linked timekeeping record exists, update it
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
            -- If no timekeeping record for this day, create one (e.g. forgot check-in entire day)
            INSERT INTO public.timekeeping (
                user_id,
                work_date,
                check_in_at,
                lunch_start_at,
                lunch_end_at,
                check_out_at,
                status,
                notes
            ) VALUES (
                NEW.user_id,
                NEW.target_date,
                NEW.requested_check_in,
                NEW.requested_lunch_start,
                NEW.requested_lunch_end,
                NEW.requested_check_out,
                'RESOLVED',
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

-- 5. Row Level Security (RLS) Policies for timekeeping_requests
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
