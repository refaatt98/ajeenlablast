import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Search, X, Loader2 } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { normalizeProduct, minProductPrice, type Product } from "@/lib/data";

const norm = (s: string) =>
  s.toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[إأآا]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .trim();

function useProductsCache() {
  const [all, setAll] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const { data } = await supabase
        .from("products")
        .select("*")
        .order("sort_order")
        .order("created_at");
      if (!cancelled) {
        setAll((data ?? []).map(normalizeProduct));
        setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);
  return { all, loading };
}

function filterProducts(all: Product[], query: string) {
  const q = norm(query);
  if (!q) return [] as Product[];
  return all
    .filter((p) => `${norm(p.name)} ${norm(p.description ?? "")}`.includes(q))
    .slice(0, 12);
}

/** Desktop: inline search bar inside navbar. Hidden on mobile. */
export function LiveSearch() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const { all, loading } = useProductsCache();

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const results = useMemo(() => filterProducts(all, query), [all, query]);
  useEffect(() => { setActive(0); }, [query]);

  const onKey = (e: React.KeyboardEvent) => {
    if (!open || results.length === 0) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => (a + 1) % results.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => (a - 1 + results.length) % results.length); }
    else if (e.key === "Escape") setOpen(false);
  };

  return (
    <div ref={wrapRef} className="hidden md:block relative w-full max-w-xl mx-auto">
      <div className={`relative flex items-center h-11 rounded-full border transition-all bg-secondary/60 backdrop-blur-md ${
        open ? "border-primary shadow-[0_20px_60px_-20px_rgba(214,164,69,0.55)]" : "border-primary/20"
      }`}>
        <Search className="absolute right-4 h-4 w-4 text-primary pointer-events-none" />
        <input
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKey}
          placeholder="ابحث… بيتزا، مناقيش، حلويات"
          className="w-full h-full bg-transparent pr-12 pl-12 text-sm text-secondary-foreground placeholder:text-muted-foreground focus:outline-none"
          aria-label="بحث"
        />
        {query ? (
          <button
            onClick={() => { setQuery(""); }}
            className="absolute left-3 inline-flex h-7 w-7 items-center justify-center rounded-full bg-background/60 text-muted-foreground hover:text-foreground hover:bg-background transition"
            aria-label="مسح"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : loading ? (
          <Loader2 className="absolute left-4 h-4 w-4 text-muted-foreground animate-spin" />
        ) : null}
      </div>

      <AnimatePresence>
        {open && query && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="absolute left-0 right-0 top-full mt-3 z-40 rounded-3xl border border-primary/20 bg-background/95 backdrop-blur-xl shadow-[0_30px_80px_-20px_rgba(0,0,0,0.25)] overflow-hidden"
          >
            <ResultList
              results={results}
              query={query}
              active={active}
              onHover={setActive}
              onPick={() => { setOpen(false); setQuery(""); }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Mobile: search icon button that opens a full-screen overlay. Hidden on desktop. */
export function MobileSearchButton() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const { all, loading } = useProductsCache();
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => filterProducts(all, query), [all, query]);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => inputRef.current?.focus(), 60);
    return () => { document.body.style.overflow = ""; clearTimeout(t); };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-full bg-secondary/70 border border-primary/20 text-primary transition hover:bg-secondary"
        aria-label="فتح البحث"
      >
        <Search className="h-4.5 w-4.5" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="md:hidden fixed inset-0 z-[100] bg-background"
            dir="rtl"
          >
            <div className="flex items-center gap-2 px-4 h-16 border-b border-border/50 bg-background/95 backdrop-blur-md">
              <button
                onClick={() => setOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground hover:bg-secondary transition shrink-0"
                aria-label="إغلاق"
              >
                <X className="h-5 w-5" />
              </button>
              <div className="relative flex-1 flex items-center h-11 rounded-full border border-primary/30 bg-secondary/60">
                <Search className="absolute right-4 h-4 w-4 text-primary pointer-events-none" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="ابحث… بيتزا، مناقيش"
                  className="w-full h-full bg-transparent pr-12 pl-4 text-base text-secondary-foreground placeholder:text-muted-foreground focus:outline-none"
                  aria-label="بحث"
                />
              </div>
            </div>

            <div className="overflow-y-auto h-[calc(100dvh-4rem)] pb-8">
              {!query ? (
                <div className="px-6 py-12 text-center text-sm text-muted-foreground">
                  ابدأ الكتابة لرؤية النتائج…
                </div>
              ) : loading ? (
                <div className="flex items-center justify-center py-12 text-muted-foreground">
                  <Loader2 className="h-5 w-5 animate-spin" />
                </div>
              ) : (
                <ResultList
                  results={results}
                  query={query}
                  active={-1}
                  onHover={() => {}}
                  onPick={() => { setOpen(false); setQuery(""); }}
                  large
                />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function ResultList({
  results,
  query,
  active,
  onHover,
  onPick,
  large = false,
}: {
  results: Product[];
  query: string;
  active: number;
  onHover: (i: number) => void;
  onPick: () => void;
  large?: boolean;
}) {
  if (results.length === 0) {
    return (
      <div className="px-6 py-10 text-center text-sm text-muted-foreground">
        لا توجد نتائج لـ <span className="text-primary">«{query}»</span>
      </div>
    );
  }
  return (
    <ul className={large ? "py-2" : "max-h-[60vh] overflow-y-auto py-2"}>
      {results.map((p, i) => (
        <li key={p.id}>
          <Link
            to={`/product/${p.id}`}
            onClick={onPick}
            onMouseEnter={() => onHover(i)}
            className={`flex items-center gap-4 px-4 py-3 transition-colors ${
              i === active ? "bg-secondary/30" : "hover:bg-secondary/20 active:bg-secondary/30"
            }`}
          >
            <div className={`relative shrink-0 rounded-2xl overflow-hidden bg-cream border border-primary/15 ${large ? "h-16 w-16" : "h-14 w-14"}`}>
              {p.image_url ? (
                <img src={p.image_url} alt={p.name} className="absolute inset-0 h-full w-full object-cover" />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-2xl">🍞</div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-base text-secondary-foreground">
                <Highlight text={p.name} query={query} />
              </p>
              {p.description && (
                <p className="truncate text-xs text-muted-foreground mt-0.5">
                  {p.description}
                </p>
              )}
            </div>
            <span className="shrink-0 text-sm text-primary">{formatPrice(minProductPrice(p))}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Highlight({ text, query }: { text: string; query: string }) {
  const q = norm(query);
  if (!q) return <>{text}</>;
  const i = norm(text).indexOf(q);
  if (i === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="bg-primary/25 text-primary rounded px-0.5">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}
