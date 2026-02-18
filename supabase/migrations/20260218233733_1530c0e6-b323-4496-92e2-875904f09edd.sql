-- Add doctor-specific fields to profiles table
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS specialty text,
  ADD COLUMN IF NOT EXISTS license_number text,
  ADD COLUMN IF NOT EXISTS workplace text,
  ADD COLUMN IF NOT EXISTS years_experience integer;

-- Create appointments table
CREATE TABLE IF NOT EXISTS public.appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id uuid NOT NULL,
  patient_id uuid NOT NULL,
  appointment_date date NOT NULL,
  appointment_time time,
  status text NOT NULL DEFAULT 'قادمة',
  notes text,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

-- Doctors can manage their own appointments
CREATE POLICY "Doctors can manage own appointments"
  ON public.appointments
  FOR ALL
  USING (auth.uid() = doctor_id)
  WITH CHECK (auth.uid() = doctor_id);

-- Patients can view appointments about them
CREATE POLICY "Patients can view own appointments"
  ON public.appointments
  FOR SELECT
  USING (auth.uid() = patient_id);
