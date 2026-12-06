import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Plus, Check, ArrowLeft } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { cartStore } from "@/lib/cart-store";
import { normalizeProduct, priceForOptionSize, useAddons, useCategoryOptions, visibleOptionsForProduct, isUuid, minProductPrice, minOptionPrice, type Product, type SizePrice, type Category, type CategoryOption } from "@/lib/data";
import { Breadcrumb } from "@/components/Breadcrumb";
import { formatPrice } from "@/lib/utils";

type Step = 1 | 2 | 3;
const ease = [0.22, 1, 0.36, 1] as const;

export default function ProductPage() {
  const { id = "" } = useParams();
  let slug = id;
  try { slug = decodeURIComponent(id); } catch { slug = id; }
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [product, setProduct] = useState<Product | null>(null);
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const [optionId, setOptionId] = useState<string>(searchParams.get("option") ?? "");
  const [size, setSize] = useState<string>("");
  const [selectedAddons, setSelectedAddons] = useState<Set<string>>(new Set());
  const [step, setStep] = useState<Step>(1);
  const [added, setAdded] = useState(false);

  const { addons } = useAddons(product?.id ?? null);
  const { options: allOptions } = useCategoryOptions(product?.category_id ?? null);
  const options = useMemo(
    () => (product ? visibleOptionsForProduct(product, allOptions) : []),
    [product, allOptions]
  );
  const hasOptions = options.length > 0;

  // Load product
  useEffect(() => {
    if (!slug) return;
    const query = isUuid(slug)
      ? supabase.from("products").select("*").eq("id", slug).maybeSingle()
      : supabase.from("products").select("*").eq("name", slug).maybeSingle();
    query.then(({ data, error }) => {
      if (error || !data) { setLoading(false); return; }
      setProduct(normalizeProduct(data));
      setLoading(false);
    });
  }, [slug]);

  // Load category for breadcrumb
  useEffect(() => {
    if (!product?.category_id) return;
    supabase.from("categories").select("*").eq("id", product.category_id).maybeSingle()
      .then(({ data }) => setCategory(data as Category | null));
  }, [product?.category_id]);

  // The currently selected category option (if any)
  const option: CategoryOption | null = useMemo(() => {
    if (!optionId || !hasOptions) return null;
    return options.find((o) => o.id === optionId) ?? null;
  }, [optionId, options, hasOptions]);

  // Sync chosen option to URL (for shareability/back-button)
  useEffect(() => {
    const next = new URLSearchParams(searchParams);
    if (optionId) next.set("option", optionId); else next.delete("option");
    setSearchParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [optionId]);

  useEffect(() => {
    document.title = product
      ? option
        ? `${product.name} - ${option.name} | عجين لاب`
        : `${product.name} | عجين لاب`
      : "تفاصيل المنتج | عجين لاب";
  }, [product, option]);

  // Active size→price table for the chosen option (or product base prices)
  const activeSizePrices: SizePrice[] = useMemo(() => {
    if (!product) return [];
    if (option) {
      const row = product.option_prices.find((r) => r.option_id === option.id);
      // If a row exists for this option, ONLY use its sizes (don't fall back
      // to base sizes) — that way an option with a flat base_price has no sizes.
      if (row) return row.size_prices;
    }
    return product.size_prices ?? [];
  }, [product, option]);

  // hasSizes is computed from the *active* size→price table so that picking
  // an option configured with only a flat price hides the size step.
  const hasSizes = activeSizePrices.length > 0;

  const basePrice = useMemo(() => {
    if (!product) return 0;
    if (hasSizes) {
      if (!size) return 0;
      return priceForOptionSize(product, option?.id ?? null, size);
    }
    // No sizes: use option-level flat price if available, else product base
    if (option) {
      const row = product.option_prices.find((r) => r.option_id === option.id);
      if (row?.base_price != null) return Number(row.base_price) || 0;
      const first = row?.size_prices[0];
      if (first) return Number(first.price) || 0;
    }
    return Number(product.price) || 0;
  }, [product, option, size, hasSizes]);

  const addonsTotal = addons.reduce((s, a) => selectedAddons.has(a.id) ? s + Number(a.price) : s, 0);
  const currentPrice = basePrice + addonsTotal;

  const minPrice = useMemo(() => {
    if (!product) return 0;
    if (optionId && !size && hasSizes) return minOptionPrice(product, optionId);
    return minProductPrice(product);
  }, [product, optionId, size, hasSizes]);
  const displayPrice = currentPrice > 0 ? currentPrice : minPrice;

  const toggleAddon = (addonId: string) => {
    setSelectedAddons((prev) => {
      const next = new Set(prev);
      if (next.has(addonId)) next.delete(addonId); else next.add(addonId);
      return next;
    });
  };

  // Build dynamic step list based on product config
  const stepKinds: Array<"option" | "size" | "confirm"> = useMemo(() => {
    const arr: Array<"option" | "size" | "confirm"> = [];
    if (hasOptions) arr.push("option");
    if (hasSizes) arr.push("size");
    arr.push("confirm");
    return arr;
  }, [hasOptions, hasSizes]);
  const totalSteps = stepKinds.length;
  const sizeStepIdx = stepKinds.indexOf("size") + 1; // 1-based; 0 if no size step
  const confirmStepIdx = stepKinds.length; // confirm is always last
  const sizeStep = (sizeStepIdx > 0 ? sizeStepIdx : 0) as Step;
  const confirmStep = confirmStepIdx as Step;

  // Reset size if option changes (per-option price table differs)
  useEffect(() => { setSize(""); }, [optionId]);

  // Clamp current step to valid range when config changes
  useEffect(() => {
    if (step > totalSteps) setStep(totalSteps as Step);
  }, [totalSteps, step]);

  const canGoNext = () => {
    const kind = stepKinds[step - 1];
    if (kind === "option") return !!optionId;
    if (kind === "size") return !!size;
    return true;
  };

  const goNext = () => {
    if (!canGoNext()) return;
    if (step < confirmStep) setStep(((step as number) + 1) as Step);
  };

  const goBack = () => {
    if (step > 1) setStep(((step as number) - 1) as Step);
    else history.back();
  };

  const handleAdd = () => {
    if (!product) return;
    if (hasSizes && !size) return;
    const chosen = addons.filter((a) => selectedAddons.has(a.id));
    cartStore.add(product, size || "—", chosen, option ?? undefined);
    setAdded(true);
    setTimeout(() => {
      cartStore.open();
      setAdded(false);
      setSelectedAddons(new Set());
      setSize("");
      setStep(1 as Step);
    }, 700);
  };

  if (loading) {
    return <div className="min-h-screen pt-32 text-center text-muted-foreground" dir="rtl">جاري التحميل...</div>;
  }
  if (!product) {
    return (
      <div className="min-h-screen pt-32 text-center" dir="rtl">
        <h1 className="text-3xl mb-4">المنتج غير موجود</h1>
        <button onClick={() => navigate("/")} className="text-gold">العودة للرئيسية</button>
      </div>
    );
  }

  const categoryHref = category
    ? `/category/${encodeURIComponent(category.id)}`
    : "/";

  const crumbs = [
    { label: "الرئيسية", to: "/" },
    ...(category ? [{ label: category.name, to: categoryHref }] : []),
    { label: product.name },
    ...(option ? [{ label: option.name }] : []),
  ];
  const currentStepKind = stepKinds[step - 1];

  return (
    <div className="pt-20 sm:pt-24 pb-8 min-h-screen">
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <Breadcrumb items={crumbs} />

        <StepIndicator current={step} stepKinds={stepKinds} />

        <div className="grid lg:grid-cols-2 gap-3 lg:gap-16 items-start mt-3 lg:mt-8">
          {/* Image */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease }}
            className="relative aspect-[16/10] sm:aspect-square max-h-[28vh] lg:max-h-none mx-auto w-full max-w-xs lg:max-w-none rounded-2xl lg:rounded-[2rem] bg-white border border-gold/20 p-2 sm:p-6 shadow-[0_30px_70px_-25px_rgba(214,164,69,0.45)] overflow-hidden"
          >
            {product.image_url ? (
              <motion.img
                src={product.image_url}
                alt={product.name}
                animate={added ? { scale: [1, 1.15, 0.6], y: [0, -20, 200], opacity: [1, 1, 0] } : { scale: 1 }}
                transition={added ? { duration: 0.6, ease: "easeInOut" } : { duration: 0.4 }}
                className="absolute inset-2 sm:inset-6 h-[calc(100%-1rem)] sm:h-[calc(100%-3rem)] w-[calc(100%-1rem)] sm:w-[calc(100%-3rem)] object-contain"
              />
            ) : (
              <div className="h-full w-full flex items-center justify-center text-7xl">🍰</div>
            )}
          </motion.div>

          {/* Right column: step content */}
          <div className="flex flex-col min-w-0">
            <h1 className="text-xl sm:text-4xl lg:text-5xl leading-tight">{product.name}</h1>
            {option && <p className="mt-1 text-sm sm:text-lg text-muted-foreground">{option.name}</p>}
            <p className="mt-1 sm:mt-3 text-xl sm:text-3xl text-gold">{formatPrice(displayPrice)}</p>
            {product.description && (
              <p className="mt-2 sm:mt-5 text-xs sm:text-base text-muted-foreground leading-relaxed line-clamp-3 sm:line-clamp-none">{product.description}</p>
            )}

            <div className="mt-3 sm:mt-5">
              {currentStepKind === "option" && (
                  <motion.div
                    key="step-option"
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.35, ease }}
                  >
                    <p className="mb-2 sm:mb-3 text-base sm:text-lg font-medium">اختر النوع</p>
                    <div className="flex flex-wrap gap-2 sm:gap-3">
                      {options.map((opt) => {
                        const active = optionId === opt.id;
                        return (
                          <button
                            key={opt.id}
                            onClick={() => setOptionId(opt.id)}
                            className={`flex items-center gap-2 sm:gap-3 py-2.5 sm:py-3 px-4 sm:px-5 rounded-2xl border-2 transition-all ${
                              active ? "bg-gold border-gold text-foreground" : "border-border hover:border-gold/60"
                            }`}
                          >
                            {opt.image_url && (
                              <span className="h-10 w-10 rounded-full overflow-hidden bg-cream shrink-0">
                                <img src={opt.image_url} alt="" className="h-full w-full object-cover" />
                              </span>
                            )}
                            <span className="text-base font-medium">{opt.name}</span>
                            {active && <Check className="h-4 w-4" />}
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
              )}

              {currentStepKind === "size" && (
                  <motion.div
                    key="step-size"
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.35, ease }}
                  >
                    <p className="mb-2 sm:mb-3 text-base sm:text-lg font-medium">اختر المقاس</p>
                    {activeSizePrices.length > 0 ? (
                      <div className="flex flex-wrap gap-2 sm:gap-3">
                        {activeSizePrices.map((sp) => {
                          const active = size === sp.size;
                          return (
                            <button
                              key={sp.size}
                              onClick={() => setSize(sp.size)}
                              className={`min-w-[96px] py-3 px-5 rounded-2xl border-2 transition-all flex flex-col items-center ${
                                active ? "bg-gold border-gold text-foreground" : "border-border hover:border-gold/60"
                              }`}
                            >
                              <span className="text-base">{sp.size}</span>
                              <span className="text-xs opacity-80 mt-0.5">{formatPrice(sp.price)}</span>
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">لا توجد مقاسات متاحة لهذا المنتج.</p>
                    )}
                  </motion.div>
              )}

              {currentStepKind === "confirm" && (
                  <motion.div
                    key="step-confirm"
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.35, ease }}
                  >
                    <p className="mb-2 sm:mb-3 text-base sm:text-lg font-medium">تأكيد الطلب</p>
                    {addons.length > 0 && (
                      <div className="mb-3 sm:mb-4">
                        <p className="mb-2 text-sm">إضافات (اختياري)</p>
                        <div className="flex flex-wrap gap-2 sm:gap-3">
                          {addons.map((a) => {
                            const active = selectedAddons.has(a.id);
                            return (
                              <button
                                key={a.id}
                                onClick={() => toggleAddon(a.id)}
                                className={`py-2 px-5 rounded-2xl border-2 transition-all flex flex-col items-center ${
                                  active ? "bg-gold border-gold text-foreground" : "border-border hover:border-gold/60"
                                }`}
                              >
                                <span className="text-sm">{a.name}</span>
                                <span className="text-xs opacity-80 mt-0.5">{formatPrice(a.price, "+ ")}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                    <div className="rounded-2xl border border-border bg-secondary/30 p-4 sm:p-5 space-y-2 sm:space-y-3 text-sm">
                      <SummaryRow label="المنتج" value={product.name} />
                      {option && <SummaryRow label="النوع" value={option.name} />}
                      {hasSizes && <SummaryRow label="المقاس" value={size || "—"} />}
                      {selectedAddons.size > 0 && (
                        <SummaryRow
                          label="الإضافات"
                          value={addons.filter((a) => selectedAddons.has(a.id)).map((a) => a.name).join("، ")}
                        />
                      )}
                      <div className="pt-3 border-t border-border flex items-center justify-between">
                        <span className="text-muted-foreground">الإجمالي</span>
                        <span className="text-xl text-gold">{formatPrice(displayPrice)}</span>
                      </div>
                    </div>
                  </motion.div>
              )}
            </div>

            {/* Step controls */}
            <div className="mt-4 sm:mt-6 flex items-center justify-between gap-3">
              <button
                onClick={goBack}
                className="inline-flex items-center gap-2 h-12 px-6 rounded-full border border-border hover:bg-secondary transition-all"
              >
                <ArrowRight className="h-4 w-4" />
                {step === 1 ? "الرجوع" : "السابق"}
              </button>

              {step < confirmStep ? (
                <button
                  onClick={goNext}
                  disabled={!canGoNext()}
                  className="inline-flex items-center gap-2 h-12 px-8 rounded-full bg-foreground text-background hover:gold-glow transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  التالي
                  <ArrowLeft className="h-4 w-4" />
                </button>
              ) : (
                <button
                  onClick={handleAdd}
                  disabled={added || (hasSizes && !size)}
                  className="inline-flex items-center gap-2 h-12 px-8 rounded-full bg-foreground text-background hover:gold-glow transition-all disabled:opacity-60"
                >
                  <Plus className="h-5 w-5" />
                  {added ? "تمت الإضافة..." : "أضف إلى السلة"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StepIndicator({ current, stepKinds }: { current: number; stepKinds: Array<"option" | "size" | "confirm"> }) {
  const labelMap: Record<"option" | "size" | "confirm", string> = {
    option: "النوع",
    size: "المقاس",
    confirm: "التأكيد",
  };
  if (stepKinds.length <= 1) return null;
  const total = stepKinds.length;
  return (
    <div className="flex items-center justify-center gap-2 sm:gap-4">
      {stepKinds.map((kind, i) => {
        const stepNum = i + 1;
        const isActive = stepNum === current;
        const isDone = stepNum < current;
        return (
          <div key={kind} className="flex items-center gap-2 sm:gap-4">
            <div className="flex items-center gap-2">
              <div
                className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-medium border-2 transition-all ${
                  isDone
                    ? "bg-gold border-gold text-foreground"
                    : isActive
                      ? "border-gold text-gold"
                      : "border-border text-muted-foreground"
                }`}
              >
                {isDone ? <Check className="h-4 w-4" /> : stepNum}
              </div>
              <span className={`text-xs sm:text-sm ${isActive ? "text-foreground" : "text-muted-foreground"}`}>
                {labelMap[kind]}
              </span>
            </div>
            {stepNum < total && <div className="h-px w-6 sm:w-10 bg-border" />}
          </div>
        );
      })}
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-foreground text-right">{value}</span>
    </div>
  );
}
