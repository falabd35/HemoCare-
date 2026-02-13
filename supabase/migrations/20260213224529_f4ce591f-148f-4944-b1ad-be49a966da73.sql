
-- Create biosignal_readings table for wearable device data
CREATE TABLE public.biosignal_readings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  device_name TEXT,
  heart_rate INTEGER,
  spo2 INTEGER,
  systolic_bp INTEGER,
  diastolic_bp INTEGER,
  reading_time TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  auto_logged BOOLEAN DEFAULT true,
  notes TEXT
);

-- Enable RLS
ALTER TABLE public.biosignal_readings ENABLE ROW LEVEL SECURITY;

-- Users can view their own readings
CREATE POLICY "Users can view their own biosignal readings"
ON public.biosignal_readings FOR SELECT
USING (auth.uid() = user_id);

-- Users can insert their own readings
CREATE POLICY "Users can insert their own biosignal readings"
ON public.biosignal_readings FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can delete their own readings
CREATE POLICY "Users can delete their own biosignal readings"
ON public.biosignal_readings FOR DELETE
USING (auth.uid() = user_id);

-- Doctors can view their patients' readings
CREATE POLICY "Doctors can view patient biosignal readings"
ON public.biosignal_readings FOR SELECT
USING (
  public.has_role(auth.uid(), 'doctor') AND
  public.is_assigned_doctor(auth.uid(), user_id)
);

-- Index for fast user queries
CREATE INDEX idx_biosignal_readings_user_time ON public.biosignal_readings(user_id, reading_time DESC);
