import { GOOGLE_MAPS_API_KEY, DEFAULT_ZOOM, TILE_SIZE } from '../constants/config';

function getSatelliteTileUrl(
  lat: number,
  lng: number,
  zoom: number = DEFAULT_ZOOM
): string {
  return `https://maps.googleapis.com/maps/api/staticmap?center=${lat},${lng}&zoom=${zoom}&size=${TILE_SIZE}x${TILE_SIZE}&maptype=satellite&key=${GOOGLE_MAPS_API_KEY}`;
}

export async function fetchSatelliteTileBase64(
  lat: number,
  lng: number,
  zoom: number = DEFAULT_ZOOM
): Promise<string> {
  const url = getSatelliteTileUrl(lat, lng, zoom);

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch tile: ${response.status}`);
  }

  const blob = await response.blob();
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = (reader.result as string).split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

