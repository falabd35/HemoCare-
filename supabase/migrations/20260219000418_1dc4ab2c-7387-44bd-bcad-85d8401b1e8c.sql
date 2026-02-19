
-- Allow doctors to update case_status and is_active on their own patient assignments
CREATE POLICY "Doctors can update own patient assignments"
ON public.patient_doctor
FOR UPDATE
USING (auth.uid() = doctor_id)
WITH CHECK (auth.uid() = doctor_id);
