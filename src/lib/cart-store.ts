import { useSyncExternalStore } from "react";
import { priceForOptionSize, type Addon, type Product, type CategoryOption } from "./data";

export type CartAddon = { id: string; name: string; price: number };
export type CartOption = { id: string; name: string };
export type CartItem = {
  product: Product;
  size: string;
  qty: number;
  unitPrice: number; // size price (option-aware) + sum of addon prices (per single unit)
  basePrice: number; // size price only (option-aware)
  addons: CartAddon[];
  option?: CartOption;
};

const STORAGE_KEY = "ajeen.cart.v1";

function loadFromStorage(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((i) => i && i.product && typeof i.size === "string");
  } catch {
    return [];
  }
}

function saveToStorage(next: CartItem[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* quota or privacy mode — ignore */
  }
}

let items: CartItem[] = loadFromStorage();
let isOpen = false;
const listeners = new Set<() => void>();

const emit = () => {
  saveToStorage(items);
  listeners.forEach((l) => l());
};

const addonsKey = (a: CartAddon[]) =>
  [...a].map((x) => x.id).sort().join("|");

export const cartStore = {
  subscribe(l: () => void) { listeners.add(l); return () => listeners.delete(l); },
  getSnapshot() { return { items, isOpen }; },
  add(product: Product, size: string, addons: Addon[] = [], option?: CategoryOption) {
    const cartAddons: CartAddon[] = addons.map((a) => ({
      id: a.id, name: a.name, price: Number(a.price) || 0,
    }));
    const cartOption: CartOption | undefined = option
      ? { id: option.id, name: option.name }
      : undefined;

    const basePrice = priceForOptionSize(product, cartOption?.id ?? null, size);
    const addonsTotal = cartAddons.reduce((s, a) => s + a.price, 0);
    const unitPrice = basePrice + addonsTotal;

    const aKey = addonsKey(cartAddons);
    const oId = cartOption?.id ?? "";
    const match = (i: CartItem) =>
      i.product.id === product.id && i.size === size && addonsKey(i.addons) === aKey && (i.option?.id ?? "") === oId;

    const existing = items.find(match);
    items = existing
      ? items.map((i) => match(i) ? { ...i, qty: i.qty + 1 } : i)
      : [...items, { product, size, qty: 1, unitPrice, basePrice, addons: cartAddons, option: cartOption }];
    emit();
  },
  setQty(itemKey: string, qty: number) {
    items = qty <= 0
      ? items.filter((i) => itemId(i) !== itemKey)
      : items.map((i) => (itemId(i) === itemKey ? { ...i, qty } : i));
    emit();
  },
  clear() { items = []; emit(); },
  open() { isOpen = true; emit(); },
  close() { isOpen = false; emit(); },
};

export function itemId(i: CartItem) {
  return `${i.product.id}__${i.size}__${addonsKey(i.addons)}__${i.option?.id ?? ""}`;
}

let cache = { items, isOpen };
export function useCart() {
  return useSyncExternalStore(
    cartStore.subscribe,
    () => {
      const cur = cartStore.getSnapshot();
      if (cur.items !== cache.items || cur.isOpen !== cache.isOpen) cache = cur;
      return cache;
    },
    () => ({ items: [], isOpen: false }),
  );
}
