import type { SiteState } from "./types";

export function getPublicBackendUrl(): string {
  const raw = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4000";
  return raw.replace(/\/+$/, "");
}

export function getInternalBackendUrl(): string {
  const raw =
    process.env.BACKEND_INTERNAL_URL ||
    process.env.NEXT_PUBLIC_BACKEND_URL ||
    "http://localhost:4000";
  return raw.replace(/\/+$/, "");
}

export function resolveMediaUrl(url: string | undefined | null): string {
  if (!url) return "";
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  if (trimmed.startsWith("data:image/")) {
    return trimmed;
  }
  if (trimmed.startsWith("/")) {
    return `${getPublicBackendUrl()}${trimmed}`;
  }
  return "";
}

export function createEmptySiteState(): SiteState {
  return {
    rooms: [],
    gallery: [],
    offers: [],
    facilities: [],
    content: {
      brandName: "ADITYA VILLAS",
      tagline: "",
      currencySymbol: "₹",
      defaultPriceUnit: "per night",
      heroEyebrow: "Private Villa Retreat",
      heroTitle: "ADITYA VILLAS",
      heroSubtitle: "",
      heroImageUrl: "",
      heroPrimaryCtaLabel: "Explore Rooms & Rates",
      heroSecondaryCtaLabel: "Contact Owner",
      roomsSectionTitle: "Suites & Accommodations",
      roomsSectionSubtitle: "",
      facilitiesSectionTitle: "Villa Facilities",
      facilitiesSectionSubtitle: "",
      gallerySectionTitle: "Gallery",
      gallerySectionSubtitle: "",
      aboutTitle: "About ADITYA VILLAS",
      aboutSubtitle: "",
      aboutDescription: "",
      aboutImageUrl: "",
      aboutHighlights: [],
      contactPhone: "",
      whatsappNumber: "",
      whatsappDefaultMessage:
        "Hello ADITYA VILLAS, I would like to inquire about room availability and rates.",
      contactEmail: "",
      address: "",
      mapUrl: "",
      inquiryHours: "",
      checkInNote: "",
      footerNote: "",
      updatedAt: "",
    },
    version: 0,
  };
}

export async function fetchInitialSiteState(): Promise<SiteState> {
  try {
    const res = await fetch(`${getInternalBackendUrl()}/api/state`, {
      cache: "no-store",
      signal: AbortSignal.timeout(8500),
    });
    if (!res.ok) {
      return createEmptySiteState();
    }
    return (await res.json()) as SiteState;
  } catch {
    return createEmptySiteState();
  }
}
