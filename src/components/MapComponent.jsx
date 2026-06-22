import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { useTravel } from '../context/TravelContext';

// Define custom HTML/SVG icons to prevent Vite asset resolution issues and create a modern look
const createPulsingMarker = (colorHex, pulseColorHex) => {
  return L.divIcon({
    html: `
      <div class="relative flex items-center justify-center w-8 h-8">
        <span class="absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping" style="background-color: ${pulseColorHex};"></span>
        <span class="relative inline-flex rounded-full h-4 w-4 border-2 border-white shadow-md" style="background-color: ${colorHex};"></span>
      </div>
    `,
    className: 'custom-pulsing-marker',
    iconSize: [32, 32],
    iconAnchor: [16, 16]
  });
};

const sourceIcon = createPulsingMarker('#10B981', '#34D399'); // Green pulse
const destIcon = createPulsingMarker('#F97316', '#FB923C'); // Orange pulse

export default function MapComponent() {
  const { source, destination, routePath, theme } = useTravel();
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersGroupRef = useRef(null);
  const routePolylineRef = useRef(null);

  // Initialize Map
  useEffect(() => {
    if (mapContainerRef.current && !mapInstanceRef.current) {
      // Center on India by default
      mapInstanceRef.current = L.map(mapContainerRef.current, {
        zoomControl: false,
        attributionControl: true
      }).setView([21.84, 82.72], 5);

      // Add zoom control to bottom right instead of default top left
      L.control.zoom({
        position: 'bottomright'
      }).addTo(mapInstanceRef.current);

      // Add tile layer
      const tiles = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(mapInstanceRef.current);

      // Layer groups for markers
      markersGroupRef.current = L.layerGroup().addTo(mapInstanceRef.current);
    }

    return () => {
      // Clean up map instance on unmount
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Apply tile filters when theme changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (map) {
      const tilePane = map.getPanes().tilePane;
      if (tilePane) {
        if (theme === 'light') {
          tilePane.style.filter = '';
        } else if (theme === 'ocean') {
          tilePane.style.filter = 'invert(90%) hue-rotate(195deg) brightness(80%) contrast(105%)';
        } else if (theme === 'purple') {
          tilePane.style.filter = 'invert(90%) hue-rotate(255deg) brightness(85%) contrast(105%)';
        } else if (theme === 'emerald') {
          tilePane.style.filter = 'invert(90%) hue-rotate(110deg) brightness(80%) contrast(100%)';
        } else if (theme === 'sunset') {
          tilePane.style.filter = 'invert(90%) hue-rotate(335deg) brightness(85%) contrast(100%)';
        } else {
          // default dark
          tilePane.style.filter = 'invert(90%) hue-rotate(180deg) brightness(85%) contrast(100%)';
        }
      }
    }
  }, [theme]);

  // Update Markers & Zoom
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersGroup = markersGroupRef.current;
    
    if (!map || !markersGroup) return;

    // Clear previous markers & polylines
    markersGroup.clearLayers();
    if (routePolylineRef.current) {
      routePolylineRef.current.remove();
      routePolylineRef.current = null;
    }

    const bounds = [];

    // Add Source Marker
    if (source && source.lat && source.lng) {
      const sourceMarker = L.marker([source.lat, source.lng], { icon: sourceIcon })
        .bindPopup(`<strong class="text-brand-green font-medium">Starting Location</strong><br/>${source.name}`)
        .addTo(markersGroup);
      bounds.push([source.lat, source.lng]);
    }

    // Add Destination Marker
    if (destination && destination.lat && destination.lng) {
      const destMarker = L.marker([destination.lat, destination.lng], { icon: destIcon })
        .bindPopup(`<strong class="text-brand-orange font-medium">Destination</strong><br/>${destination.name}`)
        .addTo(markersGroup);
      bounds.push([destination.lat, destination.lng]);
    }

    // Draw Route Polyline
    if (routePath && routePath.length > 0) {
      const themeAccents = {
        dark: '#06B6D4',
        light: '#2563eb',
        ocean: '#06b6d4',
        purple: '#ec4899',
        emerald: '#10b981',
        sunset: '#f97316'
      };
      
      routePolylineRef.current = L.polyline(routePath, {
        color: themeAccents[theme] || '#06B6D4', // Theme-aware glowing line
        weight: 4,
        opacity: 0.9,
        lineCap: 'round',
        lineJoin: 'round',
        className: 'route-line-dashed' // Animated dashes (pulsing movement)
      }).addTo(map);

      // Add all polyline points to map bounding box calculations
      routePath.forEach(pt => bounds.push(pt));
    }

    // Pan & Zoom to fit markers/paths
    if (bounds.length > 0) {
      map.fitBounds(bounds, {
        padding: [50, 50],
        maxZoom: 14,
        animate: true,
        duration: 1.5
      });
    } else {
      // Reset view to default India coordinates
      map.setView([21.84, 82.72], 5, { animate: true });
    }
  }, [source, destination, routePath]);

  return (
    <div className="w-full h-full relative z-0">
      <div 
        ref={mapContainerRef} 
        className="w-full h-full outline-none"
        style={{ minHeight: '300px' }}
      />
    </div>
  );
}
