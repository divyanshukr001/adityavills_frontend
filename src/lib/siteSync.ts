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

export function deepEqualValues(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b || a === null || b === null || typeof a !== "object") {
    return false;
  }
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    return a.every((item, idx) => deepEqualValues(item, b[idx]));
  }
  const aObj = a as Record<string, unknown>;
  const bObj = b as Record<string, unknown>;
  const keysA = Object.keys(aObj);
  const keysB = Object.keys(bObj);
  if (keysA.length !== keysB.length) return false;
  return keysA.every(
    (k) => Object.prototype.hasOwnProperty.call(bObj, k) && deepEqualValues(aObj[k], bObj[k])
  );
}

function reconcileEntityList<T extends { id: string }>(prevList: T[], nextList: T[]): T[] {
  const prevById = new Map(prevList.map((item) => [item.id, item]));
  let allSame = prevList.length === nextList.length;

  const reconciled = nextList.map((nextItem, index) => {
    const prevMatch = prevById.get(nextItem.id);
    if (prevMatch && deepEqualValues(prevMatch, nextItem)) {
      if (prevList[index] !== prevMatch) {
        allSame = false;
      }
      return prevMatch;
    }
    allSame = false;
    return nextItem;
  });

  return allSame ? prevList : reconciled;
}

/**
 * Reconciles an incoming SiteState snapshot against the previous state using
 * structural sharing so unchanged rooms, gallery items, offers, facilities, and
 * site content keep identical object references and only changed items re-render.
 */
export function reconcileSiteState(prev: SiteState, incoming: SiteState): SiteState {
  const rooms = reconcileEntityList(prev.rooms, incoming.rooms);
  const gallery = reconcileEntityList(prev.gallery, incoming.gallery);
  const offers = reconcileEntityList(prev.offers, incoming.offers);
  const facilities = reconcileEntityList(prev.facilities, incoming.facilities);
  const content = deepEqualValues(prev.content, incoming.content)
    ? prev.content
    : incoming.content;

  return {
    rooms,
    gallery,
    offers,
    facilities,
    content,
    version: incoming.version,
  };
}
