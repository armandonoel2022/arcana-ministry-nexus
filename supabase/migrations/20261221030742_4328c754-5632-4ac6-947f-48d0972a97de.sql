ALTER TYPE public.leave_type ADD VALUE IF NOT EXISTS 'permiso';
ALTER TYPE public.leave_type ADD VALUE IF NOT EXISTS 'expulsion';

CREATE OR REPLACE FUNCTION public.get_inactive_member_ids()
RETURNS SETOF uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT DISTINCT ml.member_id
  FROM public.member_leaves ml
  WHERE ml.status = 'aprobada'
    AND ml.start_date <= (now() AT TIME ZONE 'America/Santo_Domingo')::date
    AND (ml.end_date IS NULL OR ml.end_date >= (now() AT TIME ZONE 'America/Santo_Domingo')::date);
$$;

REVOKE EXECUTE ON FUNCTION public.get_inactive_member_ids() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_inactive_member_ids() TO authenticated, service_role;