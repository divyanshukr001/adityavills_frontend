import type { SiteState } from "./types";

export function isValidSiteState(incoming: unknown): incoming is SiteState {
  if (!incoming || typeof incoming !== "object") return false;
  const candidate = incoming as Partial<SiteState>;
  return (
    Array.isArray(candidate.rooms) &&
    Array.isArray(candidate.gallery) &&
    Array.isArray(candidate.offers) &&
    Array.isArray(candidate.facilities) &&
    typeof candidate.version === "number" &&
    Boolean(candidate.content && typeof candidate.content === "object")
  );
}

/**
 * Ensures client-side state never reverts to an empty SSR fallback (version 0),
 * never gets overwritten by stale/older versions, and avoids redundant state updates
 * when the backend version has not changed via an Owner Dashboard edit.
 */
export function shouldApplySiteState(prev: SiteState, incoming: SiteState): boolean {
  if (!isValidSiteState(incoming)) return false;
  if (incoming.version <= 0) return false;
  if (prev.version <= 0) return true;
  return incoming.version > prev.version;
}
