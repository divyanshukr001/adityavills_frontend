import { sanitizeExternalUrl } from "./contact";

export interface LatLngLiteral {
  lat: number;
  lng: number;
}

function isValidLatLng(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

/**
 * Extract coordinates from common Google Maps URL formats:
 * - https://www.google.com/maps/place/.../@24.6961,84.9913,17z
 * - https://maps.google.com/?q=24.6961,84.9913
 * - https://www.google.com/maps/search/?api=1&query=24.6961,84.9913
 * - ...!3d24.6961!4d84.9913...
 */
export function extractCoordsFromMapUrl(mapUrl: string | undefined | null): LatLngLiteral | null {
  const safe = sanitizeExternalUrl(mapUrl);
  if (!safe) return null;

  try {
    const url = new URL(safe);

    // Check !3d<lat>!4d<lng> pattern first (exact pin coordinates in place URLs)
    const pinMatch = safe.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
    if (pinMatch) {
      const lat = Number.parseFloat(pinMatch[1]);
      const lng = Number.parseFloat(pinMatch[2]);
      if (isValidLatLng(lat, lng)) return { lat, lng };
    }

    // Check @lat,lng in pathname
    const pathAtMatch = url.pathname.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
    if (pathAtMatch) {
      const lat = Number.parseFloat(pathAtMatch[1]);
      const lng = Number.parseFloat(pathAtMatch[2]);
      if (isValidLatLng(lat, lng)) return { lat, lng };
    }

    // Check query parameters (?q=lat,lng, ?ll=lat,lng, ?query=lat,lng)
    for (const key of ["q", "query", "ll", "center"]) {
      const param = url.searchParams.get(key);
      if (!param) continue;
      const coordMatch = param.trim().match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
      if (coordMatch) {
        const lat = Number.parseFloat(coordMatch[1]);
        const lng = Number.parseFloat(coordMatch[2]);
        if (isValidLatLng(lat, lng)) return { lat, lng };
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function normalizeMapLinkInput(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (trimmed.toLowerCase().includes("<iframe")) {
    const srcMatch = trimmed.match(/src=["']([^"']+)["']/i);
    if (srcMatch?.[1]) {
      return srcMatch[1].trim();
    }
  }
  return trimmed;
}

export function isGoogleMapsEmbedUrl(mapUrl: string | undefined | null): boolean {
  const safe = sanitizeExternalUrl(mapUrl);
  if (!safe) return false;
  try {
    const url = new URL(safe);
    const host = url.hostname.toLowerCase();
    return (
      (host === "www.google.com" || host === "maps.google.com" || host === "google.com") &&
      url.pathname.startsWith("/maps/embed")
    );
  } catch {
    return false;
  }
}

export function extractPlaceQueryFromMapUrl(mapUrl: string | undefined | null): string {
  const safe = sanitizeExternalUrl(mapUrl);
  if (!safe) return "";
  try {
    const url = new URL(safe);
    const host = url.hostname.toLowerCase();
    // Short links cannot be parsed into a plain-text search query
    if (host === "maps.app.goo.gl" || host === "goo.gl") {
      return "";
    }
    for (const key of ["q", "query"]) {
      const val = url.searchParams.get(key)?.trim();
      if (val) return val;
    }
    const placeMatch = url.pathname.match(/\/maps\/place\/([^/]+)/);
    if (placeMatch?.[1]) {
      return decodeURIComponent(placeMatch[1].replace(/\+/g, " ")).trim();
    }
  } catch {
    return "";
  }
  return "";
}

export function buildDirectMapsOpenUrl(
  mapUrl: string | undefined | null,
  address: string | undefined | null,
  brandName: string | undefined | null
): string | null {
  const safe = sanitizeExternalUrl(mapUrl);
  if (safe && !isGoogleMapsEmbedUrl(safe)) {
    return safe;
  }
  const coords = extractCoordsFromMapUrl(mapUrl);
  if (coords) {
    return `https://www.google.com/maps/search/?api=1&query=${coords.lat},${coords.lng}`;
  }
  const query = (address || "").trim() || (brandName || "").trim();
  if (!query) return safe;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function buildFallbackEmbedUrl(
  mapUrl: string | undefined | null,
  address: string | undefined | null,
  brandName: string | undefined | null
): string | null {
  if (isGoogleMapsEmbedUrl(mapUrl)) {
    return sanitizeExternalUrl(mapUrl);
  }
  const coords = extractCoordsFromMapUrl(mapUrl);
  if (coords) {
    return `https://maps.google.com/maps?q=${coords.lat},${coords.lng}&z=15&output=embed`;
  }
  const urlQuery = extractPlaceQueryFromMapUrl(mapUrl);
  const query = urlQuery || (address || "").trim() || (brandName || "").trim();
  if (!query) return null;
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=15&output=embed`;
}
