
-- Add has_variants column to products
ALTER TABLE public.products ADD COLUMN has_variants boolean NOT NULL DEFAULT false;

-- Create product_variants table
CREATE TABLE public.product_variants (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  name text NOT NULL,
  price_addition numeric NOT NULL DEFAULT 0,
  size_prices jsonb NOT NULL DEFAULT '[]'::jsonb,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;

-- Public read/write policies (matching existing tables)
CREATE POLICY "public read product_variants" ON public.product_variants FOR SELECT TO public USING (true);
CREATE POLICY "public write product_variants" ON public.product_variants FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "public update product_variants" ON public.product_variants FOR UPDATE TO public USING (true);
CREATE POLICY "public delete product_variants" ON public.product_variants FOR DELETE TO public USING (true);

-- Timestamp trigger
CREATE TRIGGER update_product_variants_updated_at
  BEFORE UPDATE ON public.product_variants
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
