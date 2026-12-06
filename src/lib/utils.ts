import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format a price in shekels. Returns "مجاني" if the price is 0 (or falsy).
 * Pass `prefix` (e.g. "+ ") for addon-style display — it's omitted when free.
 */
export function formatPrice(value: number | string | null | undefined, prefix = ""): string {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return "مجاني";
  return `${prefix}₪${n.toFixed(2)}`;
}
