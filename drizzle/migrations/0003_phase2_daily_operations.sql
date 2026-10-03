INSERT INTO public.organizations (id, name) VALUES ('00000000-0000-0000-0000-0000000000d1', 'DANKETSU KARATE-DO') ON CONFLICT DO NOTHING;
INSERT INTO public.locations (id, organization_id, name) VALUES ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000d1', 'Main Dojo') ON CONFLICT DO NOTHING;
INSERT INTO public.roles (organization_id, name, system_role, is_system)
SELECT '00000000-0000-0000-0000-0000000000d1', initcap(replace(r::text,'_',' ')), r, true FROM unnest(enum_range(NULL::public.app_role)) r;

CREATE OR REPLACE FUNCTION public.current_org() RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT organization_id FROM public.profiles WHERE user_id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.is_staff(_user_id uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles ur JOIN public.roles r ON r.id = ur.role_id
    WHERE ur.user_id = _user_id AND r.system_role IN ('owner','administrator','manager','instructor','assistant_instructor','front_desk'));
$$;

CREATE OR REPLACE FUNCTION public.bootstrap_account() RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _org uuid := '00000000-0000-0000-0000-0000000000d1'; _uid uuid := auth.uid(); _role public.app_role; _email text; _meta jsonb;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'Not signed in'; END IF;
  SELECT email, raw_user_meta_data INTO _email, _meta FROM auth.users WHERE id = _uid;
  INSERT INTO public.profiles (user_id, organization_id, full_name, email, account_state)
  VALUES (_uid, _org, COALESCE(NULLIF(_meta->>'full_name',''), split_part(_email,'@',1)), _email, 'active')
  ON CONFLICT (user_id) DO UPDATE SET organization_id = COALESCE(public.profiles.organization_id, _org);
  IF NOT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _uid) THEN
    IF NOT EXISTS (SELECT 1 FROM public.user_roles ur JOIN public.roles r ON r.id = ur.role_id WHERE r.system_role = 'owner') THEN _role := 'owner';
    ELSIF _meta->>'person_type' = 'guardian' THEN _role := 'guardian';
    ELSE _role := 'student'; END IF;
    INSERT INTO public.user_roles (user_id, role_id) SELECT _uid, id FROM public.roles WHERE organization_id = _org AND system_role = _role;
  END IF;
  SELECT r.system_role INTO _role FROM public.user_roles ur JOIN public.roles r ON r.id = ur.role_id WHERE ur.user_id = _uid ORDER BY (r.system_role = 'owner') DESC LIMIT 1;
  RETURN _role::text;
END $$;
REVOKE EXECUTE ON FUNCTION public.bootstrap_account() FROM anon, public;
GRANT EXECUTE ON FUNCTION public.bootstrap_account() TO authenticated;

CREATE TABLE public.programs (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL DEFAULT public.current_org() REFERENCES public.organizations(id), name text NOT NULL, description text, age_group text, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.ranks (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL DEFAULT public.current_org() REFERENCES public.organizations(id), name text NOT NULL, color text NOT NULL DEFAULT 'white', sort_order int NOT NULL DEFAULT 0, requirements text, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.members (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL DEFAULT public.current_org() REFERENCES public.organizations(id), full_name text NOT NULL, date_of_birth date, phone text, email text, guardian_name text, guardian_phone text, emergency_contact text, medical_notes text, rank_id uuid REFERENCES public.ranks(id) ON DELETE SET NULL, program_id uuid REFERENCES public.programs(id) ON DELETE SET NULL, status text NOT NULL DEFAULT 'active', joined_on date NOT NULL DEFAULT current_date, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.leads (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL DEFAULT public.current_org() REFERENCES public.organizations(id), full_name text NOT NULL, phone text, email text, source text, stage text NOT NULL DEFAULT 'new', trial_date date, notes text, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.classes (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL DEFAULT public.current_org() REFERENCES public.organizations(id), name text NOT NULL, program_id uuid REFERENCES public.programs(id) ON DELETE SET NULL, weekday int NOT NULL CHECK (weekday BETWEEN 0 AND 6), start_time time NOT NULL, duration_minutes int NOT NULL DEFAULT 60, room text, instructor_name text, capacity int NOT NULL DEFAULT 20, is_active boolean NOT NULL DEFAULT true, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.attendance (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL DEFAULT public.current_org() REFERENCES public.organizations(id), class_id uuid NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE, member_id uuid NOT NULL REFERENCES public.members(id) ON DELETE CASCADE, session_date date NOT NULL DEFAULT current_date, status text NOT NULL DEFAULT 'present', notes text, recorded_by uuid DEFAULT auth.uid(), created_at timestamptz NOT NULL DEFAULT now(), UNIQUE (class_id, member_id, session_date));

DO $$ DECLARE t text; BEGIN
  FOREACH t IN ARRAY ARRAY['programs','ranks','members','leads','classes','attendance'] LOOP
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO authenticated', t);
    EXECUTE format('GRANT ALL ON public.%I TO service_role', t);
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY "Staff manage %s" ON public.%I FOR ALL TO authenticated USING (public.is_staff(auth.uid()) AND public.same_organization(auth.uid(), organization_id)) WITH CHECK (public.is_staff(auth.uid()) AND public.same_organization(auth.uid(), organization_id))', t, t);
  END LOOP;
END $$;
CREATE POLICY "Members read programs" ON public.programs FOR SELECT TO authenticated USING (public.same_organization(auth.uid(), organization_id));
CREATE POLICY "Members read ranks" ON public.ranks FOR SELECT TO authenticated USING (public.same_organization(auth.uid(), organization_id));
CREATE POLICY "Members read classes" ON public.classes FOR SELECT TO authenticated USING (public.same_organization(auth.uid(), organization_id));

INSERT INTO public.ranks (organization_id, name, color, sort_order) VALUES
('00000000-0000-0000-0000-0000000000d1','10th Kyu','white',1),('00000000-0000-0000-0000-0000000000d1','9th Kyu','yellow',2),('00000000-0000-0000-0000-0000000000d1','8th Kyu','orange',3),('00000000-0000-0000-0000-0000000000d1','7th Kyu','green',4),('00000000-0000-0000-0000-0000000000d1','6th Kyu','blue',5),('00000000-0000-0000-0000-0000000000d1','5th Kyu','purple',6),('00000000-0000-0000-0000-0000000000d1','4th Kyu','brown',7),('00000000-0000-0000-0000-0000000000d1','1st Dan','black',10);
INSERT INTO public.programs (id, organization_id, name, age_group) VALUES
('00000000-0000-0000-0000-0000000000b1','00000000-0000-0000-0000-0000000000d1','Juniors','Ages 7–12'),('00000000-0000-0000-0000-0000000000b2','00000000-0000-0000-0000-0000000000d1','Adults','13+');
INSERT INTO public.classes (organization_id, name, program_id, weekday, start_time, room, instructor_name, capacity) VALUES
('00000000-0000-0000-0000-0000000000d1','Junior Kata','00000000-0000-0000-0000-0000000000b1',1,'17:30','Floor 1','Sensei',16),('00000000-0000-0000-0000-0000000000d1','Adult Kihon','00000000-0000-0000-0000-0000000000b2',3,'19:00','Floor 1','Sensei',20),('00000000-0000-0000-0000-0000000000d1','Kumite Squad','00000000-0000-0000-0000-0000000000b2',6,'10:00','Floor 2','Sensei',12);