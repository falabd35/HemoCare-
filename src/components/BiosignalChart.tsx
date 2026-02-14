import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Activity } from "lucide-react";
import { format } from "date-fns";

type Reading = {
  reading_time: string;
  heart_rate: number | null;
  spo2: number | null;
  systolic_bp: number | null;
};

export default function BiosignalChart() {
  const { user } = useAuth();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetchData = async () => {
      const { data: readings } = await supabase
        .from("biosignal_readings")
        .select("reading_time, heart_rate, spo2, systolic_bp")
        .eq("user_id", user.id)
        .order("reading_time", { ascending: true })
        .limit(30);

      if (readings && readings.length > 0) {
        setData(
          readings.map((r: Reading) => ({
            date: format(new Date(r.reading_time), "MM/dd"),
            النبض: r.heart_rate,
            SpO2: r.spo2,
            الضغط: r.systolic_bp,
          }))
        );
      }
      setLoading(false);
    };
    fetchData();
  }, [user]);

  if (loading || data.length === 0) return null;

  return (
    <div className="bg-card rounded-xl border border-border p-4">
      <div className="flex items-center gap-2 mb-3">
        <Activity size={18} className="text-primary" />
        <h3 className="text-sm font-semibold text-foreground">القراءات الحيوية</h3>
      </div>
      <div className="h-48 w-full" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
            <XAxis dataKey="date" tick={{ fontSize: 10 }} className="fill-muted-foreground" />
            <YAxis tick={{ fontSize: 10 }} className="fill-muted-foreground" />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
                fontSize: "12px",
              }}
            />
            <Legend wrapperStyle={{ fontSize: "11px" }} />
            <Line type="monotone" dataKey="النبض" stroke="hsl(var(--destructive))" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="SpO2" stroke="hsl(var(--accent))" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="الضغط" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
