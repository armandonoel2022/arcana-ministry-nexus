CREATE TABLE public.floor_team_members (member_id uuid PRIMARY KEY REFERENCES public.members(id), team_role text NOT NULL, manager_user_id uuid, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.floor_team_members TO authenticated; GRANT ALL ON public.floor_team_members TO service_role;
ALTER TABLE public.floor_team_members ENABLE ROW LEVEL SECURITY;
CREATE POLICY floor_team_read ON public.floor_team_members FOR SELECT TO authenticated USING (EXISTS(SELECT 1 FROM public.profiles WHERE id=auth.uid() AND is_approved=true));
CREATE INDEX floor_team_manager_idx ON public.floor_team_members(manager_user_id);
INSERT INTO public.floor_team_members(member_id,team_role,manager_user_id) VALUES ('3e84b359-84f1-4f5f-9f8e-8cca73a9eb81','director','6684ec79-9875-4b47-8b70-f7714d750cb0'),('880d8dc5-ec1d-470a-a765-53101230edb6','staff',null),('9c3d378a-32bc-4ca0-a425-7d785fa0c6ef','staff',null),('ed32785e-d6e0-4ebc-8e74-c616356639f7','staff',null);
CREATE FUNCTION public.can_manage_floor() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT public.has_role(auth.uid(),'admin'::public.app_role) OR EXISTS(SELECT 1 FROM public.floor_team_members WHERE team_role='director' AND manager_user_id=auth.uid()) $$;
REVOKE ALL ON FUNCTION public.can_manage_floor() FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.can_manage_floor() TO authenticated;
CREATE TABLE public.floor_replacement_requests (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), service_id uuid NOT NULL REFERENCES public.services(id), original_member_id uuid NOT NULL REFERENCES public.floor_team_members(member_id), replacement_member_id uuid NOT NULL REFERENCES public.floor_team_members(member_id), requested_by uuid NOT NULL DEFAULT auth.uid(), reason text, status text NOT NULL DEFAULT 'pending', responded_by uuid, responded_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT,INSERT,UPDATE ON public.floor_replacement_requests TO authenticated; GRANT ALL ON public.floor_replacement_requests TO service_role;
ALTER TABLE public.floor_replacement_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY floor_requests_read ON public.floor_replacement_requests FOR SELECT TO authenticated USING (EXISTS(SELECT 1 FROM public.profiles WHERE id=auth.uid() AND is_approved=true) AND (requested_by=auth.uid() OR public.can_manage_floor()));
CREATE POLICY floor_requests_create ON public.floor_replacement_requests FOR INSERT TO authenticated WITH CHECK(requested_by=auth.uid() AND EXISTS(SELECT 1 FROM public.profiles WHERE id=auth.uid() AND is_approved=true));
CREATE POLICY floor_requests_respond ON public.floor_replacement_requests FOR UPDATE TO authenticated USING(public.can_manage_floor()) WITH CHECK(public.can_manage_floor());
CREATE INDEX floor_requests_service_idx ON public.floor_replacement_requests(service_id); CREATE INDEX floor_requests_original_idx ON public.floor_replacement_requests(original_member_id); CREATE INDEX floor_requests_replacement_idx ON public.floor_replacement_requests(replacement_member_id); CREATE INDEX floor_requests_owner_idx ON public.floor_replacement_requests(requested_by); CREATE INDEX floor_requests_created_idx ON public.floor_replacement_requests(created_at DESC);
CREATE UNIQUE INDEX floor_requests_pending_unique ON public.floor_replacement_requests(service_id,original_member_id) WHERE status='pending';
CREATE FUNCTION public.validate_floor_request() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
IF TG_OP='INSERT' THEN
 IF NEW.requested_by IS DISTINCT FROM auth.uid() OR NEW.status<>'pending' OR NEW.responded_by IS NOT NULL OR NEW.responded_at IS NOT NULL THEN RAISE EXCEPTION 'Solicitud inicial no válida'; END IF;
ELSE
 IF NOT public.can_manage_floor() THEN RAISE EXCEPTION 'Solo la directora de Piso o un administrador puede responder'; END IF;
 IF OLD.status<>'pending' OR NEW.status NOT IN ('accepted','rejected') THEN RAISE EXCEPTION 'La solicitud ya fue respondida o el estado no es válido'; END IF;
 IF NEW.id IS DISTINCT FROM OLD.id OR NEW.service_id IS DISTINCT FROM OLD.service_id OR NEW.original_member_id IS DISTINCT FROM OLD.original_member_id OR NEW.replacement_member_id IS DISTINCT FROM OLD.replacement_member_id OR NEW.requested_by IS DISTINCT FROM OLD.requested_by OR NEW.reason IS DISTINCT FROM OLD.reason OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN RAISE EXCEPTION 'No se pueden cambiar los datos de una solicitud enviada'; END IF;
 NEW.responded_by:=auth.uid(); NEW.responded_at:=now();
END IF;
IF NEW.original_member_id=NEW.replacement_member_id THEN RAISE EXCEPTION 'El suplente debe ser otra persona'; END IF;
IF NOT EXISTS(SELECT 1 FROM public.services WHERE id=NEW.service_id AND (service_date AT TIME ZONE 'America/Santo_Domingo')::date BETWEEN '2026-01-01' AND '2026-12-31' AND service_date>now()) THEN RAISE EXCEPTION 'Selecciona un servicio próximo de 2026'; END IF;
IF TG_OP='INSERT' OR NEW.status='accepted' THEN
 IF NOT EXISTS(SELECT 1 FROM public.floor_team_members WHERE member_id=NEW.original_member_id AND team_role='staff') OR NOT EXISTS(SELECT 1 FROM public.floor_team_members WHERE member_id=NEW.replacement_member_id AND team_role='staff') THEN RAISE EXCEPTION 'Selecciona integrantes del equipo de Piso'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.members WHERE id=NEW.replacement_member_id AND is_active=true) OR EXISTS(SELECT 1 FROM public.member_leaves WHERE member_id=NEW.replacement_member_id AND status='aprobada' AND start_date<=(now() AT TIME ZONE 'America/Santo_Domingo')::date AND (end_date IS NULL OR end_date>=(now() AT TIME ZONE 'America/Santo_Domingo')::date)) THEN RAISE EXCEPTION 'El suplente está inactivo o de licencia'; END IF;
END IF;
NEW.updated_at:=now(); RETURN NEW; END $$;
REVOKE ALL ON FUNCTION public.validate_floor_request() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER validate_floor_request BEFORE INSERT OR UPDATE ON public.floor_replacement_requests FOR EACH ROW EXECUTE FUNCTION public.validate_floor_request();
CREATE TRIGGER floor_team_updated BEFORE UPDATE ON public.floor_team_members FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();