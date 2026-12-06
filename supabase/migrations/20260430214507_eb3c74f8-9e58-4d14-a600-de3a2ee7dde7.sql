-- Drop old per-product variants system
DROP TABLE IF EXISTS public.product_variants CASCADE;
ALTER TABLE public.products DROP COLUMN IF EXISTS has_variants;

-- New: category-level options (e.g. "خبز أبيض", "خبز أسمر" under "طعجات")
CREATE TABLE public.category_options (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
  name text NOT NULL,
  image_url text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_category_options_category_id ON public.category_options(category_id);

ALTER TABLE public.category_options ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public read category_options" ON public.category_options FOR SELECT USING (true);
CREATE POLICY "public write category_options" ON public.category_options FOR INSERT WITH CHECK (true);
CREATE POLICY "public update category_options" ON public.category_options FOR UPDATE USING (true);
CREATE POLICY "public delete category_options" ON public.category_options FOR DELETE USING (true);

CREATE TRIGGER update_category_options_updated_at
  BEFORE UPDATE ON public.category_options
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Per-product, per-option pricing.
-- Shape: [{ option_id: uuid, size_prices: [{ size: "S", price: 5 }, ...] }, ...]
ALTER TABLE public.products
  ADD COLUMN option_prices jsonb NOT NULL DEFAULT '[]'::jsonb;