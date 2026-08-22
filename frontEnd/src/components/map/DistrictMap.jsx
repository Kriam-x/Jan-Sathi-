import "leaflet/dist/leaflet.css";

import L from "leaflet";
import { useEffect, useMemo, useState } from "react";
import { CircleMarker, GeoJSON, MapContainer, TileLayer, Tooltip, useMap } from "react-leaflet";

const DEFAULT_CENTER = [22.9734, 78.6569]; // India centroid
// Hard bounds around India so panning/zooming never reveals neighbouring countries.
const INDIA_BOUNDS = [
  [6.0, 67.5],
  [37.2, 97.6],
];
const INDIA_MIN_ZOOM = 4;
const ZOOM_PRESETS = [
  { label: "India", zoom: INDIA_MIN_ZOOM },
  { label: "State", zoom: 6 },
  { label: "District", zoom: 9 },
  { label: "City", zoom: 12 },
  { label: "Street", zoom: 17 },
];

function centroidOf(district) {
  const lat = district.lat ?? district.latitude ?? district.centroid?.lat ?? district.centroid?.[1];
  const lng = district.lng ?? district.longitude ?? district.centroid?.lng ?? district.centroid?.[0];
  if (typeof lat !== "number" || typeof lng !== "number") return null;
  return [lat, lng];
}

/**
 * Leaflet lets you zoom past maxBounds, which reveals neighbouring countries.
 * Clamp the minimum zoom to whatever fits India in the current container size.
 */
function IndiaZoomClamp() {
  const map = useMap();
  useEffect(() => {
    const clamp = () => {
      const fitZoom = map.getBoundsZoom(L.latLngBounds(INDIA_BOUNDS), true);
      const min = Math.max(INDIA_MIN_ZOOM, fitZoom);
      map.setMinZoom(min);
      if (map.getZoom() < min) map.setZoom(min);
    };
    clamp();
    map.on("resize", clamp);
    return () => map.off("resize", clamp);
  }, [map]);
  return null;
}

function ZoomPresets() {
  const map = useMap();
  const goTo = (zoom) => {
    if (zoom <= map.getMinZoom()) {
      map.setZoom(map.getMinZoom());
      map.panInsideBounds(L.latLngBounds(INDIA_BOUNDS), { animate: true });
    } else map.setZoom(zoom);
  };
  return (
    <div className="absolute right-3 top-3 z-500 flex flex-col overflow-hidden rounded-md border border-border bg-background shadow-sm">
      {ZOOM_PRESETS.map((preset) => (
        <button
          key={preset.label}
          type="button"
          onClick={() => goTo(preset.zoom)}
          className="px-3 py-2 text-xs text-foreground transition-colors hover:bg-accent"
        >
          {preset.label}
        </button>
      ))}
    </div>
  );
}

/**
 * Zoomable district map. Renders GeoJSON boundaries when the API provides
 * them, otherwise falls back to centroid markers.
 */
export default function DistrictMap({ districts = [], onSelect, selectedSlug, height = 520 }) {
  const [hovered, setHovered] = useState(null);

  const points = useMemo(
    () =>
      districts
        .map((d) => ({ district: d, center: centroidOf(d) }))
        .filter((item) => item.center !== null),
    [districts],
  );

  const initialCenter = points[0]?.center ?? DEFAULT_CENTER;

  return (
    <div className="relative overflow-hidden rounded-lg border border-border" style={{ height }}>
      <MapContainer
        center={initialCenter}
        zoom={points.length ? 7 : INDIA_MIN_ZOOM}
        minZoom={INDIA_MIN_ZOOM}
        maxZoom={19}
        maxBounds={INDIA_BOUNDS}
        maxBoundsViscosity={1}
        scrollWheelZoom
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
          maxNativeZoom={19}
        />
        <IndiaZoomClamp />
        <ZoomPresets />

        {districts
          .filter((d) => d.boundary)
          .map((d) => (
            <GeoJSON
              key={`boundary-${d.slug ?? d.id}`}
              data={d.boundary}
              style={() => ({
                weight: selectedSlug === d.slug ? 3 : 1.5,
                color: "#0f766e",
                fillOpacity: selectedSlug === d.slug ? 0.25 : 0.08,
              })}
              eventHandlers={{ click: () => onSelect?.(d) }}
            />
          ))}

        {points.map(({ district, center }) => (
          <CircleMarker
            key={`marker-${district.slug ?? district.id}`}
            center={center}
            radius={selectedSlug === district.slug || hovered === district.slug ? 10 : 7}
            pathOptions={{ color: "#0f766e", fillColor: "#0f766e", fillOpacity: 0.7, weight: 2 }}
            eventHandlers={{
              click: () => onSelect?.(district),
              mouseover: () => setHovered(district.slug),
              mouseout: () => setHovered(null),
            }}
          >
            <Tooltip direction="top">
              {district.name ?? district.slug}
              {district.entryCount !== undefined ? ` — ${district.entryCount} entries` : ""}
              {district.votesCast !== undefined ? ` · ${district.votesCast} votes` : ""}
            </Tooltip>

          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}

// Keep Leaflet's default icon paths from breaking under bundling.
if (typeof window !== "undefined" && L?.Icon?.Default) {
  delete L.Icon.Default.prototype._getIconUrl;
}
