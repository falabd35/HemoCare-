-- Add case_status column to patient_doctor table
ALTER TABLE public.patient_doctor
  ADD COLUMN IF NOT EXISTS case_status text NOT NULL DEFAULT 'مستقر';
