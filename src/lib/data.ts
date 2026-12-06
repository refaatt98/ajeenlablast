import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type Category = {
  id: string;
  name: string;
  image_url: string | null;
  sort_order: number;
};

export type MarqueeText = {
  id: string;
  text: string;
  sort_order: number;
};

export function useMarqueeTexts() {
  const [texts, setTexts] = useState<MarqueeText[]>([]);
  const [loading, setLoading] = useState(true);
  const refresh = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("marquee_texts" as any)
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });
    setTexts(((data ?? []) as any[]) as MarqueeText[]);
    setLoading(false);
  };
  useEffect(() => { refresh(); }, []);
  return { texts, loading, refresh };
}

export type Addon = {
  id: string;
  product_id: string | null;
  name: string;
  price: number;
  sort_order: number;
};

export type SizePrice = { size: string; price: number };

// Per-product, per-category-option pricing.
// Each row maps an option_id to its own size→price table.
// `base_price` is the flat price used when the option has no sizes.
export type OptionPriceRow = { option_id: string; size_prices: SizePrice[]; base_price?: number | null };

export type Product = {
  id: string;
  category_id: string | null;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  sizes: string[];
  size_prices: SizePrice[];
  option_prices: OptionPriceRow[];
  sort_order: number;
  is_hot_sale?: boolean;
  use_category_options: boolean;
  allowed_option_ids: string[];
};

export type CategoryOption = {
  id: string;
  category_id: string;
  name: string;
  image_url: string | null;
  sort_order: number;
};

export const ALL_SIZES = ["S", "M", "L", "XL", "XXL", "XXXL"] as const;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function slugify(name: string): string {
  // Keep the original name (spaces and Arabic preserved). Only strip slashes
  // which would break the URL path. encodeURIComponent handles the rest.
  return (name ?? "").toString().trim().replace(/\/+/g, "-");
}

export function isUuid(v: string): boolean {
  return UUID_RE.test(v);
}

export function priceForSize(product: Pick<Product, "price" | "size_prices">, size: string): number {
  const found = product.size_prices?.find((sp) => sp.size === size);
  return found ? Number(found.price) : Number(product.price) || 0;
}

function normalizeSizePrices(raw: any): SizePrice[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((x: any) => x && typeof x === "object" && "size" in x)
    .map((x: any) => ({ size: String(x.size), price: Number(x.price) || 0 }));
}

function normalizeOptionPrices(raw: any): OptionPriceRow[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((x: any) => x && typeof x === "object" && "option_id" in x)
    .map((x: any) => ({
      option_id: String(x.option_id),
      size_prices: normalizeSizePrices(x.size_prices),
      base_price:
        x.base_price === null || x.base_price === undefined || x.base_price === ""
          ? null
          : Number(x.base_price) || 0,
    }));
}

export function normalizeProduct(row: any): Product {
  return {
    ...row,
    size_prices: normalizeSizePrices(row?.size_prices),
    option_prices: normalizeOptionPrices(row?.option_prices),
    use_category_options: row?.use_category_options ?? true,
    allowed_option_ids: Array.isArray(row?.allowed_option_ids)
      ? row.allowed_option_ids.map((x: any) => String(x))
      : [],
  } as Product;
}

/** Returns the category options that should be shown for a given product. */
export function visibleOptionsForProduct(
  product: Pick<Product, "use_category_options" | "allowed_option_ids">,
  options: CategoryOption[]
): CategoryOption[] {
  if (!product.use_category_options) return [];
  if (!product.allowed_option_ids || product.allowed_option_ids.length === 0) return options;
  const allowed = new Set(product.allowed_option_ids);
  return options.filter((o) => allowed.has(o.id));
}

export function priceForOptionSize(product: Product, optionId: string | null, size: string): number {
  if (optionId) {
    const row = product.option_prices?.find((r) => r.option_id === optionId);
    const found = row?.size_prices.find((sp) => sp.size === size);
    if (found) return Number(found.price) || 0;
    // Flat per-option price (no sizes)
    if (row && row.base_price != null) return Number(row.base_price) || 0;
  }
  return priceForSize(product, size);
}

/** Cheapest positive price across base sizes and all option prices. */
export function minProductPrice(product: Product): number {
  let min = Infinity;
  for (const sp of product.size_prices ?? []) {
    const p = Number(sp.price);
    if (p > 0 && p < min) min = p;
  }
  for (const row of product.option_prices ?? []) {
    if (row.base_price != null) {
      const p = Number(row.base_price);
      if (p > 0 && p < min) min = p;
    }
    for (const sp of row.size_prices ?? []) {
      const p = Number(sp.price);
      if (p > 0 && p < min) min = p;
    }
  }
  return min === Infinity ? Number(product.price) || 0 : min;
}

/** Cheapest positive price for a specific option (flat base_price or its size prices). */
export function minOptionPrice(product: Product, optionId: string): number {
  const row = product.option_prices?.find((r) => r.option_id === optionId);
  if (!row) return minProductPrice(product);
  let min = Infinity;
  if (row.base_price != null) {
    const p = Number(row.base_price);
    if (p > 0 && p < min) min = p;
  }
  for (const sp of row.size_prices ?? []) {
    const p = Number(sp.price);
    if (p > 0 && p < min) min = p;
  }
  return min === Infinity ? Number(product.price) || 0 : min;
}

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });
    setCategories((data ?? []) as Category[]);
    setLoading(false);
  };

  useEffect(() => { refresh(); }, []);
  return { categories, loading, refresh };
}

export function useProducts(categoryId?: string) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    setLoading(true);
    let q = supabase.from("products").select("*").order("sort_order").order("created_at");
    if (categoryId) q = q.eq("category_id", categoryId);
    const { data } = await q;
    setProducts((data ?? []).map(normalizeProduct));
    setLoading(false);
  };

  useEffect(() => { refresh(); }, [categoryId]);
  return { products, loading, refresh };
}

export function useHotSaleProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const refresh = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("products")
      .select("*")
      .eq("is_hot_sale", true)
      .order("sort_order")
      .order("created_at");
    setProducts((data ?? []).map(normalizeProduct));
    setLoading(false);
  };
  useEffect(() => { refresh(); }, []);
  return { products, loading, refresh };
}

export function useAddons(productId?: string | null) {
  const [addons, setAddons] = useState<Addon[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    setLoading(true);
    let q = supabase
      .from("addons")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });
    if (productId) q = q.eq("product_id", productId);
    const { data } = await q;
    setAddons(((data ?? []) as any[]).map((a) => ({ ...a, price: Number(a.price) || 0 })) as Addon[]);
    setLoading(false);
  };

  useEffect(() => { refresh(); }, [productId]);
  return { addons, loading, refresh };
}

export async function uploadImage(file: File | Blob, prefix: string) {
  const name = (file as File).name ?? "image.jpg";
  const contentType = (file as any).type || "image/jpeg";

  // 1. Ask our edge function for a signed PUT URL to Cloudflare R2
  const { data: signed, error: signErr } = await supabase.functions.invoke("r2-sign-upload", {
    body: { fileName: name, contentType, prefix },
  });
  if (signErr) throw signErr;
  if (!signed?.uploadUrl || !signed?.publicUrl) throw new Error("Failed to get signed upload URL");

  // 2. Upload the file directly to R2
  const putRes = await fetch(signed.uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": contentType },
    body: file,
  });
  if (!putRes.ok) {
    const text = await putRes.text().catch(() => "");
    throw new Error(`R2 upload failed (${putRes.status}): ${text}`);
  }

  // 3. Return the public URL — caller stores it in Supabase
  return signed.publicUrl as string;
}

export function useCategoryOptions(categoryId?: string | null) {
  const [options, setOptions] = useState<CategoryOption[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    setLoading(true);
    if (!categoryId) { setOptions([]); setLoading(false); return; }
    const { data } = await supabase
      .from("category_options" as any)
      .select("*")
      .eq("category_id", categoryId)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });
    setOptions(((data ?? []) as any[]) as CategoryOption[]);
    setLoading(false);
  };

  useEffect(() => { refresh(); }, [categoryId]);
  return { options, loading, refresh };
}
