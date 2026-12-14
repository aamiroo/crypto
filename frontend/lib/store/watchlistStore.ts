import { create } from "zustand";
import { loadPersisted, persist } from "@/lib/store/persist";

const KEY = "ct_favorites";
const DEFAULT_FAVORITES = ["BTCUSDT", "ETHUSDT", "SOLUSDT", "BNBUSDT", "XRPUSDT"];

interface WatchlistStore {
  favorites: string[];
  /** Symbols currently displayed in the Watchlist UI (used to scope WS ticker subscriptions). */
  displayedSymbols: string[];
  isFavorite: (symbol: string) => boolean;
  toggleFavorite: (symbol: string) => void;
  addFavorite: (symbol: string) => void;
  removeFavorite: (symbol: string) => void;
  setDisplayedSymbols: (symbols: string[]) => void;
  reset: () => void;
}

function sameSymbolList(a: string[], b: string[]): boolean {
  if (a === b) return true;
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

export const useWatchlistStore = create<WatchlistStore>((set, get) => ({
  favorites: loadPersisted<string[]>(KEY, DEFAULT_FAVORITES),
  displayedSymbols: [],

  isFavorite: (symbol) => get().favorites.includes(symbol),

  toggleFavorite: (symbol) =>
    set((s) => {
      const favorites = s.favorites.includes(symbol)
        ? s.favorites.filter((x) => x !== symbol)
        : [...s.favorites, symbol];
      persist(KEY, favorites);
      return { favorites };
    }),

  addFavorite: (symbol) =>
    set((s) => {
      if (s.favorites.includes(symbol)) return {};
      const favorites = [...s.favorites, symbol];
      persist(KEY, favorites);
      return { favorites };
    }),

  removeFavorite: (symbol) =>
    set((s) => {
      const favorites = s.favorites.filter((x) => x !== symbol);
      persist(KEY, favorites);
      return { favorites };
    }),

  setDisplayedSymbols: (symbols) =>
    set((s) => (sameSymbolList(s.displayedSymbols, symbols) ? {} : { displayedSymbols: symbols })),

  reset: () => {
    persist(KEY, DEFAULT_FAVORITES);
    set({ favorites: DEFAULT_FAVORITES });
  },
}));
