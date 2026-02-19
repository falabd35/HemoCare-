import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import DoctorLayout from "@/components/layout/DoctorLayout";

export default function DoctorPatientDetailPage() {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [lastDose, setLastDose] = useState<any>(null);
  const [lastBleeding, setLastBleeding] = useState<any>(null);

  useEffect(() => {
    if (!patientId) return;

    supabase
      .from("profiles")
      .select("*")
      .eq("user_id", patientId)
      .maybeSingle()
      .then(({ data }) => setProfile(data));

    supabase
      .from("doses")
      .select("*")
      .eq("user_id", patientId)
      .order("dose_date", { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data }) => setLastDose(data));

    supabase
      .from("bleeding_logs")
      .select("*")
      .eq("user_id", patientId)
      .order("bleeding_date", { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data }) => setLastBleeding(data));
  }, [patientId]);

  const handleCall = () => {
    if (profile?.phone) {
      window.location.href = `tel:${profile.phone}`;
    }
  };

  return (
    <DoctorLayout showNav={true}>
      {/* Header */}
      <div className="bg-white px-5 py-4 flex items-center justify-between border-b border-gray-100">
        <button onClick={() => navigate(-1)} className="text-gray-500 text-xl">⇐</button>
        <h1 className="text-lg font-bold text-gray-800">
          {profile?.full_name || "ملف المريض"}
        </h1>
        <div className="w-6" />
      </div>

      <div className="px-4 py-4 space-y-3">
        {/* Patient Data */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h2 className="text-base font-bold text-gray-800 text-right mb-3">
            بيانات المريض
          </h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">العمر</span>
              <span className="font-medium text-gray-800">
                {profile?.age || "—"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">نوع الهيموفيليا</span>
              <span className="font-medium text-gray-800">
                {profile?.hemophilia_type || "—"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">الشدة</span>
              <span className="font-medium text-gray-800">
                {profile?.hemophilia_severity || "—"}
              </span>
            </div>
          </div>
        </div>

        {/* Last Dose */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h2 className="text-base font-bold text-gray-800 text-right mb-3">
            الجرعة الأخيرة
          </h2>
          {lastDose ? (
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">تاريخ الجرعة</span>
                <span className="font-medium text-gray-800">
                  {lastDose.dose_date}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">الكمية</span>
                <span className="font-medium text-gray-800">
                  وحدة دولية {lastDose.quantity}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-gray-400 text-sm text-right">لا توجد جرعات</p>
          )}
        </div>

        {/* Last Bleeding */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h2 className="text-base font-bold text-gray-800 text-right mb-3">
            آخر نزيف
          </h2>
          {lastBleeding ? (
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">تاريخ النزيف</span>
                <span className="font-medium text-gray-800">
                  {lastBleeding.bleeding_date}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">الشدة</span>
                <span className="font-medium text-gray-800">
                  {lastBleeding.severity}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-gray-400 text-sm text-right">لا توجد نوبات نزيف</p>
          )}
        </div>
      </div>

      {/* Contact Button */}
      <div className="fixed bottom-20 left-0 right-0 max-w-md mx-auto px-4">
        <button
          onClick={handleCall}
          className="w-full py-4 bg-primary text-white rounded-2xl font-bold text-base"
        >
          الاتصال بالمريض
        </button>
      </div>
    </DoctorLayout>
  );
}
