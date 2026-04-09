export const THRESHOLDS = {
    temp: { high: 70 }, // > 70 is High Temp (Red)
    press: { high: 100 }, // > 100 is High Pressure (Yellow)
    hum: { low: 50 } // < 50 is Low Humidity (Blue)
};

// Simulated locations
export const LOCATIONS = [
    { id: 'loc-1', name: 'Plant Alpha (New York)', lat: 40.7128, lng: -74.0060 },
    { id: 'loc-2', name: 'Reactor Beta (London)', lat: 51.5074, lng: -0.1278 },
    { id: 'loc-3', name: 'Site Gamma (Tokyo)', lat: 35.6762, lng: 139.6503 },
    { id: 'loc-4', name: 'Facility Delta (Sydney)', lat: -33.8688, lng: 151.2093 },
    { id: 'loc-5', name: 'Station Epsilon (Berlin)', lat: 52.5200, lng: 13.4050 }
];
