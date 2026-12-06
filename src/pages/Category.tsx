import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useProducts, isUuid, type Category, type Product } from "@/lib/data";
import { Breadcrumb } from "@/components/Breadcrumb";

const ease = [0.22, 1, 0.36, 1] as const;

export default function CategoryPage() {
  const { id = "" } = useParams();
  let slug = id;
  try {
    slug = decodeURIComponent(id);
  } catch {
    slug = id;
  }
  const [category, setCategory] = useState<Category | null>(null);
  const { products, loading } = useProducts(category?.id);

  useEffect(() => {
    if (!slug) return;
    const query = isUuid(slug)
      ? supabase.from("categories").select("*").eq("id", slug).maybeSingle()
      : supabase.from("categories").select("*").eq("name", slug).maybeSingle();
    query.then(({ data }) => {
      setCategory(data as Category | null);
    });
  }, [slug]);

  useEffect(() => {
    document.title = category
      ? `${category.name} | عجين لاب`
      : "تصفّح القسم | عجين لاب";
  }, [category]);

  return (
    <div className="pt-24 pb-12 min-h-screen">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <Breadcrumb
          items={[
            { label: "الرئيسية", to: "/" },
            { label: category?.name ?? "..." },
          ]}
        />

        {/* Banner card with category image on top */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease }}
          className="mt-4 rounded-3xl overflow-hidden border border-gold/20 bg-background shadow-[0_25px_60px_-25px_rgba(214,164,69,0.4)]"
        >
          <div className="bg-gradient-to-b from-cream to-cream/40 px-6 pt-8 pb-10 flex flex-col items-center text-center">
            {category?.image_url ? (
              <img
                src={category.image_url}
                alt={category.name}
                className="h-40 w-40 sm:h-48 sm:w-48 object-contain drop-shadow-[0_15px_30px_rgba(214,164,69,0.35)]"
              />
            ) : (
              <div className="h-40 w-40 flex items-center justify-center text-7xl">
                🍰
              </div>
            )}
          </div>
          <div className="px-6 py-5 text-right border-t border-gold/15">
            <h1 className="text-3xl sm:text-4xl text-gold">
              {category?.name ?? "..."}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              اختر الصنف لإضافته إلى الطلب
            </p>
          </div>
        </motion.div>

        {/* Products list */}
        <div className="mt-6 space-y-3">
          {loading ? (
            [0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="rounded-2xl bg-cream/60 animate-pulse h-24"
              />
            ))
          ) : products.length === 0 ? (
            <p className="text-center text-muted-foreground py-16">
              لا توجد منتجات في هذا القسم بعد
            </p>
          ) : (
            products.map((p, i) => (
              <ProductRow key={p.id} product={p} index={i} />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function ProductRow({ product, index }: { product: Product; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, delay: Math.min(index, 6) * 0.04, ease }}
    >
      <Link
        to={`/product/${encodeURIComponent(product.id)}`}
        className="group flex items-stretch gap-3 sm:gap-4 bg-background rounded-2xl border border-gold/15 overflow-hidden shadow-[0_10px_30px_-18px_rgba(214,164,69,0.4)] hover:border-gold/40 hover:shadow-[0_15px_40px_-18px_rgba(214,164,69,0.55)] transition-all p-3 sm:p-4"
      >
        {/* `+` button on the right (RTL leading edge) */}
        <div className="flex items-center">
          <span
            aria-hidden
            className="h-11 w-11 sm:h-12 sm:w-12 rounded-full bg-gold text-foreground flex items-center justify-center shadow-[0_8px_20px_-6px_rgba(214,164,69,0.6)] group-hover:scale-105 transition-transform"
          >
            <Plus className="h-5 w-5" strokeWidth={2.5} />
          </span>
        </div>

        {/* Text */}
        <div className="flex-1 min-w-0 text-right flex flex-col justify-center py-1">
          <div className="flex items-baseline justify-end gap-3">
            <h2 className="text-base sm:text-lg text-foreground truncate">
              {product.name}
            </h2>
          </div>
          {product.description && (
            <p className="mt-1 text-xs sm:text-sm text-muted-foreground line-clamp-2">
              {product.description}
            </p>
          )}
        </div>

        {/* Optional thumbnail at the leading edge of the row */}
        {product.image_url && (
          <div className="hidden sm:block shrink-0 h-20 w-20 rounded-xl overflow-hidden bg-cream self-center">
            <img
              src={product.image_url}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </div>
        )}
      </Link>
    </motion.div>
  );
}
