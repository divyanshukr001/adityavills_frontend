import { deepEqualValues } from "./siteSync";

/**
 * Returns a partial object containing only the keys from `candidate`
 * whose values differ from `baseline`.
 */
export function buildChangedPatch<T extends object>(
  baseline: T,
  candidate: Partial<T>
): Partial<T> {
  const patch: Partial<T> = {};
  (Object.keys(candidate) as (keyof T)[]).forEach((key) => {
    const val = candidate[key];
    if (val === undefined) return;
    if (!deepEqualValues(baseline[key], val)) {
      patch[key] = val;
    }
  });
  return patch;
}
