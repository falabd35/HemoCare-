
ALTER TABLE public.profiles ADD COLUMN has_joint_replacement boolean DEFAULT false;
ALTER TABLE public.profiles ADD COLUMN replaced_joint text;
ALTER TABLE public.profiles ADD COLUMN replaced_joint_other text;
