import { AnimatePresence, motion } from "framer-motion";
import { X, Minus, Plus, ArrowRight, MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { formatPrice } from "@/lib/utils";
import { cartStore, itemId, useCart, type CartItem } from "@/lib/cart-store";

const WHATSAPP_NUMBER = "972594940004";

type Mode = "delivery" | "pickup";
type Step = "cart" | "checkout";

const FORM_KEY = "ajeen.checkout.v1";
const loadForm = () => {
  if (typeof window === "undefined") return null;
  try { return JSON.parse(window.localStorage.getItem(FORM_KEY) || "null"); } catch { return null; }
};

export function CartPanel() {
  const { items, isOpen } = useCart();
  const saved = loadForm();
  const [step, setStep] = useState<Step>("cart");
  const [mode, setMode] = useState<Mode>(saved?.mode ?? "delivery");
  const [name, setName] = useState(saved?.name ?? "");
  const [phone, setPhone] = useState(saved?.phone ?? "");
  const [address, setAddress] = useState(saved?.address ?? "");
  const [note, setNote] = useState(saved?.note ?? "");

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(FORM_KEY, JSON.stringify({ mode, name, phone, address, note }));
    } catch { /* ignore */ }
  }, [mode, name, phone, address, note]);

  const total = items.reduce((s, i) => s + i.unitPrice * i.qty, 0);

  const buildMessage = () => {
    const SEP = "─────────────────────";
    const lines: string[] = [];
    lines.push("◆ *قائمة الطلب - عجين لاب* ◆");
    lines.push(SEP);
    lines.push("");
    items.forEach((item: CartItem, idx) => {
      const lineTotalNum = item.unitPrice * item.qty;
      const sizeLabel = item.size ? ` (${item.size})` : "";
      const optionLabel = item.option ? ` - ${item.option.name}` : "";
      lines.push(`${idx + 1}- *${item.product.name}*${sizeLabel}${optionLabel}`);
      lines.push(`   • الكمية: ${item.qty} | السعر: ${lineTotalNum.toFixed(0)}₪`);
      if (item.addons.length > 0) {
        lines.push(`   + إضافات: ${item.addons.map((a) => a.name).join("، ")}`);
      }
      lines.push("");
    });
    lines.push(SEP);
    lines.push(`*إجمالي الطلب بدون توصيل:* ${total.toFixed(0)}₪`);
    lines.push(SEP);
    lines.push("*بيانات الزبون*");
    lines.push(SEP);
    lines.push(`• الاسم: ${name.trim()}`);
    lines.push(`• الرقم: ${phone.trim()}`);
    lines.push(`• طريقة التوصيل: ${mode === "delivery" ? "توصيل" : "استلام من المكان"}`);
    if (mode === "delivery") {
      lines.push(`• العنوان: ${address.trim()}`);
    }
    if (note.trim()) {
      lines.push(SEP);
      lines.push(`*ملاحظة:* ${note.trim()}`);
    }
    lines.push("");
    lines.push("شكراً لطلبكم من عجين لاب");
    return lines.join("\n");
  };

  const handleSubmit = () => {
    const missing: string[] = [];
    if (name.trim().length < 2) missing.push("الاسم");
    if (phone.trim().length < 7) missing.push("رقم الهاتف");
    if (mode === "delivery" && address.trim().length < 3) missing.push("العنوان");
    if (missing.length > 0) {
      toast.error("الرجاء تعبئة الحقول", {
        description: missing.join("، "),
        duration: 3500,
      });
      return;
    }
    if (items.length === 0) {
      toast.error("سلتك فارغة");
      return;
    }
    const text = encodeURIComponent(buildMessage());
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
    const win = window.open(url, "_blank");
    if (!win) window.location.href = url;
    cartStore.clear();
    cartStore.close();
    setStep("cart");
    setName(""); setPhone(""); setAddress(""); setNote("");
  };

  const closePanel = () => {
    cartStore.close();
    setTimeout(() => setStep("cart"), 300);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={closePanel}
            className="fixed inset-0 bg-foreground/30 backdrop-blur-sm z-[60]"
          />
          <motion.aside
            initial={{ x: "-100%", opacity: 0.6 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "-100%", opacity: 0.4 }}
            transition={{ type: "spring", stiffness: 320, damping: 36, mass: 0.9 }}
            style={{ transformOrigin: "top left" }}
            className="fixed top-0 left-0 bottom-0 w-full sm:w-[440px] bg-background z-[70] flex flex-col shadow-[30px_0_80px_-20px_rgba(0,0,0,0.25)]"
            dir="rtl"
          >
            <div className="flex items-center justify-between px-6 py-5 border-b border-border">
              <button onClick={closePanel} className="p-2 rounded-full hover:bg-secondary transition-colors">
                <X className="h-5 w-5" />
              </button>
              <div className="text-left">
                <p className="text-[11px] tracking-widest text-muted-foreground">
                  {step === "cart" ? "سلتك" : "الخطوة الأخيرة"}
                </p>
                <h2 className="text-2xl mt-1">
                  {step === "cart" ? "سلة المشتريات" : "تأكيد الطلب"}
                </h2>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <div className="h-20 w-20 rounded-full bg-cream flex items-center justify-center mb-4">
                    <span className="text-3xl">🥐</span>
                  </div>
                  <p className="text-muted-foreground">سلتك فارغة</p>
                  <p className="text-sm text-muted-foreground/70 mt-1">ابدأ باختيار منتجاتك</p>
                </div>
              ) : step === "cart" ? (
                <ul className="space-y-5">
                  <AnimatePresence initial={false}>
                    {items.map((item) => {
                      const key = itemId(item);
                      return (
                        <motion.li
                          key={key}
                          layout
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          className="flex gap-4"
                        >
                          <div className="h-20 w-20 rounded-xl bg-cream overflow-hidden shrink-0">
                            {item.product.image_url && (
                              <img src={item.product.image_url} alt={item.product.name} className="h-full w-full object-cover" loading="lazy" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="truncate">{item.product.name}</p>
                            {item.option && (
                              <p className="text-xs text-accent-foreground mt-0.5">{item.option.name}</p>
                            )}
                            <p className="text-xs text-muted-foreground mt-0.5">
                              المقاس: {item.size} · {formatPrice(item.unitPrice)}
                            </p>
                            {item.addons.length > 0 && (
                              <p className="text-[11px] text-gold/90 mt-0.5 truncate">
                                إضافات: {item.addons.map((a) => a.name).join("، ")}
                              </p>
                            )}
                            <div className="mt-3 inline-flex items-center gap-3 border border-border rounded-full px-1 py-1">
                              <button onClick={() => cartStore.setQty(key, item.qty - 1)} className="h-6 w-6 rounded-full hover:bg-secondary flex items-center justify-center">
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="text-sm w-4 text-center">{item.qty}</span>
                              <button onClick={() => cartStore.setQty(key, item.qty + 1)} className="h-6 w-6 rounded-full hover:bg-secondary flex items-center justify-center">
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                          <p className="text-sm shrink-0">{formatPrice(item.unitPrice * item.qty)}</p>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-5"
                >
                  <button
                    onClick={() => setStep("cart")}
                    className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
                  >
                    <ArrowRight className="h-4 w-4" />
                    الرجوع للسلة
                  </button>

                  <div>
                    <label className="block text-sm mb-2 text-muted-foreground">طريقة التوصيل</label>
                    <div className="grid grid-cols-2 gap-2 bg-cream/60 rounded-2xl p-1.5 border border-border">
                      <button
                        onClick={() => setMode("delivery")}
                        className={`h-11 rounded-xl text-sm transition-all ${mode === "delivery" ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"}`}
                      >
                        ◀ توصيل
                      </button>
                      <button
                        onClick={() => setMode("pickup")}
                        className={`h-11 rounded-xl text-sm transition-all ${mode === "pickup" ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"}`}
                      >
                        ★ استلام من المكان
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm mb-2 text-muted-foreground">الاسم</label>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="أدخل اسمك"
                      maxLength={100}
                      className="w-full h-12 px-4 rounded-xl border border-border bg-background focus:border-gold outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm mb-2 text-muted-foreground">رقم الهاتف</label>
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="مثال: 0594000000"
                      inputMode="tel"
                      maxLength={20}
                      className="w-full h-12 px-4 rounded-xl border border-border bg-background focus:border-gold outline-none"
                    />
                  </div>

                  <AnimatePresence initial={false}>
                    {mode === "delivery" && (
                      <motion.div
                        key="addr"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <label className="block text-sm mb-2 text-muted-foreground">العنوان</label>
                        <textarea
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="المدينة، الحي، الشارع، رقم البيت"
                          rows={3}
                          maxLength={300}
                          className="w-full p-3 rounded-xl border border-border bg-background focus:border-gold outline-none resize-none"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div>
                    <label className="block text-sm mb-2 text-muted-foreground">ملاحظة (اختياري)</label>
                    <textarea
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="أي تفاصيل إضافية تحب نعرفها..."
                      rows={2}
                      maxLength={300}
                      className="w-full p-3 rounded-xl border border-border bg-background focus:border-gold outline-none resize-none"
                    />
                  </div>

                  <div className="bg-cream/60 rounded-2xl p-4 border border-border">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">إجمالي الطلب</span>
                      <span className="text-lg text-gold">{formatPrice(total)}</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground/80 mt-1">
                      {mode === "delivery" ? "لا يشمل رسوم التوصيل" : "بدون رسوم توصيل"}
                    </p>
                  </div>
                </motion.div>
              )}
            </div>

            {items.length > 0 && (
              <div className="px-6 py-5 border-t border-border space-y-4">
                {step === "cart" ? (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">الإجمالي</span>
                      <span className="text-2xl text-gold">{formatPrice(total)}</span>
                    </div>
                    <button
                      onClick={() => setStep("checkout")}
                      className="w-full h-12 rounded-full bg-foreground text-background hover:bg-foreground/90 transition-all hover:gold-glow"
                    >
                      متابعة وتأكيد الطلب
                    </button>
                  </>
                ) : (
                  <button
                    onClick={handleSubmit}
                    className="w-full h-13 py-3 rounded-full bg-[#25D366] text-white inline-flex items-center justify-center gap-3 transition-all hover:opacity-90 cursor-pointer"
                  >
                    <MessageCircle className="h-5 w-5" />
                    إرسال الطلب عبر واتساب
                  </button>
                )}
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
