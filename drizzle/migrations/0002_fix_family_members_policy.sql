CREATE OR REPLACE FUNCTION public.is_family_member(_user_id uuid, _family_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.family_members WHERE user_id = _user_id AND family_id = _family_id);
$$;
DROP POLICY IF EXISTS "Family members read links" ON public.family_members;
CREATE POLICY "Family members read links" ON public.family_members FOR SELECT TO authenticated
USING (public.is_family_member(auth.uid(), family_id) OR public.has_role(auth.uid(), 'owner'::app_role));