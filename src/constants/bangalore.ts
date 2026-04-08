// Known garbage dump locations in Bangalore for demo seeding
export const DEMO_DUMP_LOCATIONS = [
  {
    id: 'demo-1',
    latitude: 12.9352,
    longitude: 77.6744,
    address: 'Near Bellandur Lake, Bellandur',
    ward: 'Bellandur',
    zone: 'Mahadevapura',
    wasteType: 'Mixed Waste',
    confidence: 0.87,
    estimatedArea: 2400,
  },
  {
    id: 'demo-2',
    latitude: 12.9081,
    longitude: 77.5970,
    address: 'Koramangala 4th Block, Near Water Tank',
    ward: 'Koramangala',
    zone: 'South',
    wasteType: 'Construction Debris',
    confidence: 0.92,
    estimatedArea: 800,
  },
  {
    id: 'demo-3',
    latitude: 12.9925,
    longitude: 77.5445,
    address: 'Rajajinagar Industrial Area',
    ward: 'Rajajinagar',
    zone: 'West',
    wasteType: 'Industrial Waste',
    confidence: 0.78,
    estimatedArea: 3200,
  },
  {
    id: 'demo-4',
    latitude: 12.9279,
    longitude: 77.6271,
    address: 'Madiwala Lake Surroundings',
    ward: 'BTM Layout',
    zone: 'South',
    wasteType: 'Plastic Waste',
    confidence: 0.84,
    estimatedArea: 1500,
  },
  {
    id: 'demo-5',
    latitude: 13.0358,
    longitude: 77.5970,
    address: 'Hebbal Flyover Junction',
    ward: 'Hebbal',
    zone: 'North',
    wasteType: 'Mixed Waste',
    confidence: 0.71,
    estimatedArea: 1100,
  },
  {
    id: 'demo-6',
    latitude: 12.9698,
    longitude: 77.7500,
    address: 'Whitefield Road, Near ITPL',
    ward: 'Whitefield',
    zone: 'Mahadevapura',
    wasteType: 'E-Waste',
    confidence: 0.66,
    estimatedArea: 600,
  },
  {
    id: 'demo-7',
    latitude: 12.9560,
    longitude: 77.7010,
    address: 'Varthur Lake Periphery',
    ward: 'Varthur',
    zone: 'Mahadevapura',
    wasteType: 'Sewage & Waste',
    confidence: 0.95,
    estimatedArea: 5000,
  },
  {
    id: 'demo-8',
    latitude: 12.9141,
    longitude: 77.6411,
    address: 'HSR Layout Sector 2',
    ward: 'HSR Layout',
    zone: 'Bommanahalli',
    wasteType: 'Organic Waste',
    confidence: 0.73,
    estimatedArea: 450,
  },
];

// Simplified ward lookup based on lat/lng ranges
export function getWardInfo(lat: number, lng: number): { ward: string; zone: string } {
  if (lat > 13.0 && lng < 77.6) return { ward: 'Hebbal', zone: 'North' };
  if (lat > 13.0 && lng >= 77.6) return { ward: 'Thanisandra', zone: 'North' };
  if (lat < 12.92 && lng < 77.6) return { ward: 'Jayanagar', zone: 'South' };
  if (lat < 12.92 && lng >= 77.6 && lng < 77.65) return { ward: 'BTM Layout', zone: 'South' };
  if (lat < 12.92 && lng >= 77.65) return { ward: 'HSR Layout', zone: 'Bommanahalli' };
  if (lat >= 12.92 && lat <= 13.0 && lng >= 77.7) return { ward: 'Whitefield', zone: 'Mahadevapura' };
  if (lat >= 12.92 && lat <= 13.0 && lng >= 77.65 && lng < 77.7) return { ward: 'Bellandur', zone: 'Mahadevapura' };
  if (lat >= 12.92 && lat <= 13.0 && lng < 77.55) return { ward: 'Rajajinagar', zone: 'West' };
  return { ward: 'Central Bangalore', zone: 'Central' };
}
