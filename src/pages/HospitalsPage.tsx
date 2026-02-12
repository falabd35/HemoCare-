import { useState, useEffect, lazy, Suspense } from "react";
import { supabase } from "@/integrations/supabase/client";
import MobileLayout from "@/components/layout/MobileLayout";
import PageHeader from "@/components/layout/PageHeader";
import { Phone, MapPin, Filter, List, Map as MapIcon } from "lucide-react";

const HospitalsMap = lazy(() => import("@/components/HospitalsMap"));

export default function HospitalsPage() {
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [filter, setFilter] = useState({ governorate: "", hasFactor: false, isSubsidized: false });
  const [view, setView] = useState<"list" | "map">("list");

  useEffect(() => {
    let query = supabase.from("hospitals").select("*");
    if (filter.governorate) query = query.eq("governorate", filter.governorate);
    if (filter.hasFactor) query = query.eq("has_factor", true);
    if (filter.isSubsidized) query = query.eq("is_subsidized", true);
    query.then(({ data }) => setHospitals(data || []));
  }, [filter]);

  

  return (
    <MobileLayout showNav={true}>
      <PageHeader title="المستشفيات والمراكز العلاجية" />
      <div className="px-4 py-4 space-y-3">
        {/* View Toggle */}
        <div className="flex gap-2">
          <button
            onClick={() => setView("list")}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 transition-colors ${
              view === "list" ? "bg-accent text-accent-foreground" : "bg-card border border-border text-muted-foreground"
            }`}
          >
            <List size={14} /> قائمة
          </button>
          <button
            onClick={() => setView("map")}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 transition-colors ${
              view === "map" ? "bg-accent text-accent-foreground" : "bg-card border border-border text-muted-foreground"
            }`}
          >
            <MapIcon size={14} /> خريطة
          </button>
        </div>

        {/* Filters */}
        <div className="bg-card rounded-xl p-4 border border-border space-y-3">
          <div className="flex items-center gap-2 justify-end">
            <span className="text-sm font-semibold">تصفية</span>
            <Filter size={16} className="text-accent" />
          </div>
          <input
            value={filter.governorate}
            onChange={(e) => setFilter({ ...filter, governorate: e.target.value })}
            className="w-full px-4 py-2 rounded-lg border border-border bg-background text-sm"
            placeholder="المحافظة"
          />
          <div className="flex gap-3 text-sm">
            <label className="flex items-center gap-1">
              <input type="checkbox" checked={filter.hasFactor}
                onChange={(e) => setFilter({ ...filter, hasFactor: e.target.checked })} />
              يتوفر مصل
            </label>
            <label className="flex items-center gap-1">
              <input type="checkbox" checked={filter.isSubsidized}
                onChange={(e) => setFilter({ ...filter, isSubsidized: e.target.checked })} />
              مدعم/مجاني
            </label>
          </div>
        </div>

        {/* Map View */}
        {view === "map" && (
          <div className="rounded-xl overflow-hidden border border-border" style={{ height: 400 }}>
            <Suspense fallback={<div className="h-full flex items-center justify-center text-muted-foreground text-sm">جاري تحميل الخريطة...</div>}>
              <HospitalsMap hospitals={hospitals} />
            </Suspense>
          </div>
        )}

        {/* List View */}
        {view === "list" && (
          <>
            {hospitals.length === 0 && (
              <p className="text-center text-muted-foreground py-8">لا توجد مستشفيات مسجلة</p>
            )}
            {hospitals.map((h) => (
              <div key={h.id} className="bg-card rounded-xl p-4 border border-border space-y-2">
                <h3 className="text-sm font-bold text-right">{h.name}</h3>
                {h.governorate && <p className="text-xs text-muted-foreground text-right">{h.governorate}</p>}
                {h.address && <p className="text-xs text-muted-foreground text-right">{h.address}</p>}
                <div className="flex gap-2 flex-wrap">
                  {h.has_factor && <span className="px-2 py-1 bg-severity-mild text-xs rounded-full severity-mild">يتوفر مصل</span>}
                  {h.is_subsidized && <span className="px-2 py-1 bg-accent text-xs rounded-full text-accent-foreground">مدعم</span>}
                </div>
                <div className="flex gap-2 mt-2">
                  {h.phone && (
                    <button onClick={() => window.open(`tel:${h.phone}`)}
                      className="flex-1 py-2 bg-accent text-accent-foreground rounded-lg text-xs font-semibold flex items-center justify-center gap-1">
                      <Phone size={14} /> اتصال
                    </button>
                  )}
                  {h.latitude && h.longitude && (
                    <button
                      onClick={() => window.open(`https://www.google.com/maps?q=${h.latitude},${h.longitude}`, "_blank")}
                      className="flex-1 py-2 bg-secondary text-secondary-foreground rounded-lg text-xs font-semibold flex items-center justify-center gap-1">
                      <MapPin size={14} /> الاتجاهات
                    </button>
                  )}
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </MobileLayout>
  );
}
