import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix default marker icon
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

interface Hospital {
  id: string;
  name: string;
  governorate?: string | null;
  phone?: string | null;
  latitude?: number | null;
  longitude?: number | null;
}

export default function HospitalsMap({ hospitals }: { hospitals: Hospital[] }) {
  const hospitalsWithCoords = hospitals.filter((h) => h.latitude && h.longitude);

  if (hospitalsWithCoords.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
        لا توجد مستشفيات بإحداثيات على الخريطة
      </div>
    );
  }

  return (
    <MapContainer
      center={[30.0444, 31.2357]}
      zoom={6}
      style={{ height: "100%", width: "100%" }}
      scrollWheelZoom={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {hospitalsWithCoords.map((h) => (
        <Marker key={h.id} position={[Number(h.latitude), Number(h.longitude)]}>
          <Popup>
            <div className="text-right" dir="rtl">
              <strong>{h.name}</strong>
              {h.governorate && <p className="text-xs">{h.governorate}</p>}
              {h.phone && <p className="text-xs">{h.phone}</p>}
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
