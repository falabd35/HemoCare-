
-- Create role enum
CREATE TYPE public.app_role AS ENUM ('patient', 'doctor');

-- Profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  full_name TEXT NOT NULL DEFAULT '',
  age INTEGER,
  weight NUMERIC,
  blood_type TEXT,
  hemophilia_type TEXT,
  hemophilia_severity TEXT,
  phone TEXT,
  emergency_contact_name TEXT,
  emergency_contact_phone TEXT,
  emergency_contact_relation TEXT,
  assigned_doctor_name TEXT,
  assigned_doctor_specialty TEXT,
  assigned_doctor_phone TEXT,
  nearest_hospital_name TEXT,
  nearest_hospital_address TEXT,
  nearest_hospital_phone TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- User roles table (separate from profiles per security requirements)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  UNIQUE(user_id, role)
);

-- Factor doses
CREATE TABLE public.doses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  factor_type TEXT NOT NULL,
  quantity NUMERIC NOT NULL,
  dose_date DATE NOT NULL DEFAULT CURRENT_DATE,
  dose_time TIME,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Bleeding episodes
CREATE TABLE public.bleeding_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  bleeding_type TEXT NOT NULL,
  location TEXT NOT NULL,
  severity TEXT NOT NULL,
  bleeding_date DATE NOT NULL DEFAULT CURRENT_DATE,
  bleeding_time TIME,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Daily symptoms
CREATE TABLE public.symptoms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  has_pain BOOLEAN DEFAULT false,
  pain_location TEXT,
  symptom_type TEXT,
  severity INTEGER DEFAULT 0,
  notes TEXT,
  log_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Physical activities
CREATE TABLE public.activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  activity_type TEXT NOT NULL,
  duration INTEGER NOT NULL,
  intensity TEXT NOT NULL,
  notes TEXT,
  activity_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Hospitals
CREATE TABLE public.hospitals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  governorate TEXT,
  address TEXT,
  phone TEXT,
  latitude NUMERIC,
  longitude NUMERIC,
  has_factor BOOLEAN DEFAULT false,
  is_subsidized BOOLEAN DEFAULT false,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Doctor notes on patients
CREATE TABLE public.doctor_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  patient_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  note TEXT NOT NULL,
  visit_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Patient-Doctor assignment
CREATE TABLE public.patient_doctor (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  doctor_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(patient_id, doctor_id)
);

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bleeding_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.symptoms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hospitals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctor_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patient_doctor ENABLE ROW LEVEL SECURITY;

-- Security definer function to check roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Security definer to check if doctor is assigned to patient
CREATE OR REPLACE FUNCTION public.is_assigned_doctor(_doctor_id UUID, _patient_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.patient_doctor
    WHERE doctor_id = _doctor_id AND patient_id = _patient_id AND is_active = true
  )
$$;

-- Profiles: users can read/update their own; doctors can read assigned patients
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Doctors can view assigned patient profiles" ON public.profiles FOR SELECT USING (
  public.has_role(auth.uid(), 'doctor') AND public.is_assigned_doctor(auth.uid(), user_id)
);

-- User roles: users manage own role
CREATE POLICY "Users can view own role" ON public.user_roles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own role" ON public.user_roles FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Doses: patient CRUD own; doctor read assigned
CREATE POLICY "Patients can manage own doses" ON public.doses FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Doctors can view assigned patient doses" ON public.doses FOR SELECT USING (
  public.has_role(auth.uid(), 'doctor') AND public.is_assigned_doctor(auth.uid(), user_id)
);

-- Bleeding logs: same pattern
CREATE POLICY "Patients can manage own bleeding logs" ON public.bleeding_logs FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Doctors can view assigned patient bleeding" ON public.bleeding_logs FOR SELECT USING (
  public.has_role(auth.uid(), 'doctor') AND public.is_assigned_doctor(auth.uid(), user_id)
);

-- Symptoms: same pattern
CREATE POLICY "Patients can manage own symptoms" ON public.symptoms FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Doctors can view assigned patient symptoms" ON public.symptoms FOR SELECT USING (
  public.has_role(auth.uid(), 'doctor') AND public.is_assigned_doctor(auth.uid(), user_id)
);

-- Activities: same pattern
CREATE POLICY "Patients can manage own activities" ON public.activities FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Doctors can view assigned patient activities" ON public.activities FOR SELECT USING (
  public.has_role(auth.uid(), 'doctor') AND public.is_assigned_doctor(auth.uid(), user_id)
);

-- Hospitals: everyone can read
CREATE POLICY "Anyone can view hospitals" ON public.hospitals FOR SELECT USING (true);
CREATE POLICY "Doctors can manage hospitals" ON public.hospitals FOR ALL USING (public.has_role(auth.uid(), 'doctor'));

-- Doctor notes
CREATE POLICY "Doctors can manage own notes" ON public.doctor_notes FOR ALL USING (auth.uid() = doctor_id);
CREATE POLICY "Patients can view notes about them" ON public.doctor_notes FOR SELECT USING (auth.uid() = patient_id);

-- Patient-doctor assignments
CREATE POLICY "View own assignments" ON public.patient_doctor FOR SELECT USING (auth.uid() = patient_id OR auth.uid() = doctor_id);
CREATE POLICY "Doctors can create assignments" ON public.patient_doctor FOR INSERT WITH CHECK (auth.uid() = doctor_id);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', ''));
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Updated_at trigger
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
