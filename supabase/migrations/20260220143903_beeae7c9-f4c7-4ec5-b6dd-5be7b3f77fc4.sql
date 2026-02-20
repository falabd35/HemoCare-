-- Drop the foreign key constraint that causes race conditions during signup
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_user_id_fkey;