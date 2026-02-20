export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      activities: {
        Row: {
          activity_date: string
          activity_type: string
          created_at: string
          duration: number
          id: string
          intensity: string
          notes: string | null
          user_id: string
        }
        Insert: {
          activity_date?: string
          activity_type: string
          created_at?: string
          duration: number
          id?: string
          intensity: string
          notes?: string | null
          user_id: string
        }
        Update: {
          activity_date?: string
          activity_type?: string
          created_at?: string
          duration?: number
          id?: string
          intensity?: string
          notes?: string | null
          user_id?: string
        }
        Relationships: []
      }
      appointments: {
        Row: {
          appointment_date: string
          appointment_time: string | null
          created_at: string
          doctor_id: string
          id: string
          notes: string | null
          patient_id: string
          status: string
        }
        Insert: {
          appointment_date: string
          appointment_time?: string | null
          created_at?: string
          doctor_id: string
          id?: string
          notes?: string | null
          patient_id: string
          status?: string
        }
        Update: {
          appointment_date?: string
          appointment_time?: string | null
          created_at?: string
          doctor_id?: string
          id?: string
          notes?: string | null
          patient_id?: string
          status?: string
        }
        Relationships: []
      }
      biosignal_readings: {
        Row: {
          auto_logged: boolean | null
          created_at: string
          device_name: string | null
          diastolic_bp: number | null
          heart_rate: number | null
          id: string
          notes: string | null
          reading_time: string
          spo2: number | null
          systolic_bp: number | null
          user_id: string
        }
        Insert: {
          auto_logged?: boolean | null
          created_at?: string
          device_name?: string | null
          diastolic_bp?: number | null
          heart_rate?: number | null
          id?: string
          notes?: string | null
          reading_time?: string
          spo2?: number | null
          systolic_bp?: number | null
          user_id: string
        }
        Update: {
          auto_logged?: boolean | null
          created_at?: string
          device_name?: string | null
          diastolic_bp?: number | null
          heart_rate?: number | null
          id?: string
          notes?: string | null
          reading_time?: string
          spo2?: number | null
          systolic_bp?: number | null
          user_id?: string
        }
        Relationships: []
      }
      bleeding_logs: {
        Row: {
          bleeding_date: string
          bleeding_time: string | null
          bleeding_type: string
          created_at: string
          id: string
          location: string
          notes: string | null
          severity: string
          user_id: string
        }
        Insert: {
          bleeding_date?: string
          bleeding_time?: string | null
          bleeding_type: string
          created_at?: string
          id?: string
          location: string
          notes?: string | null
          severity: string
          user_id: string
        }
        Update: {
          bleeding_date?: string
          bleeding_time?: string | null
          bleeding_type?: string
          created_at?: string
          id?: string
          location?: string
          notes?: string | null
          severity?: string
          user_id?: string
        }
        Relationships: []
      }
      doctor_notes: {
        Row: {
          created_at: string
          doctor_id: string
          id: string
          note: string
          patient_id: string
          visit_date: string
        }
        Insert: {
          created_at?: string
          doctor_id: string
          id?: string
          note: string
          patient_id: string
          visit_date?: string
        }
        Update: {
          created_at?: string
          doctor_id?: string
          id?: string
          note?: string
          patient_id?: string
          visit_date?: string
        }
        Relationships: []
      }
      doctor_visits: {
        Row: {
          created_at: string
          doctor_name: string | null
          hospital_name: string | null
          id: string
          notes: string | null
          user_id: string
          visit_date: string
        }
        Insert: {
          created_at?: string
          doctor_name?: string | null
          hospital_name?: string | null
          id?: string
          notes?: string | null
          user_id: string
          visit_date?: string
        }
        Update: {
          created_at?: string
          doctor_name?: string | null
          hospital_name?: string | null
          id?: string
          notes?: string | null
          user_id?: string
          visit_date?: string
        }
        Relationships: []
      }
      doses: {
        Row: {
          created_at: string
          dose_date: string
          dose_time: string | null
          factor_type: string
          id: string
          notes: string | null
          quantity: number
          user_id: string
        }
        Insert: {
          created_at?: string
          dose_date?: string
          dose_time?: string | null
          factor_type: string
          id?: string
          notes?: string | null
          quantity: number
          user_id: string
        }
        Update: {
          created_at?: string
          dose_date?: string
          dose_time?: string | null
          factor_type?: string
          id?: string
          notes?: string | null
          quantity?: number
          user_id?: string
        }
        Relationships: []
      }
      hospitals: {
        Row: {
          address: string | null
          created_at: string
          governorate: string | null
          has_factor: boolean | null
          id: string
          is_subsidized: boolean | null
          latitude: number | null
          longitude: number | null
          name: string
          notes: string | null
          phone: string | null
        }
        Insert: {
          address?: string | null
          created_at?: string
          governorate?: string | null
          has_factor?: boolean | null
          id?: string
          is_subsidized?: boolean | null
          latitude?: number | null
          longitude?: number | null
          name: string
          notes?: string | null
          phone?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string
          governorate?: string | null
          has_factor?: boolean | null
          id?: string
          is_subsidized?: boolean | null
          latitude?: number | null
          longitude?: number | null
          name?: string
          notes?: string | null
          phone?: string | null
        }
        Relationships: []
      }
      patient_doctor: {
        Row: {
          case_status: string
          created_at: string
          doctor_id: string
          id: string
          is_active: boolean | null
          patient_id: string
          status: string
        }
        Insert: {
          case_status?: string
          created_at?: string
          doctor_id: string
          id?: string
          is_active?: boolean | null
          patient_id: string
          status?: string
        }
        Update: {
          case_status?: string
          created_at?: string
          doctor_id?: string
          id?: string
          is_active?: boolean | null
          patient_id?: string
          status?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          age: number | null
          assigned_doctor_name: string | null
          assigned_doctor_phone: string | null
          assigned_doctor_specialty: string | null
          avatar_url: string | null
          blood_type: string | null
          created_at: string
          emergency_contact_name: string | null
          emergency_contact_phone: string | null
          emergency_contact_relation: string | null
          full_name: string
          has_joint_replacement: boolean | null
          hemophilia_severity: string | null
          hemophilia_type: string | null
          id: string
          license_number: string | null
          nearest_hospital_address: string | null
          nearest_hospital_name: string | null
          nearest_hospital_phone: string | null
          phone: string | null
          professional_title: string | null
          replaced_joint: string | null
          replaced_joint_other: string | null
          specialty: string | null
          updated_at: string
          user_id: string
          verification_doc_url: string | null
          verification_status: string | null
          weight: number | null
          workplace: string | null
          years_experience: number | null
        }
        Insert: {
          age?: number | null
          assigned_doctor_name?: string | null
          assigned_doctor_phone?: string | null
          assigned_doctor_specialty?: string | null
          avatar_url?: string | null
          blood_type?: string | null
          created_at?: string
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          emergency_contact_relation?: string | null
          full_name?: string
          has_joint_replacement?: boolean | null
          hemophilia_severity?: string | null
          hemophilia_type?: string | null
          id?: string
          license_number?: string | null
          nearest_hospital_address?: string | null
          nearest_hospital_name?: string | null
          nearest_hospital_phone?: string | null
          phone?: string | null
          professional_title?: string | null
          replaced_joint?: string | null
          replaced_joint_other?: string | null
          specialty?: string | null
          updated_at?: string
          user_id: string
          verification_doc_url?: string | null
          verification_status?: string | null
          weight?: number | null
          workplace?: string | null
          years_experience?: number | null
        }
        Update: {
          age?: number | null
          assigned_doctor_name?: string | null
          assigned_doctor_phone?: string | null
          assigned_doctor_specialty?: string | null
          avatar_url?: string | null
          blood_type?: string | null
          created_at?: string
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          emergency_contact_relation?: string | null
          full_name?: string
          has_joint_replacement?: boolean | null
          hemophilia_severity?: string | null
          hemophilia_type?: string | null
          id?: string
          license_number?: string | null
          nearest_hospital_address?: string | null
          nearest_hospital_name?: string | null
          nearest_hospital_phone?: string | null
          phone?: string | null
          professional_title?: string | null
          replaced_joint?: string | null
          replaced_joint_other?: string | null
          specialty?: string | null
          updated_at?: string
          user_id?: string
          verification_doc_url?: string | null
          verification_status?: string | null
          weight?: number | null
          workplace?: string | null
          years_experience?: number | null
        }
        Relationships: []
      }
      symptoms: {
        Row: {
          created_at: string
          has_pain: boolean | null
          id: string
          log_date: string
          notes: string | null
          pain_location: string | null
          severity: number | null
          symptom_type: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          has_pain?: boolean | null
          id?: string
          log_date?: string
          notes?: string | null
          pain_location?: string | null
          severity?: number | null
          symptom_type?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          has_pain?: boolean | null
          id?: string
          log_date?: string
          notes?: string | null
          pain_location?: string | null
          severity?: number | null
          symptom_type?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_assigned_doctor: {
        Args: { _doctor_id: string; _patient_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "patient" | "doctor"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["patient", "doctor"],
    },
  },
} as const
