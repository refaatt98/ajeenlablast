import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Image as ImageIcon, X, ArrowRight, Flame, ChevronUp, ChevronDown, Search } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAddons, useCategories, useCategoryOptions, useProducts, uploadImage, useMarqueeTexts, ALL_SIZES, type Addon, type Category, type CategoryOption, type Product, type SizePrice, type OptionPriceRow, type MarqueeText } from "@/lib/data";
import { ImageCropDialog } from "@/components/ImageCropDialog";

export default function AdminPage() {
  useEffect(() => { document.title = "لوحة الإدارة | عجين لاب"; }, []);
  const [tab, setTab] = useState<"categories" | "options" | "products" | "marquee">("categories");
  const [authed, setAuthed] = useState<boolean>(() =>
    typeof window !== "undefined" && sessionStorage.getItem("ajeen_admin_ok") === "1"
  );

  if (!authed) return <AdminLogin onSuccess={() => setAuthed(true)} />;

  return (
    <div className="pt-28 pb-12 min-h-screen bg-cream/30">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div>
            <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-3">
              <ArrowRight className="h-4 w-4" />
              العودة للموقع
            </Link>
            <h1 className="text-4xl sm:text-5xl">لوحة الإدارة</h1>
            <p className="mt-2 text-muted-foreground text-sm">وضع الاختبار · بدون كلمة مرور</p>
          </div>
          <div className="inline-flex bg-background rounded-full p-1 border border-border flex-wrap">
            <button onClick={() => setTab("categories")} className={`px-5 h-10 rounded-full text-sm transition-all ${tab === "categories" ? "bg-gold text-foreground" : "text-muted-foreground"}`}>
              الأقسام
            </button>
            <button onClick={() => setTab("options")} className={`px-5 h-10 rounded-full text-sm transition-all ${tab === "options" ? "bg-gold text-foreground" : "text-muted-foreground"}`}>
              خيارات الأقسام
            </button>
            <button onClick={() => setTab("products")} className={`px-5 h-10 rounded-full text-sm transition-all ${tab === "products" ? "bg-gold text-foreground" : "text-muted-foreground"}`}>
              المنتجات
            </button>
            <button onClick={() => setTab("marquee")} className={`px-5 h-10 rounded-full text-sm transition-all ${tab === "marquee" ? "bg-gold text-foreground" : "text-muted-foreground"}`}>
              النصوص المتحركة
            </button>
          </div>
        </div>

        {tab === "categories" && <CategoriesAdmin />}
        {tab === "options" && <CategoryOptionsAdmin />}
        {tab === "products" && <ProductsAdmin />}
        {tab === "marquee" && <MarqueeAdmin />}
      </div>
    </div>
  );
}

function AdminLogin({ onSuccess }: { onSuccess: () => void }) {
  const [pwd, setPwd] = useState("");
  const [err, setErr] = useState("");
  const ADMIN_PASSWORD = "ajeenlabadmin26@";

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (pwd === ADMIN_PASSWORD) {
      sessionStorage.setItem("ajeen_admin_ok", "1");
      onSuccess();
    } else {
      setErr("كلمة المرور غير صحيحة");
    }
  }

  return (
    <div className="pt-28 pb-12 min-h-screen bg-cream/30 flex items-start justify-center px-5">
      <form onSubmit={submit} className="w-full max-w-sm bg-background rounded-3xl border border-border p-8 shadow-[0_20px_50px_-20px_rgba(214,164,69,0.35)]">
        <h1 className="text-2xl mb-2 text-center">لوحة الإدارة</h1>
        <p className="text-sm text-muted-foreground text-center mb-6">أدخل كلمة المرور للمتابعة</p>
        <input
          type="password"
          value={pwd}
          onChange={(e) => { setPwd(e.target.value); setErr(""); }}
          placeholder="كلمة المرور"
          autoFocus
          className="w-full h-12 rounded-full border border-border bg-cream/40 px-5 text-center outline-none focus:border-gold transition"
        />
        {err && <p className="mt-3 text-sm text-red-600 text-center">{err}</p>}
        <button type="submit" className="mt-5 w-full h-12 rounded-full bg-foreground text-background hover:bg-gold hover:text-foreground transition-colors">
          دخول
        </button>
      </form>
    </div>
  );
}

function CategoriesAdmin() {
  const { categories, refresh } = useCategories();
  const [editing, setEditing] = useState<Category | null>(null);
  const [creating, setCreating] = useState(false);

  const handleDelete = async (id: string) => {
    if (!confirm("هل تريد حذف هذا القسم؟ سيتم حذف جميع منتجاته.")) return;
    await supabase.from("categories").delete().eq("id", id);
    refresh();
  };

  const swapOrder = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= categories.length) return;
    const a = categories[idx];
    const b = categories[target];
    await Promise.all([
      supabase.from("categories").update({ sort_order: b.sort_order }).eq("id", a.id),
      supabase.from("categories").update({ sort_order: a.sort_order }).eq("id", b.id),
    ]);
    refresh();
  };

  return (
    <div>
      <button onClick={() => setCreating(true)} className="mb-6 inline-flex items-center gap-2 px-5 h-11 rounded-full bg-gold text-foreground">
        <Plus className="h-4 w-4" /> قسم جديد
      </button>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((c, i) => (
          <div key={c.id} className="bg-background rounded-2xl p-4 border border-border flex gap-3 items-center">
            <div className="flex flex-col gap-0.5 shrink-0">
              <button onClick={() => swapOrder(i, -1)} disabled={i === 0} className="p-1 hover:bg-secondary rounded disabled:opacity-20"><ChevronUp className="h-4 w-4" /></button>
              <button onClick={() => swapOrder(i, 1)} disabled={i === categories.length - 1} className="p-1 hover:bg-secondary rounded disabled:opacity-20"><ChevronDown className="h-4 w-4" /></button>
            </div>
            <div className="h-16 w-16 rounded-full bg-cream overflow-hidden shrink-0">
              {c.image_url ? <img src={c.image_url} alt="" className="h-full w-full object-cover" /> : <div className="h-full w-full flex items-center justify-center text-2xl">🍞</div>}
            </div>
            <div className="flex-1 min-w-0">
              <p className="truncate">{c.name}</p>
              <p className="text-xs text-muted-foreground mt-1">ترتيب: {c.sort_order}</p>
            </div>
            <button onClick={() => setEditing(c)} className="p-2 hover:bg-secondary rounded-full"><Pencil className="h-4 w-4" /></button>
            <button onClick={() => handleDelete(c.id)} className="p-2 hover:bg-destructive/10 text-destructive rounded-full"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
      </div>

      {(creating || editing) && (
        <CategoryDialog
          category={editing}
          onClose={() => { setCreating(false); setEditing(null); }}
          onSaved={() => { refresh(); setCreating(false); setEditing(null); }}
        />
      )}
    </div>
  );
}

function CategoryDialog({ category, onClose, onSaved }: { category: Category | null; onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState(category?.name ?? "");
  const [imageUrl, setImageUrl] = useState(category?.image_url ?? "");
  const [sortOrder, setSortOrder] = useState(category?.sort_order ?? 0);
  const [saving, setSaving] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);

  const handlePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setPendingFile(file);
    e.target.value = "";
  };

  const handleCropped = async (blob: Blob) => {
    setPendingFile(null);
    setSaving(true);
    try {
      const url = await uploadImage(blob, "categories");
      setImageUrl(url);
    } finally { setSaving(false); }
  };

  const handleSave = async () => {
    if (!name.trim()) { alert("الاسم مطلوب"); return; }
    setSaving(true);
    const payload = { name: name.trim(), image_url: imageUrl || null, sort_order: sortOrder };
    if (category) {
      await supabase.from("categories").update(payload).eq("id", category.id);
    } else {
      await supabase.from("categories").insert(payload);
    }
    setSaving(false);
    onSaved();
  };

  return (
    <div className="fixed inset-0 bg-foreground/40 backdrop-blur-sm z-[80] flex items-center justify-center p-4" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="bg-background rounded-3xl p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl">{category ? "تعديل القسم" : "قسم جديد"}</h2>
          <button onClick={onClose} className="p-2 hover:bg-secondary rounded-full"><X className="h-4 w-4" /></button>
        </div>

        <div className="space-y-4">
          <Field label="اسم القسم">
            <input value={name} onChange={(e) => setName(e.target.value)} className="w-full h-11 px-4 rounded-xl border border-border bg-background focus:border-gold outline-none" />
          </Field>
          <Field label="الترتيب">
            <input type="number" value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value))} className="w-full h-11 px-4 rounded-xl border border-border bg-background focus:border-gold outline-none" />
          </Field>
          <Field label="الصورة (دائرية)">
            {imageUrl && <img src={imageUrl} alt="" className="w-32 h-32 rounded-full object-cover mb-3 border-4 border-gold/30" />}
            <label className="inline-flex items-center gap-2 px-4 h-10 rounded-full border border-dashed border-border cursor-pointer hover:border-gold">
              <ImageIcon className="h-4 w-4" /> {imageUrl ? "تغيير الصورة" : "رفع وقص الصورة"}
              <input type="file" accept="image/*" onChange={handlePick} className="hidden" />
            </label>
          </Field>
        </div>

        <div className="mt-6 flex gap-3">
          <button onClick={handleSave} disabled={saving} className="flex-1 h-12 rounded-full bg-foreground text-background disabled:opacity-50">
            {saving ? "جاري الحفظ..." : "حفظ"}
          </button>
          <button onClick={onClose} className="px-6 h-12 rounded-full border border-border">إلغاء</button>
        </div>
      </div>
      {pendingFile && (
        <ImageCropDialog
          file={pendingFile}
          aspect={1}
          cropShape="round"
          onCancel={() => setPendingFile(null)}
          onCropped={handleCropped}
        />
      )}
    </div>
  );
}

function ProductsAdmin() {
  const { categories } = useCategories();
  const { products, refresh } = useProducts();
  const [editing, setEditing] = useState<Product | null>(null);
  const [creating, setCreating] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [hotFilter, setHotFilter] = useState<"all" | "hot" | "regular">("all");
  const [sortBy, setSortBy] = useState<"order" | "name" | "priceAsc" | "priceDesc">("order");

  const handleDelete = async (id: string) => {
    if (!confirm("هل تريد حذف هذا المنتج؟")) return;
    await supabase.from("products").delete().eq("id", id);
    refresh();
  };

  const swapOrder = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= products.length) return;
    const a = products[idx];
    const b = products[target];
    await Promise.all([
      supabase.from("products").update({ sort_order: b.sort_order }).eq("id", a.id),
      supabase.from("products").update({ sort_order: a.sort_order }).eq("id", b.id),
    ]);
    refresh();
  };

  const catName = (id: string | null) => categories.find((c) => c.id === id)?.name ?? "—";

  const minPrice = (p: Product): number => {
    const all: number[] = [];
    for (const sp of p.size_prices ?? []) all.push(Number(sp.price) || 0);
    for (const row of p.option_prices ?? []) {
      for (const sp of row.size_prices ?? []) all.push(Number(sp.price) || 0);
      if (row.base_price != null) all.push(Number(row.base_price) || 0);
    }
    const pos = all.filter((n) => n > 0);
    return pos.length > 0 ? Math.min(...pos) : Number((p as any).price) || 0;
  };

  const q = search.trim().toLowerCase();
  const filtered = products.filter((p) => {
    if (categoryFilter !== "all" && p.category_id !== categoryFilter) return false;
    if (hotFilter === "hot" && !p.is_hot_sale) return false;
    if (hotFilter === "regular" && p.is_hot_sale) return false;
    if (q && !(p.name?.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q))) return false;
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === "name") return a.name.localeCompare(b.name, "ar");
    if (sortBy === "priceAsc") return minPrice(a) - minPrice(b);
    if (sortBy === "priceDesc") return minPrice(b) - minPrice(a);
    return 0;
  });

  const counts = categories.map((c) => ({ id: c.id, name: c.name, count: products.filter((p) => p.category_id === c.id).length }));
  const hotCount = products.filter((p) => p.is_hot_sale).length;

  const canReorder = sortBy === "order" && categoryFilter === "all" && hotFilter === "all" && q === "";

  return (
    <div>
      <div className="flex items-center gap-3 flex-wrap mb-4">
        <button
          onClick={() => setCreating(true)}
          disabled={categories.length === 0}
          className="inline-flex items-center gap-2 px-5 h-11 rounded-full bg-gold text-foreground disabled:opacity-50"
        >
          <Plus className="h-4 w-4" /> منتج جديد
        </button>
        <span className="text-sm text-muted-foreground">الإجمالي: {products.length} · مميّز: {hotCount}</span>
      </div>
      {categories.length === 0 && <p className="text-sm text-muted-foreground mb-4">أضف قسماً واحداً على الأقل قبل إضافة منتجات.</p>}

      {/* Filters */}
      <div className="bg-background rounded-2xl p-4 border border-border mb-5 flex flex-col gap-3">
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث عن منتج بالاسم أو الوصف…"
            className="w-full h-11 pr-10 pl-4 rounded-full border border-border bg-background text-sm focus:outline-none focus:border-gold"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setCategoryFilter("all")}
            className={`px-3 h-9 rounded-full text-xs border transition-all ${categoryFilter === "all" ? "bg-gold text-foreground border-gold" : "border-border text-muted-foreground hover:border-gold"}`}
          >
            الكل ({products.length})
          </button>
          {counts.map((c) => (
            <button
              key={c.id}
              onClick={() => setCategoryFilter(c.id)}
              className={`px-3 h-9 rounded-full text-xs border transition-all ${categoryFilter === c.id ? "bg-gold text-foreground border-gold" : "border-border text-muted-foreground hover:border-gold"}`}
            >
              {c.name} ({c.count})
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-3 items-center">
          <select
            value={hotFilter}
            onChange={(e) => setHotFilter(e.target.value as any)}
            className="h-9 px-3 rounded-full border border-border bg-background text-xs"
          >
            <option value="all">جميع المنتجات</option>
            <option value="hot">الأكثر مبيعاً فقط</option>
            <option value="regular">العادية فقط</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="h-9 px-3 rounded-full border border-border bg-background text-xs"
          >
            <option value="order">الترتيب الافتراضي</option>
            <option value="name">حسب الاسم</option>
            <option value="priceAsc">السعر: الأقل أولاً</option>
            <option value="priceDesc">السعر: الأعلى أولاً</option>
          </select>
          <span className="text-xs text-muted-foreground ms-auto">عرض {sorted.length} من {products.length}</span>
        </div>
      </div>

      {sorted.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground text-sm">لا توجد منتجات مطابقة</div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {sorted.map((p) => {
            const i = products.indexOf(p);
            return (
              <div key={p.id} className="bg-background rounded-2xl p-4 border border-border relative">
                {canReorder && (
                  <div className="absolute top-2 left-2 z-10 flex flex-col gap-0.5">
                    <button onClick={() => swapOrder(i, -1)} disabled={i === 0} className="p-1 bg-background/80 hover:bg-secondary rounded border border-border disabled:opacity-20"><ChevronUp className="h-3.5 w-3.5" /></button>
                    <button onClick={() => swapOrder(i, 1)} disabled={i === products.length - 1} className="p-1 bg-background/80 hover:bg-secondary rounded border border-border disabled:opacity-20"><ChevronDown className="h-3.5 w-3.5" /></button>
                  </div>
                )}
                {p.is_hot_sale && (
                  <span className="absolute top-2 right-2 z-10 inline-flex items-center gap-1 px-2 py-1 rounded-full bg-primary text-primary-foreground text-[10px]">
                    <Flame className="h-3 w-3" /> Hot Sale
                  </span>
                )}
                <div className="aspect-square rounded-xl bg-cream overflow-hidden mb-3">
                  {p.image_url ? <img src={p.image_url} alt="" className="h-full w-full object-cover" /> : <div className="h-full w-full flex items-center justify-center text-3xl">🍰</div>}
                </div>
                <p className="truncate">{p.name}</p>
                <p className="text-xs text-muted-foreground mt-1">{catName(p.category_id)}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {p.size_prices.length > 0
                    ? p.size_prices.map((sp) => `${sp.size}: ${Number(sp.price).toFixed(2)}`).join(" · ")
                    : "بدون مقاسات"}
                </p>
                <div className="mt-3 flex gap-2">
                  <button onClick={() => setEditing(p)} className="flex-1 h-9 rounded-full border border-border text-sm hover:border-gold">تعديل</button>
                  <button onClick={() => handleDelete(p.id)} className="px-3 h-9 rounded-full text-destructive border border-destructive/30 hover:bg-destructive/10">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {(creating || editing) && (
        <ProductDialog
          product={editing}
          categories={categories}
          allProducts={products}
          onClose={() => { setCreating(false); setEditing(null); }}
          onSaved={() => { refresh(); setCreating(false); setEditing(null); }}
        />
      )}
    </div>
  );
}

function ProductDialog({ product, categories, allProducts, onClose, onSaved }: { product: Product | null; categories: Category[]; allProducts: Product[]; onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState(product?.name ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [imageUrl, setImageUrl] = useState(product?.image_url ?? "");
  const [categoryId, setCategoryId] = useState(product?.category_id ?? categories[0]?.id ?? "");
  const [sizePrices, setSizePrices] = useState<SizePrice[]>(product?.size_prices ?? []);
  const [optionPrices, setOptionPrices] = useState<OptionPriceRow[]>(product?.option_prices ?? []);
  const [sortOrder, setSortOrder] = useState(product?.sort_order ?? 0);
  const [isHotSale, setIsHotSale] = useState<boolean>(product?.is_hot_sale ?? false);
  const [basePriceInput, setBasePriceInput] = useState<number>(Number(product?.price ?? 0));
  const [useOptionsToggle, setUseOptionsToggle] = useState<boolean>(product?.use_category_options ?? true);
  const [allowedOptionIds, setAllowedOptionIds] = useState<string[]>(product?.allowed_option_ids ?? []);
  const [saving, setSaving] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);

  // Load category options for the chosen category
  const { options: catOptions } = useCategoryOptions(categoryId || null);
  const categoryHasOptions = catOptions.length > 0;
  // Effective: only treat as "has options" when toggle is on AND category has any
  const hasCategoryOptions = useOptionsToggle && categoryHasOptions;
  // Filtered to allowed (empty => all)
  const effectiveOptions = allowedOptionIds.length === 0
    ? catOptions
    : catOptions.filter((o) => allowedOptionIds.includes(o.id));

  // Per-product addons
  type DraftAddon = { id?: string; name: string; price: number };
  const [addonDrafts, setAddonDrafts] = useState<DraftAddon[]>([]);
  const [originalAddonIds, setOriginalAddonIds] = useState<string[]>([]);

  useEffect(() => {
    if (!product) { setAddonDrafts([]); setOriginalAddonIds([]); return; }
    supabase
      .from("addons")
      .select("*")
      .eq("product_id", product.id)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true })
      .then(({ data }) => {
        const rows = (data ?? []) as Addon[];
        setAddonDrafts(rows.map((a) => ({ id: a.id, name: a.name, price: Number(a.price) || 0 })));
        setOriginalAddonIds(rows.map((a) => a.id));
      });
  }, [product]);

  const addAddonRow = () => setAddonDrafts((prev) => [...prev, { name: "", price: 0 }]);
  const updateAddonRow = (i: number, patch: Partial<DraftAddon>) =>
    setAddonDrafts((prev) => prev.map((a, idx) => (idx === i ? { ...a, ...patch } : a)));
  const removeAddonRow = (i: number) =>
    setAddonDrafts((prev) => prev.filter((_, idx) => idx !== i));

  const handlePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setPendingFile(file);
    e.target.value = "";
  };

  const handleCropped = async (blob: Blob) => {
    setPendingFile(null);
    setSaving(true);
    try {
      const url = await uploadImage(blob, "products");
      setImageUrl(url);
    } finally { setSaving(false); }
  };

  const toggleSize = (s: string) => {
    setSizePrices((prev) => {
      const exists = prev.find((sp) => sp.size === s);
      if (exists) return prev.filter((sp) => sp.size !== s);
      return [...prev, { size: s, price: 0 }];
    });
  };

  const updateSizePrice = (s: string, price: number) => {
    setSizePrices((prev) => prev.map((sp) => sp.size === s ? { ...sp, price } : sp));
  };

  const sortedSizePrices = [...sizePrices].sort(
    (a, b) => ALL_SIZES.indexOf(a.size as typeof ALL_SIZES[number]) - ALL_SIZES.indexOf(b.size as typeof ALL_SIZES[number])
  );

  // Per-option price helpers
  const getOptionRow = (optId: string): OptionPriceRow =>
    optionPrices.find((r) => r.option_id === optId) ?? { option_id: optId, size_prices: [] };

  const toggleOptionSize = (optId: string, s: string) => {
    setOptionPrices((prev) => {
      const idx = prev.findIndex((r) => r.option_id === optId);
      const row = idx >= 0 ? prev[idx] : { option_id: optId, size_prices: [] as SizePrice[] };
      const exists = row.size_prices.find((sp) => sp.size === s);
      const nextSp = exists ? row.size_prices.filter((sp) => sp.size !== s) : [...row.size_prices, { size: s, price: 0 }];
      const nextRow = { ...row, size_prices: nextSp };
      if (idx >= 0) return prev.map((r, i) => (i === idx ? nextRow : r));
      return [...prev, nextRow];
    });
  };

  const updateOptionSizePrice = (optId: string, s: string, price: number) => {
    setOptionPrices((prev) => prev.map((r) => {
      if (r.option_id !== optId) return r;
      return { ...r, size_prices: r.size_prices.map((sp) => sp.size === s ? { ...sp, price } : sp) };
    }));
  };

  const updateOptionBasePrice = (optId: string, price: number | null) => {
    setOptionPrices((prev) => {
      const idx = prev.findIndex((r) => r.option_id === optId);
      if (idx >= 0) {
        return prev.map((r, i) => (i === idx ? { ...r, base_price: price } : r));
      }
      return [...prev, { option_id: optId, size_prices: [], base_price: price }];
    });
  };

  const handleSave = async () => {
    if (!name.trim() || !categoryId) { alert("الاسم والقسم مطلوبان"); return; }
    // Validation:
    // - If product uses category options: at least one option must have prices, OR base sizes/price exist
    // - Else: must have either size prices OR a base price > 0
    if (hasCategoryOptions) {
      const anyOptionHasPrice = optionPrices.some(
        (r) => r.size_prices.length > 0 || (r.base_price != null && Number(r.base_price) > 0)
      );
      if (!anyOptionHasPrice && sizePrices.length === 0 && basePriceInput <= 0) {
        alert("أضف سعراً لخيار واحد على الأقل، أو سعراً افتراضياً (مع أو بدون مقاسات)");
        return;
      }
    } else {
      if (sizePrices.length === 0 && basePriceInput <= 0) {
        alert("أضف مقاسات وأسعارها، أو سعراً واحداً للمنتج");
        return;
      }
    }
    setSaving(true);
    // Base price: prefer first size price, else manual base price input
    const basePrice = sizePrices[0]?.price ?? basePriceInput ?? 0;
    // Keep only option_prices rows whose option still exists in the category AND is allowed,
    // and that have either sized prices or a flat base_price set
    const validOptionIds = new Set(effectiveOptions.map((o) => o.id));
    const cleanedOptionPrices = optionPrices
      .filter((r) => validOptionIds.has(r.option_id))
      .filter((r) => r.size_prices.length > 0 || (r.base_price != null && Number(r.base_price) > 0))
      .map((r) => ({
        option_id: r.option_id,
        size_prices: [...r.size_prices].sort(
          (a, b) => ALL_SIZES.indexOf(a.size as typeof ALL_SIZES[number]) - ALL_SIZES.indexOf(b.size as typeof ALL_SIZES[number])
        ),
        base_price: r.base_price != null ? Number(r.base_price) || 0 : null,
      }));

    const payload = {
      name: name.trim(),
      description: description.trim() || null,
      price: basePrice,
      image_url: imageUrl || null,
      category_id: categoryId,
      sizes: sortedSizePrices.map((sp) => sp.size),
      size_prices: sortedSizePrices,
      option_prices: cleanedOptionPrices,
      sort_order: sortOrder,
      is_hot_sale: isHotSale,
      use_category_options: useOptionsToggle,
      allowed_option_ids: useOptionsToggle ? allowedOptionIds : [],
    };

    let productId = product?.id;
    if (product) {
      await supabase.from("products").update(payload as any).eq("id", product.id);
    } else {
      const { data: inserted } = await supabase.from("products").insert(payload as any).select("id").single();
      productId = inserted?.id;
    }

    // Sync addons
    if (productId) {
      const validDrafts = addonDrafts.filter((a) => a.name.trim().length > 0);
      const keptIds = validDrafts.filter((a) => a.id).map((a) => a.id!);
      const toDelete = originalAddonIds.filter((id) => !keptIds.includes(id));
      if (toDelete.length > 0) {
        await supabase.from("addons").delete().in("id", toDelete);
      }
      for (let i = 0; i < validDrafts.length; i++) {
        const a = validDrafts[i];
        const row = { product_id: productId, name: a.name.trim(), price: a.price, sort_order: i };
        if (a.id) {
          await supabase.from("addons").update(row).eq("id", a.id);
        } else {
          await supabase.from("addons").insert(row);
        }
      }
    }

    setSaving(false);
    onSaved();
  };

  return (
    <div className="fixed inset-0 bg-foreground/40 backdrop-blur-sm z-[80] flex items-center justify-center p-4 overflow-y-auto" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="bg-background rounded-3xl p-6 w-full max-w-lg my-8 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl">{product ? "تعديل المنتج" : "منتج جديد"}</h2>
          <button onClick={onClose} className="p-2 hover:bg-secondary rounded-full"><X className="h-4 w-4" /></button>
        </div>

        <div className="space-y-4">
          <Field label="اسم المنتج">
            <input value={name} onChange={(e) => setName(e.target.value)} className="w-full h-11 px-4 rounded-xl border border-border bg-background focus:border-gold outline-none" />
            <SimilarNameHints
              query={name}
              currentId={product?.id}
              products={allProducts}
              categories={categories}
            />
          </Field>
          <Field label="القسم">
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="w-full h-11 px-4 rounded-xl border border-border bg-background focus:border-gold outline-none">
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="الوصف">
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="w-full p-3 rounded-xl border border-border bg-background focus:border-gold outline-none resize-none" />
          </Field>
          <Field label="الترتيب">
            <input type="number" value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value))} className="w-full h-11 px-4 rounded-xl border border-border bg-background focus:border-gold outline-none" />
          </Field>

          {categoryHasOptions && (
            <Field label="خيارات القسم لهذا المنتج">
              <div className="flex items-center gap-3 mb-3">
                <button
                  type="button"
                  onClick={() => setUseOptionsToggle((v) => !v)}
                  className={`inline-flex items-center gap-2 px-4 h-10 rounded-full border-2 transition-all ${
                    useOptionsToggle ? "bg-gold border-gold text-foreground" : "border-border hover:border-gold/60"
                  }`}
                >
                  {useOptionsToggle ? "مفعّل — استخدم خيارات القسم" : "غير مفعّل — تجاهل خيارات القسم"}
                </button>
              </div>
              {useOptionsToggle && (
                <>
                  <p className="text-[11px] text-muted-foreground mb-2">اختر الخيارات التي تظهر لهذا المنتج (اتركها فارغة لإظهار كل الخيارات).</p>
                  <div className="flex flex-wrap gap-2">
                    {catOptions.map((o) => {
                      const active = allowedOptionIds.includes(o.id);
                      return (
                        <button
                          key={o.id}
                          type="button"
                          onClick={() => setAllowedOptionIds((prev) => prev.includes(o.id) ? prev.filter((x) => x !== o.id) : [...prev, o.id])}
                          className={`inline-flex items-center gap-2 px-3 h-9 rounded-full border-2 text-sm transition-all ${
                            active ? "bg-gold border-gold text-foreground" : "border-border hover:border-gold/60"
                          }`}
                        >
                          {o.image_url && <img src={o.image_url} alt="" className="w-5 h-5 rounded-full object-cover" />}
                          {o.name}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </Field>
          )}

          <Field label={hasCategoryOptions ? "السعر الافتراضي بدون مقاسات (₪)" : "السعر الأساسي بدون مقاسات (₪)"}>
            <p className="text-[11px] text-muted-foreground mb-2">
              استخدمه إذا لم تضِف أي مقاسات. سيُتجاهل تلقائياً عند وجود مقاسات.
            </p>
            <input
              type="number"
              step="0.01"
              value={basePriceInput}
              onChange={(e) => setBasePriceInput(Number(e.target.value))}
              placeholder="0"
              className="w-full h-11 px-4 rounded-xl border border-border bg-background focus:border-gold outline-none"
            />
          </Field>

          <Field label={hasCategoryOptions ? "المقاسات والأسعار الافتراضية (₪) — تُستخدم إذا لم يحدد سعر للخيار" : "المقاسات والأسعار (₪)"}>
              <div className="flex flex-wrap gap-2 mb-3">
                {ALL_SIZES.map((s) => {
                  const active = sizePrices.some((sp) => sp.size === s);
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => toggleSize(s)}
                      className={`px-4 h-10 rounded-full border-2 text-sm transition-all ${
                        active ? "bg-gold border-gold text-foreground" : "border-border hover:border-gold/60"
                      }`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
              {sortedSizePrices.length > 0 && (
                <div className="space-y-2 bg-cream/50 p-3 rounded-xl">
                  {sortedSizePrices.map((sp) => (
                    <div key={sp.size} className="flex items-center gap-3">
                      <span className="w-12 text-sm">{sp.size}</span>
                      <input
                        type="number"
                        step="0.01"
                        value={sp.price}
                        onChange={(e) => updateSizePrice(sp.size, Number(e.target.value))}
                        placeholder="السعر"
                        className="flex-1 h-10 px-3 rounded-lg border border-border bg-background focus:border-gold outline-none text-sm"
                      />
                      <span className="text-xs text-muted-foreground">₪</span>
                    </div>
                  ))}
                </div>
              )}
            </Field>

          {hasCategoryOptions && (
            <Field label="أسعار حسب خيار القسم">
              <p className="text-[11px] text-muted-foreground mb-3">
                لكل خيار من خيارات القسم، حدد المقاسات وأسعارها. إذا تركت خياراً فارغاً، سيُستخدم السعر الافتراضي أعلاه.
              </p>
              <div className="space-y-3">
                {effectiveOptions.map((opt) => {
                  const row = getOptionRow(opt.id);
                  const sortedRow = [...row.size_prices].sort(
                    (a, b) => ALL_SIZES.indexOf(a.size as typeof ALL_SIZES[number]) - ALL_SIZES.indexOf(b.size as typeof ALL_SIZES[number])
                  );
                  return (
                  <div key={opt.id} className="bg-cream/50 p-3 rounded-xl">
                    <div className="flex items-center gap-2 mb-2">
                      {opt.image_url && <img src={opt.image_url} alt="" className="w-8 h-8 rounded-full object-cover" />}
                      <span className="text-sm font-medium">{opt.name}</span>
                    </div>
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-xs text-muted-foreground w-28 shrink-0">سعر بدون مقاسات</span>
                      <input
                        type="number"
                        step="0.01"
                        value={row.base_price ?? ""}
                        onChange={(e) => {
                          const v = e.target.value;
                          updateOptionBasePrice(opt.id, v === "" ? null : Number(v));
                        }}
                        placeholder="اختياري"
                        className="flex-1 h-8 px-2 rounded-lg border border-border bg-background focus:border-gold outline-none text-xs"
                      />
                      <span className="text-[10px] text-muted-foreground">₪</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground mb-2">أو حدد مقاسات وأسعارها:</p>
                      <div className="flex flex-wrap gap-2 mb-2">
                        {ALL_SIZES.map((s) => {
                          const active = row.size_prices.some((sp) => sp.size === s);
                          return (
                            <button
                              key={s}
                              type="button"
                              onClick={() => toggleOptionSize(opt.id, s)}
                              className={`px-3 h-8 rounded-full border text-xs transition-all ${
                                active ? "bg-gold border-gold text-foreground" : "border-border hover:border-gold/60"
                              }`}
                            >
                              {s}
                            </button>
                          );
                        })}
                      </div>
                      {sortedRow.length > 0 && (
                        <div className="space-y-1">
                          {sortedRow.map((sp) => (
                            <div key={sp.size} className="flex items-center gap-2">
                              <span className="w-10 text-xs">{sp.size}</span>
                              <input
                                type="number"
                                step="0.01"
                                value={sp.price}
                                onChange={(e) => updateOptionSizePrice(opt.id, sp.size, Number(e.target.value))}
                                placeholder="السعر"
                                className="flex-1 h-8 px-2 rounded-lg border border-border bg-background focus:border-gold outline-none text-xs"
                              />
                              <span className="text-[10px] text-muted-foreground">₪</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </Field>
          )}

          <Field label="الإضافات (اختياري)">
            <p className="text-[11px] text-muted-foreground mb-3">إضافات خاصة بهذا المنتج فقط — السعر يُضاف للسعر الأساسي.</p>
            {addonDrafts.length > 0 && (
              <div className="space-y-2 bg-cream/50 p-3 rounded-xl mb-3">
                {addonDrafts.map((a, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <input
                      value={a.name}
                      onChange={(e) => updateAddonRow(i, { name: e.target.value })}
                      placeholder="اسم الإضافة"
                      className="flex-1 h-10 px-3 rounded-lg border border-border bg-background focus:border-gold outline-none text-sm"
                    />
                    <input
                      type="number"
                      step="0.01"
                      value={a.price}
                      onChange={(e) => updateAddonRow(i, { price: Number(e.target.value) })}
                      placeholder="السعر"
                      className="w-24 h-10 px-3 rounded-lg border border-border bg-background focus:border-gold outline-none text-sm"
                    />
                    <span className="text-xs text-muted-foreground">₪</span>
                    <button
                      type="button"
                      onClick={() => removeAddonRow(i)}
                      className="p-2 hover:bg-destructive/10 text-destructive rounded-full"
                      aria-label="حذف"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={addAddonRow}
              className="inline-flex items-center gap-2 px-4 h-10 rounded-full border border-dashed border-border hover:border-gold text-sm"
            >
              <Plus className="h-4 w-4" /> إضافة جديدة
            </button>
          </Field>

          <Field label="الصورة">
            {imageUrl && <img src={imageUrl} alt="" className="w-32 h-32 rounded-2xl object-cover mb-3" />}
            <label className="inline-flex items-center gap-2 px-4 h-10 rounded-full border border-dashed border-border cursor-pointer hover:border-gold">
              <ImageIcon className="h-4 w-4" /> {imageUrl ? "تغيير وقص الصورة" : "رفع وقص الصورة"}
              <input type="file" accept="image/*" onChange={handlePick} className="hidden" />
            </label>
          </Field>

          <Field label="عرض في قسم الأكثر مبيعاً">
            <button
              type="button"
              onClick={() => setIsHotSale((v) => !v)}
              className={`inline-flex items-center gap-2 px-5 h-11 rounded-full border-2 transition-all ${
                isHotSale ? "bg-primary border-primary text-primary-foreground" : "border-border hover:border-primary"
              }`}
            >
              <Flame className="h-4 w-4" />
              {isHotSale ? "مفعّل — Hot Sale" : "غير مفعّل"}
            </button>
          </Field>
        </div>

        <div className="mt-6 flex gap-3">
          <button onClick={handleSave} disabled={saving} className="flex-1 h-12 rounded-full bg-foreground text-background disabled:opacity-50">
            {saving ? "جاري الحفظ..." : "حفظ"}
          </button>
          <button onClick={onClose} className="px-6 h-12 rounded-full border border-border">إلغاء</button>
        </div>
      </div>
      {pendingFile && (
        <ImageCropDialog
          file={pendingFile}
          aspect={1}
          cropShape="rect"
          onCancel={() => setPendingFile(null)}
          onCropped={handleCropped}
        />
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm mb-2 text-muted-foreground">{label}</label>
      {children}
    </div>
  );
}

function CategoryOptionsAdmin() {
  const { categories } = useCategories();
  const [selectedCat, setSelectedCat] = useState<string>("");

  useEffect(() => {
    if (!selectedCat && categories.length > 0) setSelectedCat(categories[0].id);
  }, [categories, selectedCat]);

  return (
    <div>
      <div className="mb-6 flex items-center gap-3 flex-wrap">
        <label className="text-sm text-muted-foreground">القسم:</label>
        <select
          value={selectedCat}
          onChange={(e) => setSelectedCat(e.target.value)}
          className="h-11 px-4 rounded-xl border border-border bg-background focus:border-gold outline-none"
        >
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      {selectedCat && <CategoryOptionsList categoryId={selectedCat} />}
      {categories.length === 0 && (
        <p className="text-sm text-muted-foreground">أضف قسماً أولاً.</p>
      )}
    </div>
  );
}

function CategoryOptionsList({ categoryId }: { categoryId: string }) {
  const { options, refresh } = useCategoryOptions(categoryId);
  const [editing, setEditing] = useState<CategoryOption | null>(null);
  const [creating, setCreating] = useState(false);

  const handleDelete = async (id: string) => {
    if (!confirm("حذف هذا الخيار؟")) return;
    await supabase.from("category_options" as any).delete().eq("id", id);
    refresh();
  };

  const swapOrder = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= options.length) return;
    const a = options[idx];
    const b = options[target];
    await Promise.all([
      supabase.from("category_options" as any).update({ sort_order: b.sort_order }).eq("id", a.id),
      supabase.from("category_options" as any).update({ sort_order: a.sort_order }).eq("id", b.id),
    ]);
    refresh();
  };

  return (
    <div>
      <button onClick={() => setCreating(true)} className="mb-6 inline-flex items-center gap-2 px-5 h-11 rounded-full bg-gold text-foreground">
        <Plus className="h-4 w-4" /> خيار جديد
      </button>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {options.map((o, i) => (
          <div key={o.id} className="bg-background rounded-2xl p-4 border border-border flex gap-3 items-center">
            <div className="flex flex-col gap-0.5 shrink-0">
              <button onClick={() => swapOrder(i, -1)} disabled={i === 0} className="p-1 hover:bg-secondary rounded disabled:opacity-20"><ChevronUp className="h-4 w-4" /></button>
              <button onClick={() => swapOrder(i, 1)} disabled={i === options.length - 1} className="p-1 hover:bg-secondary rounded disabled:opacity-20"><ChevronDown className="h-4 w-4" /></button>
            </div>
            <div className="h-14 w-14 rounded-full bg-cream overflow-hidden shrink-0">
              {o.image_url ? <img src={o.image_url} alt="" className="h-full w-full object-cover" /> : <div className="h-full w-full flex items-center justify-center text-xl">🥖</div>}
            </div>
            <div className="flex-1 min-w-0">
              <p className="truncate">{o.name}</p>
              <p className="text-xs text-muted-foreground mt-1">ترتيب: {o.sort_order}</p>
            </div>
            <button onClick={() => setEditing(o)} className="p-2 hover:bg-secondary rounded-full"><Pencil className="h-4 w-4" /></button>
            <button onClick={() => handleDelete(o.id)} className="p-2 hover:bg-destructive/10 text-destructive rounded-full"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
        {options.length === 0 && (
          <p className="text-sm text-muted-foreground col-span-full">لا توجد خيارات لهذا القسم بعد.</p>
        )}
      </div>

      {(creating || editing) && (
        <CategoryOptionDialog
          option={editing}
          categoryId={categoryId}
          onClose={() => { setCreating(false); setEditing(null); }}
          onSaved={() => { refresh(); setCreating(false); setEditing(null); }}
        />
      )}
    </div>
  );
}

function CategoryOptionDialog({ option, categoryId, onClose, onSaved }: { option: CategoryOption | null; categoryId: string; onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState(option?.name ?? "");
  const [imageUrl, setImageUrl] = useState(option?.image_url ?? "");
  const [sortOrder, setSortOrder] = useState(option?.sort_order ?? 0);
  const [saving, setSaving] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);

  const handlePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setPendingFile(file);
    e.target.value = "";
  };

  const handleCropped = async (blob: Blob) => {
    setPendingFile(null);
    setSaving(true);
    try {
      const url = await uploadImage(blob, "category-options");
      setImageUrl(url);
    } finally { setSaving(false); }
  };

  const handleSave = async () => {
    if (!name.trim()) { alert("الاسم مطلوب"); return; }
    setSaving(true);
    const payload = { name: name.trim(), image_url: imageUrl || null, sort_order: sortOrder, category_id: categoryId };
    if (option) {
      await supabase.from("category_options" as any).update(payload).eq("id", option.id);
    } else {
      await supabase.from("category_options" as any).insert(payload);
    }
    setSaving(false);
    onSaved();
  };

  return (
    <div className="fixed inset-0 bg-foreground/40 backdrop-blur-sm z-[80] flex items-center justify-center p-4" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="bg-background rounded-3xl p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl">{option ? "تعديل الخيار" : "خيار جديد"}</h2>
          <button onClick={onClose} className="p-2 hover:bg-secondary rounded-full"><X className="h-4 w-4" /></button>
        </div>

        <div className="space-y-4">
          <Field label="اسم الخيار (مثلاً: خبز أسمر)">
            <input value={name} onChange={(e) => setName(e.target.value)} className="w-full h-11 px-4 rounded-xl border border-border bg-background focus:border-gold outline-none" />
          </Field>
          <Field label="الترتيب">
            <input type="number" value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value))} className="w-full h-11 px-4 rounded-xl border border-border bg-background focus:border-gold outline-none" />
          </Field>
          <Field label="الصورة (اختياري)">
            {imageUrl && <img src={imageUrl} alt="" className="w-32 h-32 rounded-full object-cover mb-3 border-4 border-gold/30" />}
            <label className="inline-flex items-center gap-2 px-4 h-10 rounded-full border border-dashed border-border cursor-pointer hover:border-gold">
              <ImageIcon className="h-4 w-4" /> {imageUrl ? "تغيير الصورة" : "رفع وقص الصورة"}
              <input type="file" accept="image/*" onChange={handlePick} className="hidden" />
            </label>
          </Field>
        </div>

        <div className="mt-6 flex gap-3">
          <button onClick={handleSave} disabled={saving} className="flex-1 h-12 rounded-full bg-foreground text-background disabled:opacity-50">
            {saving ? "جاري الحفظ..." : "حفظ"}
          </button>
          <button onClick={onClose} className="px-6 h-12 rounded-full border border-border">إلغاء</button>
        </div>
      </div>
      {pendingFile && (
        <ImageCropDialog
          file={pendingFile}
          aspect={1}
          cropShape="round"
          onCancel={() => setPendingFile(null)}
          onCropped={handleCropped}
        />
      )}
    </div>
  );
}

function MarqueeAdmin() {
  const { texts, refresh } = useMarqueeTexts();
  type Draft = { id?: string; text: string; sort_order: number };
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [originalIds, setOriginalIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDrafts(texts.map((t) => ({ id: t.id, text: t.text, sort_order: t.sort_order })));
    setOriginalIds(texts.map((t) => t.id));
  }, [texts]);

  const addRow = () => setDrafts((p) => [...p, { text: "", sort_order: p.length }]);
  const updateRow = (i: number, patch: Partial<Draft>) =>
    setDrafts((p) => p.map((d, idx) => (idx === i ? { ...d, ...patch } : d)));
  const removeRow = (i: number) => setDrafts((p) => p.filter((_, idx) => idx !== i));
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= drafts.length) return;
    const copy = [...drafts];
    [copy[i], copy[j]] = [copy[j], copy[i]];
    setDrafts(copy.map((d, idx) => ({ ...d, sort_order: idx })));
  };

  const handleSave = async () => {
    setSaving(true);
    const valid = drafts.filter((d) => d.text.trim().length > 0);
    const keptIds = valid.filter((d) => d.id).map((d) => d.id!);
    const toDelete = originalIds.filter((id) => !keptIds.includes(id));
    if (toDelete.length > 0) {
      await supabase.from("marquee_texts" as any).delete().in("id", toDelete);
    }
    for (let i = 0; i < valid.length; i++) {
      const d = valid[i];
      const row = { text: d.text.trim(), sort_order: i };
      if (d.id) {
        await supabase.from("marquee_texts" as any).update(row).eq("id", d.id);
      } else {
        await supabase.from("marquee_texts" as any).insert(row);
      }
    }
    setSaving(false);
    refresh();
  };

  return (
    <div className="max-w-2xl">
      <div className="bg-background rounded-2xl p-5 border border-border">
        <p className="text-sm text-muted-foreground mb-4">
          النصوص القصيرة التي تظهر في الشريط المتحرك أسفل الأقسام في الصفحة الرئيسية.
        </p>

        <div className="space-y-2 mb-4">
          {drafts.map((d, i) => (
            <div key={d.id ?? `new-${i}`} className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground w-6 text-center">{i + 1}</span>
              <input
                value={d.text}
                onChange={(e) => updateRow(i, { text: e.target.value })}
                placeholder="نص قصير"
                className="flex-1 h-11 px-4 rounded-xl border border-border bg-background focus:border-gold outline-none text-sm"
              />
              <div className="flex flex-col">
                <button onClick={() => move(i, -1)} disabled={i === 0} className="px-2 text-xs text-muted-foreground hover:text-foreground disabled:opacity-30">▲</button>
                <button onClick={() => move(i, 1)} disabled={i === drafts.length - 1} className="px-2 text-xs text-muted-foreground hover:text-foreground disabled:opacity-30">▼</button>
              </div>
              <button
                onClick={() => removeRow(i)}
                className="p-2 hover:bg-destructive/10 text-destructive rounded-full"
                aria-label="حذف"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
          {drafts.length === 0 && (
            <p className="text-sm text-muted-foreground py-6 text-center">لا توجد نصوص — أضف واحداً للبدء.</p>
          )}
        </div>

        <button
          onClick={addRow}
          className="inline-flex items-center gap-2 px-4 h-10 rounded-full border border-dashed border-border hover:border-gold text-sm"
        >
          <Plus className="h-4 w-4" /> نص جديد
        </button>
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="mt-5 w-full sm:w-auto px-8 h-12 rounded-full bg-foreground text-background disabled:opacity-50"
      >
        {saving ? "جاري الحفظ..." : "حفظ التغييرات"}
      </button>
    </div>
  );
}


// ============= Similar product-name suggestions =============
function normalizeArabic(s: string): string {
  return (s ?? "")
    .toString()
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, "") // diacritics
    .replace(/[إأآا]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/\s+/g, " ")
    .trim();
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const dp = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      dp[j] = a[i - 1] === b[j - 1] ? prev : 1 + Math.min(prev, dp[j], dp[j - 1]);
      prev = tmp;
    }
  }
  return dp[b.length];
}

function similarity(a: string, b: string): number {
  const na = normalizeArabic(a);
  const nb = normalizeArabic(b);
  if (!na || !nb) return 0;
  if (na === nb) return 1;
  if (nb.includes(na) || na.includes(nb)) return 0.95;
  const dist = levenshtein(na, nb);
  const maxLen = Math.max(na.length, nb.length);
  return 1 - dist / maxLen;
}

function SimilarNameHints({
  query,
  currentId,
  products,
  categories,
}: {
  query: string;
  currentId?: string;
  products: Product[];
  categories: Category[];
}) {
  const q = normalizeArabic(query);
  if (q.length < 2) return null;

  const matches = products
    .filter((p) => p.id !== currentId)
    .map((p) => ({ p, score: similarity(query, p.name) }))
    .filter((m) => m.score >= 0.55)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  if (matches.length === 0) return null;

  const exact = matches.find((m) => normalizeArabic(m.p.name) === q);
  const catName = (id: string | null) => categories.find((c) => c.id === id)?.name ?? "—";

  return (
    <div className={`mt-2 rounded-xl border p-3 text-sm ${exact ? "border-destructive/40 bg-destructive/5" : "border-gold/40 bg-gold/5"}`}>
      <p className="text-xs text-muted-foreground mb-2">
        {exact ? "⚠️ يوجد منتج بنفس الاسم:" : "منتجات قريبة من هذا الاسم:"}
      </p>
      <ul className="space-y-1.5">
        {matches.map(({ p, score }) => (
          <li key={p.id} className="flex items-center justify-between gap-2">
            <span className="truncate">
              <span className="text-foreground">{p.name}</span>
              <span className="text-muted-foreground text-xs"> · {catName(p.category_id)}</span>
            </span>
            <span className="shrink-0 text-[10px] text-muted-foreground">{Math.round(score * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
