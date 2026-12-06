CREATE TABLE public.addons (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  price NUMERIC NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.addons ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public read addons" ON public.addons FOR SELECT USING (true);
CREATE POLICY "public write addons" ON public.addons FOR INSERT WITH CHECK (true);
CREATE POLICY "public update addons" ON public.addons FOR UPDATE USING (true);
CREATE POLICY "public delete addons" ON public.addons FOR DELETE USING (true);

CREATE TRIGGER update_addons_updated_at
BEFORE UPDATE ON public.addons
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();