CREATE OR REPLACE FUNCTION public.get_member_directory()
RETURNS TABLE(
  id uuid,
  nombres text,
  apellidos text,
  photo_url text,
  cargo text,
  grupo text,
  voz_instrumento text,
  is_active boolean,
  on_leave boolean,
  leave_type text
)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  WITH viewer AS (
    SELECT
      (public.is_administrator(auth.uid())
        OR public.has_role(auth.uid(), 'admin'::app_role)
        OR public.has_role(auth.uid(), 'lider'::app_role)) AS sees_reason,
      EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_approved = true) AS approved
  ),
  today AS (SELECT (now() AT TIME ZONE 'America/Santo_Domingo')::date AS d)
  SELECT
    m.id,
    m.nombres::text,
    m.apellidos::text,
    m.photo_url::text,
    m.cargo::text,
    m.grupo::text,
    m.voz_instrumento::text,
    COALESCE(m.is_active, true),
    (l.member_id IS NOT NULL),
    CASE WHEN l.reason_visible = true OR v.sees_reason THEN l.leave_type::text END
  FROM public.members m
  CROSS JOIN viewer v
  LEFT JOIN LATERAL (
    SELECT ml.member_id, ml.leave_type, ml.reason_visible
    FROM public.member_leaves ml, today t
    WHERE ml.member_id = m.id
      AND ml.status = 'aprobada'
      AND ml.start_date <= t.d
      AND (ml.end_date IS NULL OR ml.end_date >= t.d)
    ORDER BY ml.start_date DESC
    LIMIT 1
  ) l ON true
  WHERE v.approved OR v.sees_reason;
$$;

REVOKE ALL ON FUNCTION public.get_member_directory() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_member_directory() TO authenticated, service_role;