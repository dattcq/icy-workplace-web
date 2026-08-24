-- ==============================================================================
-- MODULE 2: TIMEKEEPING CORE & WORK HOURS CALCULATION (T1 + T2)
-- File: supabase/migrations/002_timekeeping_core.sql
-- ==============================================================================

-- 1. Custom ENUM Types for Timekeeping
DO $$ BEGIN
    CREATE TYPE timekeeping_status AS ENUM ('VALID', 'PENDING_APPROVAL', 'RESOLVED', 'REJECTED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 2. Table: timekeeping (Flexible 3-button shifts for Offline Staff)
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

-- 3. Performance Indexes
CREATE INDEX IF NOT EXISTS idx_timekeeping_user_date ON public.timekeeping(user_id, work_date DESC);
CREATE INDEX IF NOT EXISTS idx_timekeeping_work_date ON public.timekeeping(work_date DESC);
CREATE INDEX IF NOT EXISTS idx_timekeeping_status ON public.timekeeping(status);

-- 4. Triggers for Timekeeping

-- A. Auto-update 'updated_at'
DROP TRIGGER IF EXISTS tr_timekeeping_updated_at ON public.timekeeping;
CREATE TRIGGER tr_timekeeping_updated_at
    BEFORE UPDATE ON public.timekeeping
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- B. Auto Calculate Total Work Minutes (T1 + T2)
-- T1 = Lunch Start - Check In (Morning shift)
-- T2 = Check Out - Lunch End (Afternoon shift)
-- If no lunch break: Total = Check Out - Check In
CREATE OR REPLACE FUNCTION public.calculate_timekeeping_minutes()
RETURNS TRIGGER AS $$
DECLARE
    t1_minutes NUMERIC := 0;
    t2_minutes NUMERIC := 0;
    total_minutes NUMERIC := 0;
BEGIN
    -- Only calculate if check_in_at exists
    IF NEW.check_in_at IS NOT NULL THEN
        -- Case 1: Has Lunch Break recorded
        IF NEW.lunch_start_at IS NOT NULL AND NEW.lunch_end_at IS NOT NULL THEN
            -- T1: Check-in to Lunch Start
            IF NEW.lunch_start_at > NEW.check_in_at THEN
                t1_minutes := EXTRACT(EPOCH FROM (NEW.lunch_start_at - NEW.check_in_at)) / 60;
            END IF;

            -- T2: Lunch End to Check-out (if checked out)
            IF NEW.check_out_at IS NOT NULL AND NEW.check_out_at > NEW.lunch_end_at THEN
                t2_minutes := EXTRACT(EPOCH FROM (NEW.check_out_at - NEW.lunch_end_at)) / 60;
            END IF;

            total_minutes := t1_minutes + t2_minutes;

        -- Case 2: Lunch start recorded, but still on lunch or no lunch end
        ELSIF NEW.lunch_start_at IS NOT NULL AND NEW.lunch_end_at IS NULL THEN
            IF NEW.lunch_start_at > NEW.check_in_at THEN
                total_minutes := EXTRACT(EPOCH FROM (NEW.lunch_start_at - NEW.check_in_at)) / 60;
            END IF;

        -- Case 3: Direct Check-out without lunch break
        ELSIF NEW.check_out_at IS NOT NULL THEN
            IF NEW.check_out_at > NEW.check_in_at THEN
                total_minutes := EXTRACT(EPOCH FROM (NEW.check_out_at - NEW.check_in_at)) / 60;
            END IF;
        ELSE
            -- In progress check-in, not checked out yet
            total_minutes := 0;
        END IF;
    END IF;

    -- Store rounded integer minutes (cannot be negative)
    NEW.total_work_minutes := GREATEST(0, ROUND(total_minutes)::INTEGER);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tr_calculate_timekeeping_minutes ON public.timekeeping;
CREATE TRIGGER tr_calculate_timekeeping_minutes
    BEFORE INSERT OR UPDATE OF check_in_at, lunch_start_at, lunch_end_at, check_out_at ON public.timekeeping
    FOR EACH ROW EXECUTE FUNCTION public.calculate_timekeeping_minutes();

-- 5. Row Level Security (RLS) Policies for timekeeping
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
