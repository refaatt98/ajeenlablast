-- Categories table
CREATE TABLE public.categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  image_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Products table
CREATE TABLE public.products (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  category_id UUID REFERENCES public.categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  price NUMERIC(10,2) NOT NULL DEFAULT 0,
  image_url TEXT,
  sizes TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_products_category ON public.products(category_id);

-- Updated_at trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON public.categories
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Enable RLS
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Public access (testing mode, no auth)
CREATE POLICY "public read categories" ON public.categories FOR SELECT USING (true);
CREATE POLICY "public write categories" ON public.categories FOR INSERT WITH CHECK (true);
CREATE POLICY "public update categories" ON public.categories FOR UPDATE USING (true);
CREATE POLICY "public delete categories" ON public.categories FOR DELETE USING (true);

CREATE POLICY "public read products" ON public.products FOR SELECT USING (true);
CREATE POLICY "public write products" ON public.products FOR INSERT WITH CHECK (true);
CREATE POLICY "public update products" ON public.products FOR UPDATE USING (true);
CREATE POLICY "public delete products" ON public.products FOR DELETE USING (true);

-- Storage bucket for product/category images
INSERT INTO storage.buckets (id, name, public) VALUES ('ajeen-images', 'ajeen-images', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "public read ajeen-images" ON storage.objects FOR SELECT USING (bucket_id = 'ajeen-images');
CREATE POLICY "public upload ajeen-images" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'ajeen-images');
CREATE POLICY "public update ajeen-images" ON storage.objects FOR UPDATE USING (bucket_id = 'ajeen-images');
CREATE POLICY "public delete ajeen-images" ON storage.objects FOR DELETE USING (bucket_id = 'ajeen-images');