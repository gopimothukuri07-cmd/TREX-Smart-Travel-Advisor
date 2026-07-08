import { calculateApsrtcFare } from '../utils/ApsrtcCalculator';

// Travel cost constants and vehicle specifications database

export const FUEL_PRICES = {
  Petrol: 104.5,  // Rs. per liter
  Diesel: 92.8,   // Rs. per liter
  CNG: 87.5,      // Rs. per kg
  Electric: 9.0,  // Rs. per kWh
  JetFuel: 115.0, // Rs. per liter (approx equivalent)
  None: 0         // For train
};

export const CATEGORY_AVERAGE_SPEEDS = {
  Bike: 50,       // km/h
  Scooter: 42,    // km/h
  "Auto Rickshaw": 32, // km/h
  Car: 72,        // km/h
  SUV: 78,        // km/h
  Bus: 55,        // km/h
  Train: 85,      // km/h
  Flight: 650,    // km/h (plus buffer)
  Walking: 5,     // km/h
  Cycle: 15       // km/h
};

export const vehicleDatabase = {
  Bike: {
    Hero: [
      {
        name: "Splendor Plus",
        mileage: 65, // km/L
        tankCapacity: 9.8, // Liters
        topSpeed: 87, // km/h
        fuelType: "Petrol",
        seating: 2,
        comfort: 55, // out of 100
        safety: 45,
        eco: 85,
        bestUseCase: "Solo daily commuting & maximum fuel economy",
        image: "/vehicles/bikes/hero-splendor-plus.jpg"
      },
      {
        name: "HF Deluxe",
        mileage: 68,
        tankCapacity: 9.6,
        topSpeed: 85,
        fuelType: "Petrol",
        seating: 2,
        comfort: 50,
        safety: 40,
        eco: 90,
        bestUseCase: "Budget-friendly rural commuting",
        image: "/vehicles/bikes/hero-hf-deluxe.jpg"
      },
      {
        name: "Passion Pro",
        mileage: 60,
        tankCapacity: 10.0,
        topSpeed: 90,
        fuelType: "Petrol",
        seating: 2,
        comfort: 58,
        safety: 48,
        eco: 80,
        bestUseCase: "Suburban commuting with style",
        image: "/vehicles/bikes/hero-passion-pro.jpg"
      },
      {
        name: "Glamour",
        mileage: 55,
        tankCapacity: 10.0,
        topSpeed: 95,
        fuelType: "Petrol",
        seating: 2,
        comfort: 62,
        safety: 50,
        eco: 78,
        bestUseCase: "City commuting with decent power",
        image: "/vehicles/bikes/hero-glamour.jpg"
      },
      {
        name: "Xtreme 125R",
        mileage: 52,
        tankCapacity: 10.0,
        topSpeed: 110,
        fuelType: "Petrol",
        seating: 2,
        comfort: 65,
        safety: 58,
        eco: 75,
        bestUseCase: "Youthful sporty rides & highway cruises",
        image: "/vehicles/bikes/hero-xtreme-125r.jpg"
      }
    ],
    Honda: [
      {
        name: "CB Shine",
        mileage: 55,
        tankCapacity: 10.5,
        topSpeed: 98,
        fuelType: "Petrol",
        seating: 2,
        comfort: 65,
        safety: 52,
        eco: 78,
        bestUseCase: "Reliable city commuting with smooth engine",
        image: "/vehicles/bikes/honda-cb-shine.jpg"
      },
      {
        name: "Unicorn",
        mileage: 50,
        tankCapacity: 13.0,
        topSpeed: 101,
        fuelType: "Petrol",
        seating: 2,
        comfort: 75,
        safety: 60,
        eco: 70,
        bestUseCase: "Ultra-comfortable daily highway commuting",
        image: "/vehicles/bikes/honda-unicorn.jpg"
      },
      {
        name: "SP 125",
        mileage: 60,
        tankCapacity: 11.0,
        topSpeed: 95,
        fuelType: "Petrol",
        seating: 2,
        comfort: 62,
        safety: 54,
        eco: 82,
        bestUseCase: "Tech-savvy urban commuting",
        image: "/vehicles/bikes/honda-sp-125.jpg"
      }
    ],
    Bajaj: [
      {
        name: "Pulsar 150",
        mileage: 48,
        tankCapacity: 15.0,
        topSpeed: 115,
        fuelType: "Petrol",
        seating: 2,
        comfort: 68,
        safety: 60,
        eco: 68,
        bestUseCase: "Performance city riding & weekend getaways",
        image: "/vehicles/bikes/bajaj-pulsar-150.jpg"
      },
      {
        name: "Platina 110",
        mileage: 70,
        tankCapacity: 11.0,
        topSpeed: 90,
        fuelType: "Petrol",
        seating: 2,
        comfort: 65,
        safety: 45,
        eco: 92,
        bestUseCase: "Extremely comfortable budget commuting",
        image: "/vehicles/bikes/bajaj-platina-110.jpg"
      },
      {
        name: "Avenger Cruise 220",
        mileage: 35,
        tankCapacity: 13.0,
        topSpeed: 120,
        fuelType: "Petrol",
        seating: 2,
        comfort: 80,
        safety: 65,
        eco: 55,
        bestUseCase: "Relaxed long-distance highway cruising",
        image: "/vehicles/bikes/bajaj-avenger-cruise-220.jpg"
      }
    ],
    TVS: [
      {
        name: "Apache RTR 160",
        mileage: 45,
        tankCapacity: 12.0,
        topSpeed: 114,
        fuelType: "Petrol",
        seating: 2,
        comfort: 65,
        safety: 64,
        eco: 65,
        bestUseCase: "Aggressive city riding and track styling",
        image: "/vehicles/bikes/tvs-apache-rtr-160.jpg"
      },
      {
        name: "Raider 125",
        mileage: 57,
        tankCapacity: 10.0,
        topSpeed: 99,
        fuelType: "Petrol",
        seating: 2,
        comfort: 68,
        safety: 55,
        eco: 80,
        bestUseCase: "Modern, feature-rich urban rides",
        image: "/vehicles/bikes/tvs-raider-125.jpg"
      }
    ],
    Yamaha: [
      {
        name: "MT-15 V2",
        mileage: 44,
        tankCapacity: 10.0,
        topSpeed: 130,
        fuelType: "Petrol",
        seating: 2,
        comfort: 60,
        safety: 68,
        eco: 62,
        bestUseCase: "Sporty, hyper-naked urban commuting",
        image: "/vehicles/bikes/yamaha-mt-15-v2.jpg"
      },
      {
        name: "R15 V4",
        mileage: 40,
        tankCapacity: 11.0,
        topSpeed: 140,
        fuelType: "Petrol",
        seating: 2,
        comfort: 50,
        safety: 75,
        eco: 58,
        bestUseCase: "High-speed highway sport touring & track days",
        image: "/vehicles/bikes/yamaha-r15-v4.jpg"
      }
    ],
    Suzuki: [
      {
        name: "Gixxer 150",
        mileage: 45,
        tankCapacity: 12.0,
        topSpeed: 115,
        fuelType: "Petrol",
        seating: 2,
        comfort: 68,
        safety: 62,
        eco: 65,
        bestUseCase: "Aggressive city style & street handling",
        image: "/vehicles/bikes/suzuki-gixxer-150.jpg"
      }
    ],
    "Royal Enfield": [
      {
        name: "Classic 350",
        mileage: 35,
        tankCapacity: 13.0,
        topSpeed: 110,
        fuelType: "Petrol",
        seating: 2,
        comfort: 82,
        safety: 70,
        eco: 50,
        bestUseCase: "Retro touring & relaxed highway cruising",
        image: "/vehicles/bikes/re-classic-350.jpg"
      },
      {
        name: "Himalayan 450",
        mileage: 30,
        tankCapacity: 17.0,
        topSpeed: 135,
        fuelType: "Petrol",
        seating: 2,
        comfort: 88,
        safety: 80,
        eco: 45,
        bestUseCase: "Adventure touring & off-road exploring",
        image: "/vehicles/bikes/re-himalayan-450.jpg"
      }
    ]
  },
  Scooter: {
    Honda: [
      {
        name: "Activa 6G",
        mileage: 50,
        tankCapacity: 5.3,
        topSpeed: 85,
        fuelType: "Petrol",
        seating: 2,
        comfort: 65,
        safety: 45,
        eco: 75,
        bestUseCase: "Unisex daily family utility & short runs"
      }
    ],
    TVS: [
      {
        name: "Ntorq 125",
        mileage: 42,
        tankCapacity: 5.8,
        topSpeed: 98,
        fuelType: "Petrol",
        seating: 2,
        comfort: 70,
        safety: 52,
        eco: 65,
        bestUseCase: "Sporty performance commuting & connectivity"
      },
      {
        name: "iQube S",
        mileage: 40, // 40 km per unit (approx 100 km range on 3.4 kWh battery)
        tankCapacity: 3.4, // kWh
        topSpeed: 78,
        fuelType: "Electric",
        seating: 2,
        comfort: 75,
        safety: 55,
        eco: 98,
        bestUseCase: "Eco-friendly, extremely low-cost city runs"
      }
    ],
    Ather: [
      {
        name: "450X Gen 4",
        mileage: 38, // km per unit (110 km range on 3.7 kWh battery)
        tankCapacity: 3.7, // kWh
        topSpeed: 90,
        fuelType: "Electric",
        seating: 2,
        comfort: 72,
        safety: 60,
        eco: 100,
        bestUseCase: "High-performance smart electric city transit"
      }
    ],
    Ola: [
      {
        name: "S1 Pro Gen 2",
        mileage: 48, // 195 km range on 4.0 kWh battery
        tankCapacity: 4.0, // kWh
        topSpeed: 120,
        fuelType: "Electric",
        seating: 2,
        comfort: 74,
        safety: 58,
        eco: 100,
        bestUseCase: "Long range smart electric city commuting"
      }
    ]
  },
  "Auto Rickshaw": {
    Bajaj: [
      {
        name: "RE Compact",
        mileage: 30, // km/kg CNG
        tankCapacity: 8.0, // kg
        topSpeed: 55,
        fuelType: "CNG",
        seating: 4,
        comfort: 45,
        safety: 35,
        eco: 78,
        bestUseCase: "Affordable short-distance shared city travel"
      }
    ],
    Mahindra: [
      {
        name: "Treo",
        mileage: 18, // km per kWh
        tankCapacity: 7.37, // kWh battery
        topSpeed: 45,
        fuelType: "Electric",
        seating: 4,
        comfort: 50,
        safety: 40,
        eco: 98,
        bestUseCase: "Zero emission green city auto-rickshaw rides"
      }
    ]
  },
  Car: {
    "Maruti Suzuki": [
      {
        name: "Swift",
        mileage: 22.3,
        tankCapacity: 37,
        topSpeed: 155,
        fuelType: "Petrol",
        seating: 5,
        comfort: 68,
        safety: 55,
        eco: 72,
        bestUseCase: "Affordable urban family travel & zippy city runs"
      },
      {
        name: "WagonR CNG",
        mileage: 34.0, // km/kg
        tankCapacity: 10.0, // kg
        topSpeed: 140,
        fuelType: "CNG",
        seating: 5,
        comfort: 60,
        safety: 45,
        eco: 85,
        bestUseCase: "Highest fuel economy for city cabs & daily commutes"
      }
    ],
    Hyundai: [
      {
        name: "i20",
        mileage: 19.6,
        tankCapacity: 37,
        topSpeed: 165,
        fuelType: "Petrol",
        seating: 5,
        comfort: 78,
        safety: 70,
        eco: 68,
        bestUseCase: "Premium hatchback comfort with top tier tech"
      },
      {
        name: "Creta",
        mileage: 16.8,
        tankCapacity: 50,
        topSpeed: 170,
        fuelType: "Diesel",
        seating: 5,
        comfort: 88,
        safety: 82,
        eco: 58,
        bestUseCase: "Luxurious long-distance family highway travel"
      }
    ],
    Honda: [
      {
        name: "City",
        mileage: 17.8,
        tankCapacity: 40,
        topSpeed: 180,
        fuelType: "Petrol",
        seating: 5,
        comfort: 88,
        safety: 85,
        eco: 62,
        bestUseCase: "Elegant executive highway cruising & sedan comfort"
      }
    ],
    Toyota: [
      {
        name: "Innova Hycross",
        mileage: 23.2, // Strong Hybrid Petrol
        tankCapacity: 52,
        topSpeed: 175,
        fuelType: "Petrol",
        seating: 7,
        comfort: 95,
        safety: 88,
        eco: 80,
        bestUseCase: "Multi-person premium touring & hybrid fuel efficiency"
      }
    ],
    Tata: [
      {
        name: "Nexon EV",
        mileage: 11, // km/kWh (Approx 465 km range on 40.5 kWh battery)
        tankCapacity: 40.5, // kWh
        topSpeed: 150,
        fuelType: "Electric",
        seating: 5,
        comfort: 84,
        safety: 95,
        eco: 100,
        bestUseCase: "High safety, eco-friendly inter-city commutes"
      },
      {
        name: "Tiago EV",
        mileage: 12, // 250 km range on 24 kWh battery
        tankCapacity: 24.0,
        topSpeed: 120,
        fuelType: "Electric",
        seating: 5,
        comfort: 72,
        safety: 82,
        eco: 100,
        bestUseCase: "Compact, affordable urban green driving"
      }
    ],
    Kia: [
      {
        name: "Seltos",
        mileage: 17.0,
        tankCapacity: 50,
        topSpeed: 172,
        fuelType: "Petrol",
        seating: 5,
        comfort: 85,
        safety: 78,
        eco: 60,
        bestUseCase: "Feature-packed stylish family commutes"
      }
    ]
  },
  Bus: {
    "APSRTC Bus": [
      {
        name: "Palle Velugu",
        mileage: 5.5, // km/L for tracking corp efficiency
        tankCapacity: 200,
        topSpeed: 60,
        fuelType: "Diesel",
        seating: 55,
        comfort: 40,
        safety: 65,
        eco: 70,
        bestUseCase: "Ultra-cheap short distance village connectivity"
      },
      {
        name: "Express",
        mileage: 5.0,
        tankCapacity: 300,
        topSpeed: 75,
        fuelType: "Diesel",
        seating: 48,
        comfort: 55,
        safety: 70,
        eco: 68,
        bestUseCase: "Standard fast travel between districts"
      },
      {
        name: "Metro Luxury",
        mileage: 4.0,
        tankCapacity: 300,
        topSpeed: 80,
        fuelType: "Diesel",
        seating: 41,
        comfort: 75,
        safety: 75,
        eco: 60,
        bestUseCase: "Air-conditioned comfort for medium intercity routes"
      },
      {
        name: "Super Luxury",
        mileage: 4.5,
        tankCapacity: 350,
        topSpeed: 85,
        fuelType: "Diesel",
        seating: 40,
        comfort: 70,
        safety: 80,
        eco: 62,
        bestUseCase: "Non-AC long-distance semi-sleeper comfort"
      },
      {
        name: "Ultra Deluxe",
        mileage: 3.5,
        tankCapacity: 400,
        topSpeed: 95,
        fuelType: "Diesel",
        seating: 36,
        comfort: 85,
        safety: 85,
        eco: 55,
        bestUseCase: "Premium push-back seats for long interstate journeys"
      },
      {
        name: "Indra AC",
        mileage: 3.2,
        tankCapacity: 400,
        topSpeed: 90,
        fuelType: "Diesel",
        seating: 40,
        comfort: 88,
        safety: 85,
        eco: 50,
        bestUseCase: "Affordable AC travel for medium distances"
      },
      {
        name: "Amaravati",
        mileage: 2.8,
        tankCapacity: 450,
        topSpeed: 100,
        fuelType: "Diesel",
        seating: 45,
        comfort: 92,
        safety: 90,
        eco: 45,
        bestUseCase: "Premium AC travel for long distance"
      },
      {
        name: "Garuda Plus",
        mileage: 2.5,
        tankCapacity: 500,
        topSpeed: 105,
        fuelType: "Diesel",
        seating: 41,
        comfort: 95,
        safety: 92,
        eco: 40,
        bestUseCase: "Luxury AC semi-sleeper for interstate journeys"
      },
      {
        name: "Vennela AC Sleeper",
        mileage: 2.2,
        tankCapacity: 500,
        topSpeed: 95,
        fuelType: "Diesel",
        seating: 30,
        comfort: 98,
        safety: 95,
        eco: 35,
        bestUseCase: "Ultimate luxury overnight sleeper travel"
      }
    ],
    "Private Bus": []
  },
  Train: {
    "Indian Railways": [
      {
        name: "General Train",
        mileage: 200, 
        tankCapacity: 0, 
        topSpeed: 90,
        fuelType: "Electric",
        seating: 80, 
        comfort: 60,
        safety: 85,
        eco: 95,
        bestUseCase: "Affordable, standard long-distance rail transit"
      }
    ]
  },
  Flight: {
    IndiGo: [
      {
        name: "Airbus A320neo",
        mileage: 0.3, // passenger equivalent miles per gallon
        tankCapacity: 26000, // Liters
        topSpeed: 840,
        fuelType: "JetFuel",
        seating: 186,
        comfort: 70,
        safety: 98,
        eco: 30, // High emissions
        bestUseCase: "Ultra-fast long distance travel across states"
      }
    ],
    "Air India": [
      {
        name: "Boeing 787 Dreamliner",
        mileage: 0.25,
        tankCapacity: 126000,
        topSpeed: 900,
        fuelType: "JetFuel",
        seating: 256,
        comfort: 90,
        safety: 99,
        eco: 25,
        bestUseCase: "Luxurious, high-speed long distance interstate routes"
      }
    ]
  },
  Walking: {
    Generics: [
      {
        name: "Walking",
        mileage: 1,
        tankCapacity: 0,
        topSpeed: 6,
        fuelType: "None",
        seating: 1,
        comfort: 10,
        safety: 30,
        eco: 100,
        bestUseCase: "Short distances, zero cost, completely green active transit"
      }
    ]
  },
  Cycle: {
    Generics: [
      {
        name: "Cycle",
        mileage: 1,
        tankCapacity: 0,
        topSpeed: 20,
        fuelType: "None",
        seating: 1,
        comfort: 30,
        safety: 40,
        eco: 100,
        bestUseCase: "Short-to-medium active travel, zero fuel cost & healthy"
      }
    ]
  }
};

// Helper function to calculate transit details
export function calculateTravelMetrics(distanceKm, vehicle, seatCount = 1, customSpeed = null) {
  // Use customSpeed if provided and valid (greater than 0), otherwise fall back to category average speed
  const speed = customSpeed && customSpeed > 0 ? customSpeed : (CATEGORY_AVERAGE_SPEEDS[vehicle.category] || 60);
  
  // 1. Calculate travel time
  let timeHours = distanceKm / speed;
  
  // Flights have airport buffer (security check, boarding, bag claim)
  if (vehicle.category === "Flight") {
    timeHours += 2.5; // 2.5 hours airport buffer
  }
  // Trains have buffer for station boarding
  if (vehicle.category === "Train") {
    timeHours += 0.75; 
  }
  
  // 2. Calculate fuel needed
  let fuelNeeded = 0;
  let fuelCost = 0;
  
  const isPersonal = ["Bike", "Scooter", "Auto Rickshaw", "Car", "SUV", "Walking", "Cycle"].includes(vehicle.category);
  
  if (isPersonal) {
    if (vehicle.category === "Walking" || vehicle.category === "Cycle") {
      fuelNeeded = 0;
      fuelCost = 0;
    } else {
      fuelNeeded = distanceKm / vehicle.mileage;
      const pricePerUnit = FUEL_PRICES[vehicle.fuelType] || 0;
      fuelCost = fuelNeeded * pricePerUnit;
    }
    
    // Toll fees completely removed
  } else {
    // Public transport (ticket based pricing model per person)
    let ratePerKm = 0;
    let isApsrtc = false;
    
    if (vehicle.category === "Bus") {
      if (vehicle.brand === "APSRTC Bus") {
        isApsrtc = true;
        // APSRTC fare logic handles dynamic distance slabs and cess
        fuelCost = calculateApsrtcFare(distanceKm, vehicle.name) * seatCount;
      } else {
        ratePerKm = vehicle.fuelType === "Electric" ? 1.8 : 2.2;
      }
    } else if (vehicle.category === "Train") {
      ratePerKm = 1.0; // General Train baseline
    } else if (vehicle.category === "Flight") {
      ratePerKm = vehicle.name.includes("Dreamliner") ? 6.5 : 5.2;
    }
    
    if (!isApsrtc) {
      fuelCost = ratePerKm * distanceKm * seatCount;
    }
    
    fuelNeeded = (distanceKm / 100) * 1.5; // simulated per passenger fuel equivalent
  }
  
  // Round variables
  const finalCost = Math.round(fuelCost);
  const finalFuel = parseFloat(fuelNeeded.toFixed(1));
  
  return {
    cost: finalCost,
    timeHours: parseFloat(timeHours.toFixed(2)),
    fuelNeeded: finalFuel,
    bestUseCase: vehicle.bestUseCase
  };
}
