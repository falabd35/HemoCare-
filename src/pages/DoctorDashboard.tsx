import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import MobileLayout from "@/components/layout/MobileLayout";
import { Search, User, ChevronLeft, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function DoctorDashboard() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [patients, setPatients] = useState<any[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (user) {
      // Get assigned patients
      supabase.from("patient_doctor").select("patient_id").eq("doctor_id", user.id)
        .then(async ({ data: assignments }) => {
          if (assignments && assignments.length > 0) {
            const ids = assignments.map(a => a.patient_id);
            const { data: profiles } = await supabase.from("profiles")
              .select("*").in("user_id", ids);
            setPatients(profiles || []);
          }
        });
    }
  }, [user]);

  const filtered = patients.filter(p =>
    p.full_name?.includes(search)
  );

  const handleSignOut = async () => {
    await signOut();
    navigate("/auth");
  };

  return (
    <MobileLayout showNav={false}>
      <div className="bg-primary text-primary-foreground px-4 py-6">
        <div className="flex items-center justify-between mb-4">
          <button onClick={handleSignOut} className="text-primary-foreground/80">
            <LogOut size={20} />
          </button>
          <h1 className="text-xl font-bold">لوحة تحكم الطبيب</h1>
        </div>
        <div className="relative">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-4 py-3 rounded-lg bg-primary-foreground/10 text-primary-foreground placeholder:text-primary-foreground/50 text-sm pr-10"
            placeholder="البحث عن مريض..."
          />
          <Search size={18} className="absolute right-3 top-3.5 text-primary-foreground/50" />
        </div>
      </div>

      <div className="px-4 py-4 space-y-3">
        <h2 className="text-base font-bold">قائمة المرضى ({filtered.length})</h2>
        {filtered.length === 0 && (
          <p className="text-center text-muted-foreground py-8">
            {patients.length === 0 ? "لا يوجد مرضى مسجلون" : "لا توجد نتائج"}
          </p>
        )}
        {filtered.map((p) => (
          <button key={p.id} onClick={() => navigate(`/doctor/patient/${p.user_id}`)}
            className="w-full bg-card rounded-xl p-4 border border-border flex items-center gap-3 hover:shadow-md transition-shadow">
            <ChevronLeft size={18} className="text-muted-foreground" />
            <div className="flex-1 text-right">
              <p className="font-semibold text-sm">{p.full_name}</p>
              <p className="text-xs text-muted-foreground">
                {p.hemophilia_type ? `هيموفيليا ${p.hemophilia_type}` : ""}
                {p.hemophilia_severity ? ` • ${p.hemophilia_severity}` : ""}
              </p>
            </div>
            <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center">
              <User size={20} className="text-accent" />
            </div>
          </button>
        ))}
      </div>
    </MobileLayout>
  );
}
