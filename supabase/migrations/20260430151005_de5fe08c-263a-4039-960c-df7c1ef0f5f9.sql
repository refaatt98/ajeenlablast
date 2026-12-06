CREATE TABLE IF NOT EXISTS public.marquee_texts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  text text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.marquee_texts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public read marquee_texts" ON public.marquee_texts FOR SELECT USING (true);
CREATE POLICY "public write marquee_texts" ON public.marquee_texts FOR INSERT WITH CHECK (true);
CREATE POLICY "public update marquee_texts" ON public.marquee_texts FOR UPDATE USING (true);
CREATE POLICY "public delete marquee_texts" ON public.marquee_texts FOR DELETE USING (true);

CREATE TRIGGER update_marquee_texts_updated_at
BEFORE UPDATE ON public.marquee_texts
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.marquee_texts (text, sort_order) VALUES
  ('مخبوزات حرفية طازجة كل يوم', 0),
  ('مكونات طبيعية مختارة بعناية', 1),
  ('وصفات أصيلة بلمسة عصرية', 2),
  ('جودة فاخرة · تجربة لا تُنسى', 3);