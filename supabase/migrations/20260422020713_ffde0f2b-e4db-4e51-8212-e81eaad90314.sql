
-- Roles enum + table
CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role
  )
$$;

CREATE POLICY "Users can view their own roles"
ON public.user_roles
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage roles"
ON public.user_roles
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Lock down contact_leads SELECT to admins only
DROP POLICY IF EXISTS "Authenticated can view leads" ON public.contact_leads;

CREATE POLICY "Admins can view leads"
ON public.contact_leads
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Add length checks to prevent abuse via the public INSERT policy
ALTER TABLE public.contact_leads
  ADD CONSTRAINT contact_leads_name_len CHECK (char_length(name) BETWEEN 1 AND 100),
  ADD CONSTRAINT contact_leads_email_len CHECK (char_length(email) BETWEEN 3 AND 255),
  ADD CONSTRAINT contact_leads_message_len CHECK (char_length(message) BETWEEN 1 AND 2000),
  ADD CONSTRAINT contact_leads_phone_len CHECK (phone IS NULL OR char_length(phone) <= 30),
  ADD CONSTRAINT contact_leads_company_len CHECK (company IS NULL OR char_length(company) <= 150),
  ADD CONSTRAINT contact_leads_location_len CHECK (project_location IS NULL OR char_length(project_location) <= 200),
  ADD CONSTRAINT contact_leads_interest_len CHECK (equipment_interest IS NULL OR char_length(equipment_interest) <= 200),
  ADD CONSTRAINT contact_leads_source_len CHECK (char_length(source) <= 50),
  ADD CONSTRAINT contact_leads_ua_len CHECK (user_agent IS NULL OR char_length(user_agent) <= 500),
  ADD CONSTRAINT contact_leads_iphash_len CHECK (ip_hash IS NULL OR char_length(ip_hash) <= 128);
