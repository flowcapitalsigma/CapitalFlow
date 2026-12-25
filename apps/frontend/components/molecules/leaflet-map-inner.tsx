'use client'

import { MapContainer, TileLayer, Circle, Polyline, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

// Puntos de referencia APROXIMADOS (no es la dirección exacta de la tienda,
// solo un punto público conocido para ubicar la zona de cobertura en el mapa).
const CENTRO: [number, number] = [19.436, -99.142];
const MILPA_ALTA: [number, number] = [19.1936, -99.0231];
const RADIUS_METERS = 5000;

// Trayecto ilustrativo Centro -> Milpa Alta (ruta escolar). Es una referencia
// aproximada del corredor cubierto, no la ruta exacta calle por calle.
const ROUTE_PATH: [number, number][] = [
  CENTRO,
  [19.3927, -99.1567],
  [19.3467, -99.1618],
  [19.2827, -99.131],
  [19.2647, -99.1031],
  [19.22, -99.05],
  MILPA_ALTA,
];

const ORANGE = "#ea580c";

export default function LeafletMapInner() {
  return (
    <MapContainer
      center={[19.32, -99.09]}
      zoom={11}
      scrollWheelZoom={false}
      className="w-full h-full"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {/* Zona Centro (Alameda / Bellas Artes), radio 5 km */}
      <Circle
        center={CENTRO}
        radius={RADIUS_METERS}
        pathOptions={{ color: ORANGE, fillColor: ORANGE, fillOpacity: 0.15, weight: 2 }}
      >
        <Popup>Envío gratis · Zona Centro (radio 5 km)</Popup>
      </Circle>

      {/* Zona Milpa Alta, radio 5 km */}
      <Circle
        center={MILPA_ALTA}
        radius={RADIUS_METERS}
        pathOptions={{ color: ORANGE, fillColor: ORANGE, fillOpacity: 0.15, weight: 2 }}
      >
        <Popup>Envío gratis · Zona Milpa Alta (radio 5 km)</Popup>
      </Circle>

      {/* Corredor ancho y semitransparente que representa la ruta cubierta */}
      <Polyline
        positions={ROUTE_PATH}
        pathOptions={{ color: ORANGE, weight: 34, opacity: 0.12 }}
      />
      {/* Línea fina encima marcando el trayecto en sí */}
      <Polyline
        positions={ROUTE_PATH}
        pathOptions={{ color: ORANGE, weight: 3, opacity: 0.8, dashArray: "6 8" }}
      >
        <Popup>Envío gratis · Ruta Centro – Milpa Alta</Popup>
      </Polyline>
    </MapContainer>
  );
}