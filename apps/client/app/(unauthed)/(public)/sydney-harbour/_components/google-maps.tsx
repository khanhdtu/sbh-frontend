"use client";

import { useEffect, useRef, useState } from "react";

// Define the structure for location data
export interface LocationData {
  id: string;
  name: string;
  lat: number;
  lng: number;
  description?: string;
  icon?: string;
}

interface GoogleMapsProps {
  locations: LocationData[];
  center?: { lat: number; lng: number };
  zoom?: number;
  height?: string;
  className?: string;
}

export function GoogleMaps({
  locations,
  center = { lat: 20.9940985, lng: 105.7900418 }, // Default to Sydney Opera House
  zoom = 13,
  height = "400px",
  className = "",
}: GoogleMapsProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [markers, setMarkers] = useState<google.maps.Marker[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load Google Maps API
  useEffect(() => {
    const loadGoogleMaps = () => {
      if (window.google && window.google.maps) {
        setIsLoaded(true);
        return;
      }

      const script = document.createElement("script");
      script.src = `https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&libraries=places`;
      script.async = true;
      script.defer = true;
      script.onload = () => setIsLoaded(true);
      script.onerror = () => console.error("Failed to load Google Maps API");
      document.head.appendChild(script);
    };

    loadGoogleMaps();
  }, []);

  // Initialize map
  useEffect(() => {
    if (!isLoaded || !mapRef.current || map) return;

    const mapInstance = new google.maps.Map(mapRef.current, {
      center,
      zoom,
      mapTypeId: google.maps.MapTypeId.ROADMAP,
    });

    setMap(mapInstance);
  }, [isLoaded, center, zoom, map]);

  // Add markers to map
  useEffect(() => {
    if (!map || !locations.length) return;

    // Clear existing markers
    markers.forEach((marker) => marker.setMap(null));

    const newMarkers = locations.map((location) => {
      const marker = new google.maps.Marker({
        position: { lat: location.lat, lng: location.lng },
        map,
        title: location.name,
        animation: google.maps.Animation.DROP,
      });

      // Create info window for each marker
      const infoWindow = new google.maps.InfoWindow({
        content: `
          <div style="padding: 10px; max-width: 200px;">
            <h3 style="margin: 0 0 8px 0; font-size: 16px; font-weight: bold; color: #333;">
              ${location.name}
            </h3>
            ${location.description ? `<p style="margin: 0; font-size: 14px; color: #666;">${location.description}</p>` : ""}
          </div>
        `,
      });

      // Add click listener to marker
      marker.addListener("click", () => {
        infoWindow.open(map, marker);
      });

      return marker;
    });

    setMarkers(newMarkers);

    // Fit map to show all markers
    if (locations.length > 1) {
      const bounds = new google.maps.LatLngBounds();
      locations.forEach((location) => {
        bounds.extend(new google.maps.LatLng(location.lat, location.lng));
      });
      map.fitBounds(bounds);
    }
  }, [map, locations]);

  return (
    <div className={`w-full ${className}`}>
      <div ref={mapRef} style={{ height }} className="w-full" />
      {!isLoaded && (
        <div
          style={{ height }}
          className="flex items-center justify-center bg-gray-100 rounded-lg border border-gray-200"
        >
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
            <p className="text-gray-600">Loading map...</p>
          </div>
        </div>
      )}
    </div>
  );
}


// Example usage component
export function SydneyHarbourMap({data: sydneyHarbourLocations = []}: { data?: LocationData[] }) {
  return (
    <div className="w-full">
      <GoogleMaps
        locations={sydneyHarbourLocations}
        center={{ lat: -33.8568, lng: 151.2153 }}
        zoom={12}
        height="500px"
        className="mx-auto"
      />
    </div>
  );
}
