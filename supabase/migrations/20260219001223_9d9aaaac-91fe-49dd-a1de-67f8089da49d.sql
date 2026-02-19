
-- 1. Fix user_roles INSERT policy to allow BOTH doctor and patient roles
DROP POLICY IF EXISTS "Users can insert own patient role" ON public.user_roles;

CREATE POLICY "Users can insert own role"
ON public.user_roles
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- 2. Add status column to patient_doctor for pending/accepted/rejected flow
ALTER TABLE public.patient_doctor
ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'pending';

-- 3. Allow patients to UPDATE their own doctor requests (to accept/reject)
CREATE POLICY "Patients can respond to doctor requests"
ON public.patient_doctor
FOR UPDATE
USING (auth.uid() = patient_id)
WITH CHECK (auth.uid() = patient_id);

-- 4. Update SELECT policy to still allow both sides to see (pending too)
-- Already covered by existing "View own assignments" policy
