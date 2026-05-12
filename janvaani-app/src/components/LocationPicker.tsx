"use client";
import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix for default marker icons in Leaflet + Next.js
const DefaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

interface LocationPickerProps {
  onLocationSelect: (lat: number, lon: number) => void;
  initialPos?: [number, number];
}

function MapUpdater({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 15);
  }, [center, map]);
  return null;
}

function LocationMarker({ onSelect, position }: { onSelect: (lat: number, lon: number) => void, position: [number, number] }) {
  useMapEvents({
    click(e) {
      onSelect(e.latlng.lat, e.latlng.lng);
    },
  });

  return position ? <Marker position={position} /> : null;
}

export default function LocationPicker({ onLocationSelect, initialPos }: LocationPickerProps) {
  const [position, setPosition] = useState<[number, number]>(initialPos || [18.5204, 73.8567]);

  const handleSelect = (lat: number, lon: number) => {
    setPosition([lat, lon]);
    onLocationSelect(lat, lon);
  };

  return (
    <div style={{ height: "300px", width: "100%", borderRadius: "12px", overflow: "hidden", border: "1px solid var(--border-color)" }}>
      <MapContainer center={position} zoom={13} style={{ height: "100%", width: "100%" }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapUpdater center={position} />
        <LocationMarker onSelect={handleSelect} position={position} />
      </MapContainer>
      <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", padding: "0.5rem", background: "var(--bg-secondary)" }}>
         Click on the map to refine your location
      </div>
    </div>
  );
}
