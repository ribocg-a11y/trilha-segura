import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { SITE_CENTER, SITE_ZOOM, type FrontCheckin } from "@/lib/front-map";
import type { PersonLocation } from "@/lib/admin-sheet";

export default function SiteMap({
  points,
  locations = [],
  showPeople,
}: {
  points: FrontCheckin[];
  locations?: PersonLocation[];
  showPeople: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!host.current) return;
    const map = L.map(host.current, { scrollWheelZoom: false }).setView([SITE_CENTER.lat, SITE_CENTER.lng], SITE_ZOOM);
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
      attribution: "Imagem © Esri",
      maxZoom: 18,
    }).addTo(map);
    const layer = L.layerGroup().addTo(map);
    const located = points.filter((item) => typeof item.latitude === "number" && typeof item.longitude === "number");
    located.forEach((item) => {
      const marker = L.circleMarker([item.latitude!, item.longitude!], {
        radius: 8,
        color: item.role === "tst" ? "#0F5B68" : "#F05D23",
        fillColor: item.role === "tst" ? "#0F5B68" : "#F05D23",
        fillOpacity: 0.9,
        weight: 2,
      });
      marker.bindTooltip(showPeople ? `${item.name} · ${item.company}` : item.company);
      marker.addTo(layer);
    });
    locations.filter((item) => typeof item.latitude === "number" && typeof item.longitude === "number").forEach((item) => {
      const marker = L.circleMarker([item.latitude!, item.longitude!], {
        radius: 7,
        color: "#1D4E89",
        fillColor: "#1D4E89",
        fillOpacity: 0.85,
        weight: 2,
      });
      marker.bindTooltip(showPeople ? `${item.name} · localização` : item.company);
      marker.addTo(layer);
    });
    const timer = window.setTimeout(() => map.invalidateSize(), 80);
    return () => {
      window.clearTimeout(timer);
      map.remove();
    };
  }, [points, locations, showPeople]);

  return <div ref={host} className="front-map-canvas" role="img" aria-label="Mapa de satélite da unidade Nexa em Vazante" />;
}
