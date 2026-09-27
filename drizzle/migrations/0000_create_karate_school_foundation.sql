CREATE TYPE public.account_state AS ENUM ('invited','pending_approval','active','suspended','archived');
CREATE TYPE public.person_type AS ENUM ('student','guardian','staff');
CREATE TYPE public.app_role AS ENUM ('owner','administrator','manager','instructor','assistant_instructor','front_desk','finance','student','guardian','auditor');
CREATE TYPE public.permission_action AS ENUM ('view','create','edit','approve','export','delete');

CREATE TABLE public.organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  timezone text NOT NULL DEFAULT 'Africa/Kigali',
  currency text NOT NULL DEFAULT 'RWF',
  preferred_language text NOT NULL DEFAULT 'en',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.organizations TO authenticated;
GRANT ALL ON public.organizations TO service_role;
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.locations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  name text NOT NULL,
  address text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.locations TO authenticated;
GRANT ALL ON public.locations TO service_role;
ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.profiles (
  user_id uuid PRIMARY KEY,
  organization_id uuid REFERENCES public.organizations(id) ON DELETE SET NULL,
  person_type public.person_type NOT NULL DEFAULT 'student',
  account_state public.account_state NOT NULL DEFAULT 'pending_approval',
  full_name text NOT NULL,
  preferred_name text,
  email text NOT NULL,
  phone text,
  address text,
  date_of_birth date,
  preferred_language text NOT NULL DEFAULT 'en',
  avatar_path text,
  interests text,
  experience text,
  previous_training text,
  goals text,
  qualifications text,
  certifications text,
  availability text,
  communication_preferences jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.profile_sensitive_details (
  profile_user_id uuid PRIMARY KEY REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  emergency_contact jsonb NOT NULL DEFAULT '{}'::jsonb,
  medical_notes text,
  accessibility_notes text,
  support_notes text,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profile_sensitive_details TO authenticated;
GRANT ALL ON public.profile_sensitive_details TO service_role;
ALTER TABLE public.profile_sensitive_details ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES public.organizations(id) ON DELETE CASCADE,
  name text NOT NULL,
  system_role public.app_role,
  description text,
  is_system boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (organization_id, name)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.roles TO authenticated;
GRANT ALL ON public.roles TO service_role;
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  role_id uuid NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  location_id uuid REFERENCES public.locations(id) ON DELETE CASCADE,
  assigned_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role_id, location_id)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.role_permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  role_id uuid NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  module text NOT NULL,
  action public.permission_action NOT NULL,
  allowed boolean NOT NULL DEFAULT true,
  UNIQUE (role_id, module, action)
);
GRANT SELECT ON public.role_permissions TO authenticated;
GRANT ALL ON public.role_permissions TO service_role;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.families (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.families TO authenticated;
GRANT ALL ON public.families TO service_role;
ALTER TABLE public.families ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.family_members (
  family_id uuid NOT NULL REFERENCES public.families(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  relationship text NOT NULL,
  is_guardian boolean NOT NULL DEFAULT false,
  PRIMARY KEY (family_id, user_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.family_members TO authenticated;
GRANT ALL ON public.family_members TO service_role;
ALTER TABLE public.family_members ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.audit_entries (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  organization_id uuid REFERENCES public.organizations(id) ON DELETE SET NULL,
  actor_user_id uuid,
  action text NOT NULL,
  resource_type text NOT NULL,
  resource_id text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.audit_entries TO authenticated;
GRANT ALL ON public.audit_entries TO service_role;
ALTER TABLE public.audit_entries ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles ur
    JOIN public.roles r ON r.id = ur.role_id
    WHERE ur.user_id = _user_id AND r.system_role = _role
  );
$$;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;

CREATE OR REPLACE FUNCTION public.same_organization(_user_id uuid, _organization_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.profiles p WHERE p.user_id = _user_id AND p.organization_id = _organization_id);
$$;
GRANT EXECUTE ON FUNCTION public.same_organization(uuid, uuid) TO authenticated;

CREATE POLICY "Users read own profile" ON public.profiles FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users create own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Owners manage organization profiles" ON public.profiles FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'owner') AND public.same_organization(auth.uid(), organization_id)) WITH CHECK (public.has_role(auth.uid(), 'owner') AND public.same_organization(auth.uid(), organization_id));

CREATE POLICY "Users manage own sensitive details" ON public.profile_sensitive_details FOR ALL TO authenticated USING (profile_user_id = auth.uid()) WITH CHECK (profile_user_id = auth.uid());
CREATE POLICY "Owners read sensitive details" ON public.profile_sensitive_details FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'owner'));

CREATE POLICY "Members read organization" ON public.organizations FOR SELECT TO authenticated USING (public.same_organization(auth.uid(), id));
CREATE POLICY "Owners update organization" ON public.organizations FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'owner')) WITH CHECK (public.has_role(auth.uid(), 'owner'));
CREATE POLICY "Members read locations" ON public.locations FOR SELECT TO authenticated USING (public.same_organization(auth.uid(), organization_id));
CREATE POLICY "Owners manage locations" ON public.locations FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'owner') AND public.same_organization(auth.uid(), organization_id)) WITH CHECK (public.has_role(auth.uid(), 'owner') AND public.same_organization(auth.uid(), organization_id));
CREATE POLICY "Members read organization roles" ON public.roles FOR SELECT TO authenticated USING (public.same_organization(auth.uid(), organization_id));
CREATE POLICY "Owners manage roles" ON public.roles FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'owner') AND public.same_organization(auth.uid(), organization_id)) WITH CHECK (public.has_role(auth.uid(), 'owner') AND public.same_organization(auth.uid(), organization_id));
CREATE POLICY "Users read own role assignments" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'owner'));
CREATE POLICY "Members read role permissions" ON public.role_permissions FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.roles r WHERE r.id = role_id AND public.same_organization(auth.uid(), r.organization_id)));
CREATE POLICY "Owners manage role permissions" ON public.role_permissions FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'owner')) WITH CHECK (public.has_role(auth.uid(), 'owner'));
CREATE POLICY "Family members read family" ON public.families FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.family_members fm WHERE fm.family_id = id AND fm.user_id = auth.uid()) OR public.has_role(auth.uid(), 'owner'));
CREATE POLICY "Owners manage families" ON public.families FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'owner')) WITH CHECK (public.has_role(auth.uid(), 'owner'));
CREATE POLICY "Family members read links" ON public.family_members FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.family_members mine WHERE mine.family_id = family_id AND mine.user_id = auth.uid()) OR public.has_role(auth.uid(), 'owner'));
CREATE POLICY "Owners manage family links" ON public.family_members FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'owner')) WITH CHECK (public.has_role(auth.uid(), 'owner'));
CREATE POLICY "Owners read organization audit" ON public.audit_entries FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'owner'));
CREATE POLICY "Authenticated users append audit" ON public.audit_entries FOR INSERT TO authenticated WITH CHECK (actor_user_id = auth.uid());

CREATE INDEX profiles_organization_idx ON public.profiles(organization_id);
CREATE INDEX user_roles_user_idx ON public.user_roles(user_id);
CREATE INDEX user_roles_role_idx ON public.user_roles(role_id);
CREATE INDEX audit_entries_org_created_idx ON public.audit_entries(organization_id, created_at DESC);