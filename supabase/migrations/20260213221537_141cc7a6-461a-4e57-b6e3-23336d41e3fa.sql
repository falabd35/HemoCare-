
-- Update trigger to allow doctor self-signup (verification will be handled separately)
CREATE OR REPLACE FUNCTION public.validate_role_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  -- Prevent duplicate role entries
  IF EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = NEW.user_id) THEN
    RAISE EXCEPTION 'User already has a role assigned';
  END IF;
  
  RETURN NEW;
END;
$function$;

-- Add verification columns to profiles
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS verification_status text DEFAULT 'none',
ADD COLUMN IF NOT EXISTS verification_doc_url text;

-- Create storage bucket for doctor verification documents
INSERT INTO storage.buckets (id, name, public)
VALUES ('verification-docs', 'verification-docs', false)
ON CONFLICT (id) DO NOTHING;

-- Doctors and the user themselves can view their verification docs
CREATE POLICY "Users can view own verification docs"
ON storage.objects FOR SELECT
USING (bucket_id = 'verification-docs' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Users can upload their own verification docs
CREATE POLICY "Users can upload own verification docs"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'verification-docs' AND auth.uid()::text = (storage.foldername(name))[1]);
