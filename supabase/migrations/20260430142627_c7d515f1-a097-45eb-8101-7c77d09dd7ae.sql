ALTER TABLE public.addons ADD COLUMN product_id uuid REFERENCES public.products(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS addons_product_id_idx ON public.addons(product_id);