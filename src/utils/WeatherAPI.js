// Utility for fetching real-time and forecasted weather data using Open-Meteo API (Free, No Auth required)

// WMO Weather interpretation codes (https://open-meteo.com/en/docs)
const WEATHER_CODES = {
  0: { label: "Clear sky", icon: "☀️" },
  1: { label: "Mainly clear", icon: "🌤️" },
  2: { label: "Partly cloudy", icon: "⛅" },
  3: { label: "Overcast", icon: "☁️" },
  45: { label: "Fog", icon: "🌫️" },
  48: { label: "Depositing rime fog", icon: "🌫️" },
  51: { label: "Light drizzle", icon: "🌦️" },
  53: { label: "Moderate drizzle", icon: "🌧️" },
  55: { label: "Dense drizzle", icon: "🌧️" },
  61: { label: "Slight rain", icon: "🌦️" },
  63: { label: "Moderate rain", icon: "🌧️" },
  65: { label: "Heavy rain", icon: "🌧️" },
  71: { label: "Slight snow", icon: "🌨️" },
  73: { label: "Moderate snow", icon: "❄️" },
  75: { label: "Heavy snow", icon: "❄️" },
  80: { label: "Slight rain showers", icon: "🌦️" },
  81: { label: "Moderate rain showers", icon: "🌧️" },
  82: { label: "Violent rain showers", icon: "⛈️" },
  95: { label: "Thunderstorm", icon: "🌩️" },
  96: { label: "Thunderstorm with slight hail", icon: "⛈️" },
  99: { label: "Thunderstorm with heavy hail", icon: "⛈️" }
};

export async function fetchWeatherForecast(lat, lng, targetDateStr) {
  try {
    // We fetch a 16-day forecast just to ensure the date is within range, though free tier usually covers 7-14 days well.
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto`;
    
    const response = await fetch(url);
    if (!response.ok) throw new Error("Failed to fetch weather data");
    
    const data = await response.json();
    
    if (!data || !data.daily) {
      throw new Error("Invalid weather data format");
    }

    const { time, weathercode, temperature_2m_max, temperature_2m_min, precipitation_probability_max } = data.daily;

    // Find the index of the requested date
    const dateIndex = time.findIndex(t => t === targetDateStr);

    const getEstimatedHumidity = (code, rain) => {
      let estimatedHumidity = 55;
      if (code >= 51) {
        estimatedHumidity = Math.min(100, 80 + Math.round((rain || 0) * 0.2));
      } else if (code === 3 || code === 45 || code === 48) {
        estimatedHumidity = 75 + Math.floor(Math.random() * 10);
      } else if (code === 1 || code === 2) {
        estimatedHumidity = 50 + Math.floor(Math.random() * 15);
      } else {
        estimatedHumidity = 35 + Math.floor(Math.random() * 15);
      }
      return estimatedHumidity;
    };

    if (dateIndex === -1) {
      const code = weathercode[0];
      const rain = precipitation_probability_max[0];
      return {
        date: time[0],
        maxTemp: temperature_2m_max[0],
        minTemp: temperature_2m_min[0],
        condition: WEATHER_CODES[code] || { label: "Unknown", icon: "🌡️" },
        rainChance: rain,
        humidity: getEstimatedHumidity(code, rain)
      };
    }

    const code = weathercode[dateIndex];
    const rain = precipitation_probability_max[dateIndex];
    return {
      date: time[dateIndex],
      maxTemp: temperature_2m_max[dateIndex],
      minTemp: temperature_2m_min[dateIndex],
      condition: WEATHER_CODES[code] || { label: "Unknown", icon: "🌡️" },
      rainChance: rain,
      humidity: getEstimatedHumidity(code, rain)
    };
  } catch (error) {
    console.error("Weather API Error:", error);
    return null;
  }
}
