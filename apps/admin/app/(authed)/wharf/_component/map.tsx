"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type WharfMapProps = {
  lat: number;
  lon: number;
};

// Dynamically load Google Maps JS API and render a single marker for the wharf
export default function WharfMap({ lat, lon }: WharfMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [map, setMap] = useState<any | null>(null);
  const [marker, setMarker] = useState<any | null>(null);

  // Keep a stable center object to avoid unnecessary map resets
  const center = useMemo(() => ({ lat, lng: lon }), [lat, lon]);

  // Load Google Maps script once
  useEffect(() => {
    const ensureGoogleMapsLoaded = () => {
      if (typeof window === "undefined") return;
      // Already loaded
      if ((window as any).google?.maps) {
        setIsLoaded(true);
        return;
      }

      const existing = document.querySelector(
        'script[src^="https://maps.googleapis.com/maps/api/js"]'
      );
      if (existing) {
        existing.addEventListener("load", () => setIsLoaded(true), { once: true });
        existing.addEventListener("error", () => setIsLoaded(false), { once: true });
        return;
      }

      const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
      const script = document.createElement("script");
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
      script.async = true;
      script.defer = true;
      script.addEventListener("load", () => setIsLoaded(true));
      script.addEventListener("error", () => setIsLoaded(false));
      document.head.appendChild(script);
    };

    ensureGoogleMapsLoaded();
  }, []);

  // Initialize the map once the API is loaded
  useEffect(() => {
    if (!isLoaded || map || !containerRef.current) return;

    const g = (window as any).google;
    if (!g?.maps) return;

    const mapInstance = new g.maps.Map(containerRef.current, {
      center,
      zoom: 16,
      mapTypeId: "roadmap",
      streetViewControl: false,
      fullscreenControl: false,
      mapTypeControl: false,
    });

    setMap(mapInstance);
  }, [isLoaded, center, map]);

  // Create or update marker when map is ready or position changes
  useEffect(() => {
    if (!map) return;

    const g = (window as any).google;
    if (!g?.maps) return;

    if (!marker) {
      const m = new g.maps.Marker({
        map,
        position: center,
        title: "Wharf Location",
      });
      setMarker(m);
      return;
    }

    marker.setPosition(center);
  }, [map, marker, center]);

  // Pan smoothly to new center when lat/lon change
  useEffect(() => {
    if (!map) return;
    map.panTo(center);
  }, [map, center]);

  return (
    <div className="w-full aspect-video">
      <div
        ref={containerRef}
        className="w-full aspect-video rounded-xl min-h-[300px] max-h-[600px]"
      />
      {!isLoaded && (
        <div
          className="h-[300px] w-full rounded-lg flex items-center justify-center bg-gray-100"
        >
          <span style={{ color: "#4b5563" }}>Loading map...</span>
        </div>
      )}
    </div>
  );
}
