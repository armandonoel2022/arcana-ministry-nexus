DROP POLICY IF EXISTS "Members and admins can view leaves" ON public.member_leaves;
CREATE POLICY "Admins and leaders can view leaves" ON public.member_leaves
FOR SELECT TO authenticated
USING (
  public.is_administrator(auth.uid())
  OR public.has_role(auth.uid(), 'admin'::public.app_role)
  OR public.has_role(auth.uid(), 'lider'::public.app_role)
);