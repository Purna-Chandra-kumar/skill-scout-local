const KEY = "skilllink:pending-search";

export type PendingSearch = { q?: string; loc?: string };

export function savePendingSearch(search: PendingSearch) {
  const q = search.q?.trim();
  const loc = search.loc?.trim();
  try {
    if (q || loc) window.sessionStorage.setItem(KEY, JSON.stringify({ q, loc }));
    else window.sessionStorage.removeItem(KEY);
  } catch {
    // Without storage the search is simply not carried over.
  }
}

export function readPendingSearch(): PendingSearch | null {
  try {
    return JSON.parse(window.sessionStorage.getItem(KEY) ?? "null") as PendingSearch | null;
  } catch {
    return null;
  }
}
