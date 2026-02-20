
CREATE TABLE public.doctor_visits (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  visit_date DATE NOT NULL DEFAULT CURRENT_DATE,
  doctor_name TEXT,
  hospital_name TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.doctor_visits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Patients can manage own visits"
ON public.doctor_visits FOR ALL
USING (auth.uid() = user_id);

CREATE POLICY "Doctors can view assigned patient visits"
ON public.doctor_visits FOR SELECT
USING (has_role(auth.uid(), 'doctor'::app_role) AND is_assigned_doctor(auth.uid(), user_id));
