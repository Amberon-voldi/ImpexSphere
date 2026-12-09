import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

/**
 * On-device lists, like the website's browser storage: the shortlist (for side-by-side
 * compare) and recently viewed listings. Stored as slugs; screens look the listings up.
 */
type Lists = { shortlist: string[]; recent: string[] };
const KEY = "impexsphere.saved.v1";
const MAX = { shortlist: 12, recent: 12 };

let state: Lists = { shortlist: [], recent: [] };
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

AsyncStorage.getItem(KEY)
  .then((raw) => {
    if (!raw) return;
    const v = JSON.parse(raw) as Partial<Lists>;
    state = { shortlist: Array.isArray(v.shortlist) ? v.shortlist : [], recent: Array.isArray(v.recent) ? v.recent : [] };
    emit();
  })
  .catch(() => {});

function set(next: Lists) {
  state = next;
  emit();
  AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useSaved() {
  return useSyncExternalStore(subscribe, () => state);
}

export function toggleShortlist(slug: string) {
  const has = state.shortlist.includes(slug);
  set({ ...state, shortlist: has ? state.shortlist.filter((s) => s !== slug) : [slug, ...state.shortlist].slice(0, MAX.shortlist) });
  return !has;
}

export function removeFromShortlist(slug: string) {
  set({ ...state, shortlist: state.shortlist.filter((s) => s !== slug) });
}

export function clearShortlist() {
  set({ ...state, shortlist: [] });
}

export function markViewed(slug: string) {
  if (state.recent[0] === slug) return;
  set({ ...state, recent: [slug, ...state.recent.filter((s) => s !== slug)].slice(0, MAX.recent) });
}
