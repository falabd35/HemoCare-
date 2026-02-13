
-- Fix 1: Restrict user_roles INSERT to only allow 'patient' role self-assignment
-- This prevents users from assigning themselves the 'doctor' role
DROP POLICY IF EXISTS "Users can insert own role" ON public.user_roles;

CREATE POLICY "Users can insert own patient role"
ON public.user_roles
FOR INSERT
WITH CHECK (auth.uid() = user_id AND role = 'patient'::app_role);

-- Fix 2: Add a validation trigger as defense-in-depth for role assignment
CREATE OR REPLACE FUNCTION public.validate_role_insert()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  -- Only allow 'patient' role to be self-assigned
  -- Doctor roles must be assigned by admin/service role
  IF NEW.role = 'doctor' AND auth.uid() = NEW.user_id THEN
    RAISE EXCEPTION 'Cannot self-assign doctor role';
  END IF;
  
  -- Prevent duplicate role entries
  IF EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = NEW.user_id) THEN
    RAISE EXCEPTION 'User already has a role assigned';
  END IF;
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER validate_role_before_insert
BEFORE INSERT ON public.user_roles
FOR EACH ROW
EXECUTE FUNCTION public.validate_role_insert();
