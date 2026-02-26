import { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import DoctorLayout from "@/components/layout/DoctorLayout";
import { useNavigate } from "react-router-dom";
import { Plus, Search, Filter } from "lucide-react";

const statusStyle: Record<string, string> = {
  حرج: "bg-destructive/10 text-destructive",
  متابعة: "bg-yellow-100 text-yellow-700",
  نشط: "bg-primary/10 text-primary",
  مستقر: "bg-green-50 text-green-700",
};

const statusOptions = ["الكل", "مستقر", "نشط", "متابعة", "حرج"];
const typeOptions = ["الكل", "A", "B"];

export default function DoctorPatientsList() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("الكل");
  const [typeFilter, setTypeFilter] = useState("الكل");
  const [showFilters, setShowFilters] = useState(false);

  const fetchPatients = async () => {
    if (!user) return;
    const { data: assignments } = await supabase
      .from("patient_doctor")
      .select("patient_id, is_active, case_status, id, status")
      .eq("doctor_id", user.id)
      .eq("status", "accepted");

    if (assignments && assignments.length > 0) {
      const ids = assignments.map((a) => a.patient_id);
      const { data: profiles } = await supabase
        .from("profiles")
        .select("*")
        .in("user_id", ids);
      const enriched = (profiles || []).map((p) => ({
        ...p,
        assignment_id: assignments.find((a) => a.patient_id === p.user_id)?.id,
        case_status: assignments.find((a) => a.patient_id === p.user_id)?.case_status || "مستقر",
        is_active: assignments.find((a) => a.patient_id === p.user_id)?.is_active,
      }));
      setPatients(enriched);
    } else {
      setPatients([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchPatients();
  }, [user]);

  const filtered = useMemo(() => {
    return patients.filter((p) => {
      const matchesSearch = !search || p.full_name?.includes(search);
      const matchesStatus = statusFilter === "الكل" || p.case_status === statusFilter;
      const matchesType = typeFilter === "الكل" || p.hemophilia_type === typeFilter;
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [patients, search, statusFilter, typeFilter]);

  return (
    <DoctorLayout>
      {/* Header */}
      <div className="bg-card px-5 pt-6 pb-4">
        <h1 className="text-xl font-bold text-foreground text-center">المرضى</h1>
      </div>

      {/* Search & Filter */}
      <div className="px-4 pt-3 space-y-3">
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Search size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="بحث باسم المريض..."
              className="w-full pr-10 pl-4 py-3 bg-card border border-border rounded-xl text-sm text-right focus:outline-none focus:border-primary"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-colors ${
              showFilters ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border text-muted-foreground"
            }`}
          >
            <Filter size={18} />
          </button>
        </div>

        {showFilters && (
          <div className="bg-card rounded-xl border border-border p-4 space-y-3">
            <div>
              <p className="text-xs font-semibold text-muted-foreground mb-2 text-right">الحالة</p>
              <div className="flex flex-wrap gap-2 justify-end">
                {statusOptions.map((s) => (
                  <button
                    key={s}
                    onClick={() => setStatusFilter(s)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                      statusFilter === s
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground mb-2 text-right">نوع الهيموفيليا</p>
              <div className="flex flex-wrap gap-2 justify-end">
                {typeOptions.map((t) => (
                  <button
                    key={t}
                    onClick={() => setTypeFilter(t)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                      typeFilter === t
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {t === "الكل" ? t : `هيموفيليا ${t}`}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="px-4 pt-3 pb-28 space-y-3">
        {loading && (
          <p className="text-center text-muted-foreground py-8">جاري التحميل...</p>
        )}
        {!loading && filtered.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">👥</span>
            </div>
            <p className="text-muted-foreground mb-4 text-sm">
              {patients.length === 0 ? "لا يوجد مرضى مسجلون" : "لا يوجد نتائج مطابقة"}
            </p>
            {patients.length === 0 && (
              <button
                onClick={() => navigate("/doctor/patients/add")}
                className="px-6 py-3 bg-primary text-primary-foreground rounded-xl text-sm font-semibold"
              >
                إضافة مريض
              </button>
            )}
          </div>
        )}
        {filtered.map((p) => (
          <div key={p.id} className="bg-card rounded-2xl p-5 border border-border">
            <div className="text-right mb-1">
              <p className="font-bold text-foreground text-base">{p.full_name}</p>
              <p className="text-sm text-muted-foreground mt-0.5">
                {p.hemophilia_type ? `هيموفيليا ${p.hemophilia_type}` : "نوع غير محدد"}
              </p>
            </div>

            <div className="flex items-center justify-between mt-3">
              <span
                className={`text-xs font-semibold px-3 py-1 rounded-full ${
                  statusStyle[p.case_status] || statusStyle["مستقر"]
                }`}
              >
                {p.case_status}
              </span>
              <button
                className="text-primary text-sm font-semibold"
                onClick={() => navigate(`/doctor/patient/${p.user_id}`)}
              >
                عرض الملف
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* FAB */}
      <button
        onClick={() => navigate("/doctor/patients/add")}
        className="fixed bottom-24 left-5 w-14 h-14 bg-primary rounded-full flex items-center justify-center shadow-lg text-primary-foreground z-40"
      >
        <Plus size={24} />
      </button>
    </DoctorLayout>
  );
}
