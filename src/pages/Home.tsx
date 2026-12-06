import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/utils";
import { Flame, ArrowLeft, Sparkles } from "lucide-react";
import { useCategories, useHotSaleProducts, priceForSize, useMarqueeTexts, slugify, type Product } from "@/lib/data";
import { supabase } from "@/integrations/supabase/client";

import logo from "@/assets/ajeen-logo.png";
import banner from "@/assets/ajeen-banner.png";

const FALLBACK_TEXTS = [
  "مخبوزات حرفية طازجة كل يوم",
  "مكونات طبيعية مختارة بعناية",
  "وصفات أصيلة بلمسة عصرية",
  "جودة فاخرة · تجربة لا تُنسى",
];

export default function Home() {
  const { categories, loading } = useCategories();
  const { products: hotSale, loading: hotLoading } = useHotSaleProducts();
  const { texts: marqueeRows } = useMarqueeTexts();
  const marquee = marqueeRows.length > 0 ? marqueeRows.map((r) => r.text) : FALLBACK_TEXTS;
  const ease = [0.22, 1, 0.36, 1] as const;

  useEffect(() => {
    document.title = "عجين لاب — مخبوزات حرفية فاخرة | Ajeen Lab";
  }, []);

  return (
    <>
      {/* Hero */}
      <section className="relative min-h-[90vh] pt-24 flex flex-col items-center justify-center text-center overflow-hidden bg-gradient-to-b from-background via-cream/40 to-background">
        <div className="pointer-events-none absolute top-1/4 left-10 w-72 h-72 rounded-full bg-gold/20 blur-3xl animate-float" />
        <div className="pointer-events-none absolute bottom-1/4 right-10 w-80 h-80 rounded-full bg-gold-soft/30 blur-3xl animate-float" style={{ animationDelay: "2s" }} />

        <motion.img
          src={logo}
          alt="عجين لاب"
          initial={{ opacity: 0, scale: 0.85, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1.1, ease }}
          className="relative z-10 w-64 sm:w-80 lg:w-[420px] h-auto drop-shadow-[0_30px_60px_rgba(214,164,69,0.35)]"
        />

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3, ease }}
          className="relative z-10 mt-8 text-6xl sm:text-7xl lg:text-8xl text-foreground"
        >
          <span className="text-gold">عجين</span> لاب
        </motion.h1>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.8 }}
          className="relative z-10 mt-6 flex items-center gap-3"
        >
          <span className="h-px w-12 bg-gold" />
          <span className="text-gold text-sm tracking-widest">منذ ٢٠٢١</span>
          <span className="h-px w-12 bg-gold" />
        </motion.div>
      </section>

      {/* Full-bleed banner */}
      <section className="w-screen relative left-1/2 right-1/2 -mx-[50vw] overflow-hidden bg-cream">
        <img
          src={banner}
          alt="عجين لاب — صُنع بكل حب"
          loading="eager"
          className="block w-full h-auto md:h-[360px] lg:h-[440px] xl:h-[520px] md:object-cover object-center"
        />
      </section>

      {/* Categories */}
      <section className="py-20 px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease }}
          className="text-center mb-14"
        >
          <h2 className="text-4xl sm:text-5xl">الأقسام</h2>
          <p className="mt-3 text-muted-foreground">اختر القسم لتصفح  قائمة الطعام</p>
        </motion.div>

        {loading ? (
          <div className="mx-auto max-w-3xl grid grid-cols-3 gap-4 sm:gap-8 justify-items-center">
            {[0, 1, 2].map((i) => (
              <div key={i} className="aspect-square w-full max-w-[120px] sm:max-w-[160px] md:max-w-[200px] rounded-full bg-cream animate-pulse" />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground mb-6">لا توجد أقسام بعد</p>
            <Link to="/admin" className="inline-flex items-center gap-2 px-6 h-11 rounded-full bg-gold text-foreground">
              أضف أقسامك من لوحة الإدارة
            </Link>
          </div>
        ) : (
          <div className="mx-auto max-w-3xl flex flex-col items-center gap-8">
            {/* First category centered alone */}
            {categories.length > 0 && (
              <motion.div
                key={categories[0].id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.7, ease }}
                className="w-[160px] sm:w-[200px] md:w-[240px]"
              >
                <Link to={`/category/${categories[0].id}`} className="group block text-center">
                  <motion.div
                    whileHover={{ y: -8 }}
                    transition={{ type: "spring", stiffness: 280, damping: 22 }}
                    className="relative aspect-square rounded-full bg-cream overflow-hidden border-4 border-gold/20 group-hover:border-gold transition-all group-hover:shadow-[0_25px_60px_-15px_rgba(214,164,69,0.55)]"
                  >
                    {categories[0].image_url ? (
                      <img
                        src={categories[0].image_url}
                        alt={categories[0].name}
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-5xl">🍞</div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  </motion.div>
                  <h3 className="mt-4 sm:mt-6 text-lg sm:text-2xl group-hover:text-gold transition-colors">{categories[0].name}</h3>
                </Link>
              </motion.div>
            )}

            {/* Remaining categories */}
            {categories.length > 1 && (
              <div className="flex flex-wrap justify-center gap-4 sm:gap-8">
                {categories.slice(1).map((cat, i) => (
                  <motion.div
                    key={cat.id}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{ duration: 0.7, delay: (i + 1) * 0.1, ease }}
                    className="w-[calc(33.333%-0.75rem)] sm:w-[calc(33.333%-1.5rem)] max-w-[120px] sm:max-w-[160px] md:max-w-[200px]"
                  >
                    <Link to={`/category/${cat.id}`} className="group block text-center">
                      <motion.div
                        whileHover={{ y: -8 }}
                        transition={{ type: "spring", stiffness: 280, damping: 22 }}
                        className="relative aspect-square rounded-full bg-cream overflow-hidden border-4 border-gold/20 group-hover:border-gold transition-all group-hover:shadow-[0_25px_60px_-15px_rgba(214,164,69,0.55)]"
                      >
                        {cat.image_url ? (
                          <img
                            src={cat.image_url}
                            alt={cat.name}
                            loading="lazy"
                            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center text-5xl">🍞</div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      </motion.div>
                      <h3 className="mt-4 sm:mt-6 text-lg sm:text-2xl group-hover:text-gold transition-colors">{cat.name}</h3>
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Hot Sale */}
      {(!hotLoading && hotSale.length > 0) && <HotSaleRotator products={hotSale} />}

      {/* About marquee */}
      <section className="relative py-12 overflow-hidden border-y border-gold/20 bg-gradient-to-r from-cream/40 via-background to-cream/40">
        <div className="flex w-max animate-marquee">
          {[...marquee, ...marquee, ...marquee, ...marquee].map((t, i) => (
            <div key={i} className="flex items-center gap-6 px-8 shrink-0">
              <Sparkles className="h-5 w-5 text-gold shrink-0" />
              <span className="text-2xl sm:text-3xl text-foreground/80 whitespace-nowrap">{t}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-gold/60" />
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function HotSaleRotator({ products }: { products: Product[] }) {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const ease = [0.22, 1, 0.36, 1] as const;

  const next = () => setIdx((i) => (i + 1) % products.length);
  const prev = () => setIdx((i) => (i - 1 + products.length) % products.length);

  useEffect(() => {
    if (products.length <= 1 || paused) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % products.length), 3500);
    return () => clearInterval(t);
  }, [products.length, paused]);

  if (products.length === 0) return null;
  const current = products[idx % products.length];

  // Determine display price: cheapest available across options + base sizes
  let price: number;
  let priceLabel = "";
  const allPrices: number[] = [];
  for (const sp of current.size_prices ?? []) allPrices.push(Number(sp.price) || 0);
  for (const row of current.option_prices ?? []) {
    for (const sp of row.size_prices ?? []) allPrices.push(Number(sp.price) || 0);
    if (row.base_price != null) allPrices.push(Number(row.base_price) || 0);
  }
  const positives = allPrices.filter((n) => n > 0);
  if (positives.length > 0) {
    price = Math.min(...positives);
    priceLabel = (current.option_prices?.length ?? 0) > 0 ? "يبدأ من" : (current.size_prices[0]?.size ?? "");
  } else {
    const firstSize = current.size_prices[0]?.size ?? "";
    price = firstSize ? priceForSize(current, firstSize) : Number(current.price);
    if (firstSize) priceLabel = firstSize;
  }

  const upcoming = Array.from({ length: Math.min(5, products.length) }, (_, k) => products[(idx + k) % products.length]);

  return (
    <section className="relative py-20 px-5 sm:px-8 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-secondary to-primary/5 pointer-events-none" />
      <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-primary/20 blur-3xl" />
      <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-gold-soft/30 blur-3xl" />

      <div className="relative mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 h-9 rounded-full bg-primary/15 border border-primary/30 text-primary text-xs tracking-wider mb-4">
            <Flame className="h-4 w-4" />
            <span>عرض محدود</span>
          </div>
          <h2 className="text-4xl sm:text-5xl text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.85)] [text-shadow:0_0_12px_rgba(255,255,255,0.9),0_0_24px_rgba(255,255,255,0.6)]">الأكثر مبيعاً</h2>
          <p className="mt-3 text-muted-foreground">منتجاتنا الأبرز · جودة مختارة</p>
        </motion.div>

        <div className="grid lg:grid-cols-[180px_1fr] gap-6 items-stretch">
          <div
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            className="relative rounded-3xl bg-secondary border border-primary/20 p-4 overflow-hidden order-2 lg:order-1"
          >
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent" />
            <p className="text-[11px] tracking-[0.2em] text-muted-foreground text-center mb-3">القادم</p>
            <div className="flex lg:flex-col gap-3 overflow-x-auto lg:overflow-visible scrollbar-hide">
              {upcoming.map((p, k) => (
                <button
                  key={`${p.id}-${k}`}
                  onClick={() => setIdx((idx + k) % products.length)}
                  className={`relative shrink-0 w-20 h-20 lg:w-full lg:h-24 rounded-2xl overflow-hidden border-2 transition-all ${
                    k === 0 ? "border-primary shadow-[0_0_0_3px_rgba(214,164,69,0.25)]" : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={p.id}
                      src={p.image_url ?? ""}
                      alt={p.name}
                      initial={{ opacity: 0, scale: 1.1 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.5 }}
                      className="absolute inset-0 h-full w-full object-cover pointer-events-none"
                      draggable={false}
                    />
                  </AnimatePresence>
                </button>
              ))}
            </div>
          </div>

          <div
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            className="relative rounded-3xl overflow-hidden bg-background border border-primary/20 shadow-[0_30px_70px_-20px_rgba(214,164,69,0.5)] order-1 lg:order-2 min-h-[420px]"
          >
            <div className="absolute top-4 right-4 z-20 inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-primary text-primary-foreground text-[11px] tracking-wider shadow-lg animate-pulse-glow">
              <Flame className="h-3 w-3" /> HOT
            </div>

            <div className="grid sm:grid-cols-2 h-full">
              <div className="relative aspect-square sm:aspect-auto bg-cream overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.id}
                    initial={{ opacity: 0, scale: 1.08 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.7, ease }}
                    className="absolute inset-0"
                  >
                    {current.image_url ? (
                      <img src={current.image_url} alt={current.name} className="absolute inset-0 h-full w-full object-cover" />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-7xl">🍰</div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-foreground/40 via-transparent to-transparent" />
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="relative p-8 flex flex-col justify-center">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.5, ease }}
                  >
                    <p className="text-xs tracking-[0.25em] text-primary mb-3">منتج مميّز</p>
                    <h3 className="text-3xl sm:text-4xl mb-3 text-foreground">{current.name}</h3>
                    {current.description && (
                      <p className="text-sm text-muted-foreground line-clamp-3 mb-5">{current.description}</p>
                    )}
                    <div className="flex items-end gap-2 mb-6">
                      <span className="text-5xl text-primary">{formatPrice(price)}</span>
                      {priceLabel && <span className="text-sm text-muted-foreground mb-2">/ {priceLabel}</span>}
                    </div>
                    <Link
                      to={`/product/${current.id}`}
                      className="group/btn relative inline-flex items-center justify-center w-full sm:w-auto px-8 h-13 py-3.5 rounded-full bg-foreground text-background overflow-hidden"
                    >
                      <span className="absolute inset-0 bg-gradient-to-r from-primary to-gold-soft translate-x-full group-hover/btn:translate-x-0 transition-transform duration-500" />
                      <span className="relative inline-flex items-center gap-2 group-hover/btn:text-foreground transition-colors">
                        اطلب الآن
                        <ArrowLeft className="h-4 w-4 group-hover/btn:-translate-x-1 transition-transform" />
                      </span>
                    </Link>
                  </motion.div>
                </AnimatePresence>

                <div className="mt-8 flex gap-1.5">
                  {products.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setIdx(i)}
                      className={`h-1.5 rounded-full transition-all ${
                        i === idx % products.length ? "w-8 bg-primary" : "w-1.5 bg-primary/30"
                      }`}
                      aria-label={`عرض ${i + 1}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
