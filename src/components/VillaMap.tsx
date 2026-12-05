"use client";

import { useEffect, useRef, useState } from "react";
import { ExternalLink, MapPin } from "lucide-react";
import {
  buildDirectMapsOpenUrl,
  buildFallbackEmbedUrl,
  extractCoordsFromMapUrl,
  extractPlaceQueryFromMapUrl,
  isGoogleMapsEmbedUrl,
  type LatLngLiteral,
} from "@/lib/maps";

interface GoogleMapsGlobal {
  maps?: {
    Map: new (
      el: HTMLElement,
      opts: {
        center: LatLngLiteral;
        zoom: number;
        mapTypeControl?: boolean;
        streetViewControl?: boolean;
        fullscreenControl?: boolean;
        zoomControl?: boolean;
      }
    ) => unknown;
    Marker: new (opts: {
      position: LatLngLiteral;
      map: unknown;
      title?: string;
    }) => unknown;
    Geocoder: new () => {
      geocode: (
        req: { address: string },
        cb: (
          results: Array<{ geometry: { location: { lat: () => number; lng: () => number } } }> | null,
          status: string
        ) => void
      ) => void;
    };
  };
}

declare global {
  interface Window {
    google?: GoogleMapsGlobal;
    gm_authFailure?: () => void;
    __adityaMapsLoadPromise?: Promise<void>;
    __adityaMapsAuthFailed?: boolean;
  }
}

const AUTH_FAILURE_EVENT = "aditya-google-maps-auth-failure";

function loadGoogleMapsJs(apiKey: string): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Browser environment required"));
  }
  if (window.__adityaMapsAuthFailed) {
    return Promise.reject(new Error("Google Maps API authorization failed"));
  }
  if (window.google?.maps?.Map) {
    return Promise.resolve();
  }
  if (window.__adityaMapsLoadPromise) {
    return window.__adityaMapsLoadPromise;
  }

  window.gm_authFailure = () => {
    window.__adityaMapsAuthFailed = true;
    window.dispatchEvent(new Event(AUTH_FAILURE_EVENT));
  };

  window.__adityaMapsLoadPromise = new Promise<void>((resolve, reject) => {
    const scriptId = "aditya-google-maps-js";
    const existing = document.getElementById(scriptId) as HTMLScriptElement | null;

    const cleanup = (timer: ReturnType<typeof setTimeout>) => {
      clearTimeout(timer);
      window.removeEventListener(AUTH_FAILURE_EVENT, onAuthFail);
    };

    const onAuthFail = () => {
      window.__adityaMapsLoadPromise = undefined;
      reject(new Error("Google Maps authorization failed"));
    };

    window.addEventListener(AUTH_FAILURE_EVENT, onAuthFail, { once: true });

    const timeoutTimer = setTimeout(() => {
      window.__adityaMapsLoadPromise = undefined;
      window.removeEventListener(AUTH_FAILURE_EVENT, onAuthFail);
      reject(new Error("Google Maps script timed out"));
    }, 10000);

    const waitForReady = () => {
      if (window.__adityaMapsAuthFailed) {
        cleanup(timeoutTimer);
        reject(new Error("Google Maps authorization failed"));
        return;
      }
      if (window.google?.maps?.Map) {
        cleanup(timeoutTimer);
        resolve();
        return;
      }
      setTimeout(waitForReady, 50);
    };

    if (existing) {
      if (window.google?.maps?.Map) {
        cleanup(timeoutTimer);
        resolve();
      } else {
        existing.addEventListener("load", waitForReady, { once: true });
        existing.addEventListener(
          "error",
          () => {
            cleanup(timeoutTimer);
            window.__adityaMapsLoadPromise = undefined;
            reject(new Error("Failed to load Google Maps script"));
          },
          { once: true }
        );
      }
      return;
    }

    const script = document.createElement("script");
    script.id = scriptId;
    script.async = true;
    script.defer = true;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(
      apiKey
    )}&v=weekly`;

    script.onload = waitForReady;
    script.onerror = () => {
      cleanup(timeoutTimer);
      window.__adityaMapsLoadPromise = undefined;
      reject(new Error("Failed to load Google Maps script"));
    };

    document.head.appendChild(script);
  });

  return window.__adityaMapsLoadPromise;
}

interface VillaMapProps {
  brandName: string;
  address: string;
  mapUrl: string;
  className?: string;
}

export function VillaMap({
  brandName,
  address,
  mapUrl,
  className = "mt-6",
}: VillaMapProps) {
  const apiKey = (process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "").trim();
  const mapContainerRef = useRef<HTMLDivElement | null>(null);

  const hasExplicitEmbed = isGoogleMapsEmbedUrl(mapUrl);
  const directCoords = extractCoordsFromMapUrl(mapUrl);
  const directLat = directCoords?.lat ?? null;
  const directLng = directCoords?.lng ?? null;
  const placeQuery = extractPlaceQueryFromMapUrl(mapUrl);
  const lookupText = placeQuery || address.trim();
  const fallbackEmbedUrl = buildFallbackEmbedUrl(mapUrl, address, brandName);
  const openMapsHref = buildDirectMapsOpenUrl(mapUrl, address, brandName);

  const shouldUseJsApi = Boolean(
    apiKey && !hasExplicitEmbed && (directLat !== null || lookupText)
  );
  const [mapMode, setMapMode] = useState<"js" | "embed" | "card">(
    hasExplicitEmbed ? "embed" : shouldUseJsApi ? "js" : fallbackEmbedUrl ? "embed" : "card"
  );
  const [jsReady, setJsReady] = useState(false);

  useEffect(() => {
    if (hasExplicitEmbed) {
      setMapMode("embed");
      return;
    }
    if (!apiKey || (directLat === null && !lookupText)) {
      setMapMode(fallbackEmbedUrl ? "embed" : "card");
      return;
    }

    let cancelled = false;
    setMapMode("js");
    setJsReady(false);

    const handleRuntimeAuthFailure = () => {
      if (!cancelled) {
        setMapMode(fallbackEmbedUrl ? "embed" : "card");
      }
    };
    window.addEventListener(AUTH_FAILURE_EVENT, handleRuntimeAuthFailure);

    const mountMap = (center: LatLngLiteral) => {
      if (cancelled || !mapContainerRef.current || !window.google?.maps?.Map) return;
      const map = new window.google.maps.Map(mapContainerRef.current, {
        center,
        zoom: 15,
        mapTypeControl: true,
        streetViewControl: false,
        fullscreenControl: true,
        zoomControl: true,
      });
      new window.google.maps.Marker({
        position: center,
        map,
        title: brandName || "ADITYA VILLAS",
      });
      setJsReady(true);
    };

    loadGoogleMapsJs(apiKey)
      .then(() => {
        if (cancelled) return;
        if (directLat !== null && directLng !== null) {
          mountMap({ lat: directLat, lng: directLng });
          return;
        }
        if (lookupText && window.google?.maps?.Geocoder) {
          const geocoder = new window.google.maps.Geocoder();
          geocoder.geocode({ address: lookupText }, (results, status) => {
            if (cancelled) return;
            if (status === "OK" && results && results[0]?.geometry?.location) {
              const loc = results[0].geometry.location;
              mountMap({ lat: loc.lat(), lng: loc.lng() });
            } else {
              // Graceful fallback if Geocoding API is disabled or address wasn't found
              setMapMode(fallbackEmbedUrl ? "embed" : "card");
            }
          });
        } else {
          setMapMode(fallbackEmbedUrl ? "embed" : "card");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setMapMode(fallbackEmbedUrl ? "embed" : "card");
        }
      });

    return () => {
      cancelled = true;
      window.removeEventListener(AUTH_FAILURE_EVENT, handleRuntimeAuthFailure);
    };
  }, [apiKey, brandName, directLat, directLng, fallbackEmbedUrl, hasExplicitEmbed, lookupText]);

  if (!address.trim() && !mapUrl.trim()) {
    return null;
  }

  return (
    <section
      aria-label="Villa Location Map"
      className={`${className} rounded-3xl border border-sand bg-white p-4 sm:p-6 shadow-sm`}
    >
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold-deep">
            <MapPin className="h-4 w-4" />
            <span>Location Map</span>
          </div>
          {address.trim() && (
            <p className="mt-1 text-sm text-slate-olive">{address}</p>
          )}
        </div>

        {openMapsHref && (
          <a
            href={openMapsHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-full border border-forest/20 bg-ivory px-4 text-xs font-semibold text-forest transition hover:border-gold hover:bg-stone"
          >
            <span>Open in Google Maps</span>
            <ExternalLink className="h-3.5 w-3.5 text-gold-deep" />
          </a>
        )}
      </div>

      {mapMode === "js" && (
        <div className="relative h-[280px] sm:h-[360px] w-full overflow-hidden rounded-2xl border border-sand bg-stone">
          <div ref={mapContainerRef} className="h-full w-full" />
          {!jsReady && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-stone/80 text-xs font-medium text-slate-olive">
              Loading interactive map...
            </div>
          )}
        </div>
      )}

      {mapMode === "embed" && fallbackEmbedUrl && (
        <div className="h-[280px] sm:h-[360px] w-full overflow-hidden rounded-2xl border border-sand bg-stone">
          <iframe
            title={`${brandName || "ADITYA VILLAS"} Location Map`}
            src={fallbackEmbedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-full w-full border-0"
            allowFullScreen
          />
        </div>
      )}

      {mapMode === "card" && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-sand bg-ivory/60 px-6 py-10 text-center">
          <MapPin className="h-7 w-7 text-gold-deep" />
          <p className="mt-2 font-serif text-xl font-semibold text-forest">
            {brandName || "ADITYA VILLAS"}
          </p>
          {address.trim() && (
            <p className="mt-1 max-w-md text-sm text-slate-olive">{address}</p>
          )}
          {openMapsHref && (
            <a
              href={openMapsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-forest px-6 text-xs font-semibold text-ivory hover:bg-forest-soft"
            >
              <span>View on Google Maps</span>
              <ExternalLink className="h-3.5 w-3.5 text-gold-light" />
            </a>
          )}
        </div>
      )}
    </section>
  );
}
