import axios from 'axios';
import { ROBOFLOW_API_KEY, ROBOFLOW_MODEL, ROBOFLOW_VERSION, TILE_SIZE } from '../constants/config';
import { Detection } from '../types';
import { pixelToLatLng, generateId } from '../utils/coordinates';

interface RoboflowPrediction {
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
  class: string;
}

export async function detectWaste(
  base64Image: string,
  centerLat: number,
  centerLng: number,
  zoom: number
): Promise<Detection[]> {
  try {
    const response = await axios({
      method: 'POST',
      url: `https://detect.roboflow.com/${ROBOFLOW_MODEL}/${ROBOFLOW_VERSION}`,
      params: {
        api_key: ROBOFLOW_API_KEY,
      },
      data: base64Image,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      timeout: 15000,
    });

    const predictions: RoboflowPrediction[] = response.data?.predictions || [];

    return predictions
      .filter((p) => p.confidence > 0.3)
      .map((prediction) => {
        const { latitude, longitude } = pixelToLatLng(
          prediction.x,
          prediction.y,
          centerLat,
          centerLng,
          zoom,
          TILE_SIZE,
          TILE_SIZE
        );

        return {
          id: generateId(),
          latitude,
          longitude,
          confidence: prediction.confidence,
          wasteType: prediction.class || 'Waste',
          boundingBox: {
            x: prediction.x,
            y: prediction.y,
            width: prediction.width,
            height: prediction.height,
          },
        };
      });
  } catch {
    return [];
  }
}

// Fallback: simulate detections for demo purposes
export function simulateDetections(
  centerLat: number,
  centerLng: number,
  count: number = 2
): Detection[] {
  const wasteTypes = ['Mixed Waste', 'Plastic Waste', 'Construction Debris', 'Organic Waste'];
  const detections: Detection[] = [];

  for (let i = 0; i < count; i++) {
    const offsetLat = (Math.random() - 0.5) * 0.002;
    const offsetLng = (Math.random() - 0.5) * 0.002;

    detections.push({
      id: generateId(),
      latitude: centerLat + offsetLat,
      longitude: centerLng + offsetLng,
      confidence: 0.65 + Math.random() * 0.3,
      wasteType: wasteTypes[Math.floor(Math.random() * wasteTypes.length)],
      boundingBox: {
        x: 200 + Math.random() * 200,
        y: 200 + Math.random() * 200,
        width: 50 + Math.random() * 100,
        height: 50 + Math.random() * 100,
      },
    });
  }

  return detections;
}
