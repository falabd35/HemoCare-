
-- Fix 1: Add database CHECK constraints for input validation on profiles table
ALTER TABLE public.profiles ADD CONSTRAINT age_valid CHECK (age IS NULL OR (age >= 0 AND age <= 150));
ALTER TABLE public.profiles ADD CONSTRAINT weight_valid CHECK (weight IS NULL OR (weight > 0 AND weight < 500));
ALTER TABLE public.profiles ADD CONSTRAINT full_name_length CHECK (length(full_name) <= 200);
ALTER TABLE public.profiles ADD CONSTRAINT phone_length CHECK (phone IS NULL OR length(phone) <= 20);
ALTER TABLE public.profiles ADD CONSTRAINT emergency_contact_phone_length CHECK (emergency_contact_phone IS NULL OR length(emergency_contact_phone) <= 20);
ALTER TABLE public.profiles ADD CONSTRAINT assigned_doctor_phone_length CHECK (assigned_doctor_phone IS NULL OR length(assigned_doctor_phone) <= 20);
ALTER TABLE public.profiles ADD CONSTRAINT nearest_hospital_phone_length CHECK (nearest_hospital_phone IS NULL OR length(nearest_hospital_phone) <= 20);
ALTER TABLE public.profiles ADD CONSTRAINT emergency_contact_name_length CHECK (emergency_contact_name IS NULL OR length(emergency_contact_name) <= 200);
ALTER TABLE public.profiles ADD CONSTRAINT assigned_doctor_name_length CHECK (assigned_doctor_name IS NULL OR length(assigned_doctor_name) <= 200);
ALTER TABLE public.profiles ADD CONSTRAINT nearest_hospital_name_length CHECK (nearest_hospital_name IS NULL OR length(nearest_hospital_name) <= 200);
