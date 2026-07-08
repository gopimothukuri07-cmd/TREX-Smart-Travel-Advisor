// Geographic utilities and OpenStreetMap API integrations

const INDIAN_CITIES = [
  { name: "Mumbai, Maharashtra", lat: 19.0760, lng: 72.8777 },
  { name: "Delhi, National Capital Territory", lat: 28.6139, lng: 77.2090 },
  { name: "Bangalore, Karnataka", lat: 12.9716, lng: 77.5946 },
  { name: "Hyderabad, Telangana", lat: 17.3850, lng: 78.4867 },
  { name: "Chennai, Tamil Nadu", lat: 13.0827, lng: 80.2707 },
  { name: "Kolkata, West Bengal", lat: 22.5726, lng: 88.3639 },
  { name: "Pune, Maharashtra", lat: 18.5204, lng: 73.8567 },
  { name: "Ahmedabad, Gujarat", lat: 23.0225, lng: 72.5714 },
  { name: "Jaipur, Rajasthan", lat: 26.9124, lng: 75.7873 },
  { name: "Lucknow, Uttar Pradesh", lat: 26.8467, lng: 80.9462 },
  { name: "Nagpur, Maharashtra", lat: 21.1458, lng: 79.0882 },
  { name: "Visakhapatnam, Andhra Pradesh", lat: 17.6868, lng: 83.2185 },
  { name: "Vijayawada, Andhra Pradesh", lat: 16.5062, lng: 80.6480 },
  { name: "Kochi, Kerala", lat: 9.9312, lng: 76.2673 },
  { name: "Bhopal, Madhya Pradesh", lat: 23.2599, lng: 77.4126 },
  { name: "Patna, Bihar", lat: 25.5941, lng: 85.1376 },
  { name: "Guwahati, Assam", lat: 26.1445, lng: 91.7362 },
  { name: "Srinagar, Jammu & Kashmir", lat: 34.0837, lng: 74.7973 },
  { name: "Bhubaneswar, Odisha", lat: 20.2961, lng: 85.8245 },
  { name: "Dehradun, Uttarakhand", lat: 30.3165, lng: 78.0322 }
];

// Fallback search using local list
export function getLocalCitySuggestions(query) {
  if (!query) return [];
  const normalizedQuery = query.toLowerCase();
  return INDIAN_CITIES.filter(city => 
    city.name.toLowerCase().includes(normalizedQuery)
  );
}

// Haversine formula to compute direct straight-line distance
export function calculateHaversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Search locations using OpenStreetMap Nominatim API
export async function searchLocations(query) {
  if (!query || query.trim().length < 3) return getLocalCitySuggestions(query);

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&countrycodes=in&limit=5`;
    const response = await fetch(url, {
      headers: {
        'Accept-Language': 'en-US,en;q=0.9',
        'User-Agent': 'SmartTravelRouteAdvisor/1.0' // OS guidelines require descriptive UA
      }
    });
    
    if (!response.ok) throw new Error("API Network error");
    
    const data = await response.json();
    if (data.length === 0) return getLocalCitySuggestions(query);
    
    return data.map(item => ({
      name: item.display_name.split(',').slice(0, 3).join(','), // Shorten display name
      lat: parseFloat(item.lat),
      lng: parseFloat(item.lon)
    }));
  } catch (error) {
    console.warn("Nominatim search failed, falling back to local database:", error);
    return getLocalCitySuggestions(query);
  }
}

// Fetch routing geometry and distance using OSRM API, with Haversine fallback
export async function getRoute(source, destination) {
  const { lat: sLat, lng: sLng } = source;
  const { lat: dLat, lng: dLng } = destination;

  // Helper: compute haversine fallback result
  const haversineFallback = () => {
    const distance = Math.round(calculateHaversineDistance(sLat, sLng, dLat, dLng));
    // Apply road-distance correction factor (~1.3x straight line for India)
    const roadDistance = Math.round(distance * 1.3);
    const durationHours = roadDistance / 65;
    const hours = Math.floor(durationHours);
    const minutes = Math.round((durationHours - hours) * 60);
    const durationText = hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;

    // Generate a curved arc between source and dest
    const path = [];
    const steps = 30;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const lat = sLat + (dLat - sLat) * t;
      const lng = sLng + (dLng - sLng) * t;
      const offset = Math.sin(t * Math.PI) * 0.15;
      const dy = dLat - sLat;
      const dx = dLng - sLng;
      const len = Math.sqrt(dx * dx + dy * dy) || 1;
      const px = -dy / len;
      const py = dx / len;
      path.push([lat + px * offset, lng + py * offset]);
    }
    return { distance: roadDistance, durationText, path };
  };

  // Try OSRM first
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000); // 8s timeout

    const url = `https://router.project-osrm.org/route/v1/driving/${sLng},${sLat};${dLng},${dLat}?overview=full&geometries=geojson`;
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);

    if (!response.ok) throw new Error("OSRM request failed");

    const data = await response.json();

    if (data.code !== "Ok" || !data.routes || data.routes.length === 0) {
      throw new Error("No OSRM route found");
    }

    const route = data.routes[0];
    const distanceKm = route.distance / 1000;
    const durationSeconds = route.duration;

    const hours = Math.floor(durationSeconds / 3600);
    const minutes = Math.round((durationSeconds % 3600) / 60);
    const durationText = hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;

    // OSRM returns [lng, lat], Leaflet needs [lat, lng]
    const path = route.geometry.coordinates.map(coord => [coord[1], coord[0]]);

    return { distance: Math.round(distanceKm), durationText, path };

  } catch (error) {
    // OSRM failed for any reason (CORS, rate-limit, timeout, no route, network)
    // Silently fall back to Haversine — never show an error to the user
    console.warn("OSRM routing unavailable, using estimated route:", error.message);
    return haversineFallback();
  }
}

// Reverse geocoding for current position to city name
export async function getCityFromCoordinates(lat, lng) {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`;
    const response = await fetch(url, {
      headers: {
        'Accept-Language': 'en-US,en;q=0.9',
        'User-Agent': 'SmartTravelRouteAdvisor/1.0'
      }
    });
    if (!response.ok) throw new Error("Reverse geocode failed");
    
    const data = await response.json();
    const address = data.address;
    const city = address.city || address.town || address.village || address.suburb || address.state_district || "Detected Location";
    const state = address.state ? `, ${address.state}` : "";
    return `${city}${state}`;
  } catch (error) {
    console.warn("Reverse geocoding failed, using generic name:", error);
    return "Detected Location";
  }
}
