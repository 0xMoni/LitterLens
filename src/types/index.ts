export interface Detection {
  id: string;
  latitude: number;
  longitude: number;
  confidence: number;
  wasteType: string;
  boundingBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export interface Report {
  id: string;
  location: {
    latitude: number;
    longitude: number;
  };
  address: string;
  wasteType: string;
  confidence: number;
  status: 'detected' | 'reported' | 'acknowledged' | 'resolved';
  timestamp: number;
  bbmpZone: string;
  ward: string;
  imageUri?: string;
  estimatedArea?: number; // sq meters
}

export interface ScanResult {
  centerLat: number;
  centerLng: number;
  zoom: number;
  detections: Detection[];
  timestamp: number;
  imageUri?: string;
}
