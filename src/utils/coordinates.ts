// Convert pixel coordinates on a static map tile to lat/lng
// Uses inverse Mercator projection

const TILE_SIZE_PX = 256;

function degreesToRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

function radiansToDegrees(rad: number): number {
  return (rad * 180) / Math.PI;
}

function latToWorld(lat: number): number {
  const siny = Math.sin(degreesToRadians(lat));
  const clamped = Math.min(Math.max(siny, -0.9999), 0.9999);
  return TILE_SIZE_PX * (0.5 + (0.5 * Math.log((1 + clamped) / (1 - clamped))) / (2 * Math.PI));
}

function lngToWorld(lng: number): number {
  return TILE_SIZE_PX * ((lng + 180) / 360);
}

function worldToLat(wy: number): number {
  const n = Math.PI - (2 * Math.PI * wy) / TILE_SIZE_PX;
  return radiansToDegrees(Math.atan(Math.sinh(n)));
}

function worldToLng(wx: number): number {
  return (wx / TILE_SIZE_PX) * 360 - 180;
}

export function pixelToLatLng(
  pixelX: number,
  pixelY: number,
  centerLat: number,
  centerLng: number,
  zoom: number,
  imageWidth: number,
  imageHeight: number
): { latitude: number; longitude: number } {
  const scale = Math.pow(2, zoom);

  // World coordinates of center
  const centerWx = lngToWorld(centerLng) * scale;
  const centerWy = latToWorld(centerLat) * scale;

  // Pixel offset from center
  const offsetX = pixelX - imageWidth / 2;
  const offsetY = pixelY - imageHeight / 2;

  // World coordinates of the pixel
  const wx = (centerWx + offsetX) / scale;
  const wy = (centerWy + offsetY) / scale;

  return {
    latitude: worldToLat(wy),
    longitude: worldToLng(wx),
  };
}

// Generate unique ID
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}
