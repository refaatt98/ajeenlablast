ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS use_category_options boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS allowed_option_ids uuid[] NOT NULL DEFAULT ARRAY[]::uuid[];

COMMENT ON COLUMN public.products.use_category_options IS 'If false, this product ignores its category options (خيارات القسم) and uses sizes/base price only.';
COMMENT ON COLUMN public.products.allowed_option_ids IS 'When use_category_options is true, restricts which category options are shown for this product. Empty array means: show all options of the category.';