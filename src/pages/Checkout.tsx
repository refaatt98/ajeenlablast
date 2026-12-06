import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { ArrowRight, MessageCircle } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { cartStore, useCart, type CartItem } from "@/lib/cart-store";

const WHATSAPP_NUMBER = "972594940004";

type Mode = "delivery" | "pickup";

export default function CheckoutPage() {
  const { items } = useCart();
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("delivery");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    document.title = "إتمام الطلب | عجين لاب";
  }, []);

  const total = items.reduce((s, i) => s + i.unitPrice * i.qty, 0);

  if (items.length === 0) {
    return (
      <div className="pt-32 pb-20 min-h-screen text-center" dir="rtl">
        <h1 className="text-3xl mb-3">سلتك فارغة</h1>
        <p className="text-muted-foreground mb-6">أضف منتجات قبل المتابعة</p>
        <Link to="/" className="inline-flex items-center gap-2 rounded-full bg-gold px-6 h-12 text-foreground">
          العودة للرئيسية
        </Link>
      </div>
    );
  }

  const buildMessage = () => {
    const lines: string[] = [];
    lines.push("*طلب جديد - عجين لاب*");
    lines.push("");
    lines.push(`*نوع الطلب:* ${mode === "delivery" ? "توصيل" : "استلام"}`);
    if (name.trim()) lines.push(`*الاسم:* ${name.trim()}`);
    if (phone.trim()) lines.push(`*رقم الجوال:* ${phone.trim()}`);
    if (mode === "delivery" && address.trim()) lines.push(`*العنوان:* ${address.trim()}`);
    if (notes.trim()) lines.push(`*ملاحظات:* ${notes.trim()}`);
    lines.push("");
    lines.push("*تفاصيل الطلب:*");
    items.forEach((item: CartItem, idx) => {
      const lineTotalNum = item.unitPrice * item.qty;
      const lineTotal = lineTotalNum > 0 ? `₪${lineTotalNum.toFixed(2)}` : "مجاني";
      lines.push(
        `${idx + 1}. ${item.product.name} - مقاس ${item.size} × ${item.qty} = ${lineTotal}`,
      );
      if (item.addons.length > 0) {
        lines.push(`   إضافات: ${item.addons.map((a) => a.name).join("، ")}`);
      }
    });
    lines.push("");
    lines.push(`*الإجمالي: ${total > 0 ? `₪${total.toFixed(2)}` : "مجاني"}*`);
    return lines.join("\n");
  };

  const handleSubmit = () => {
    const text = encodeURIComponent(buildMessage());
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
    window.open(url, "_blank");
    cartStore.clear();
    setTimeout(() => navigate("/"), 400);
  };

  return (
    <div className="pt-28 pb-16 min-h-screen bg-cream/30" dir="rtl">
      <div className="mx-auto max-w-2xl px-5 sm:px-8">
        <button onClick={() => history.back()} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowRight className="h-4 w-4" />
          الرجوع للسلة
        </button>

        <h1 className="text-4xl sm:text-5xl mb-2">سلة المشتريات</h1>
        <p className="text-muted-foreground mb-8">الخطوة الثانية · تأكيد الطلب</p>

        <div className="inline-flex bg-background rounded-full p-1 border border-border mb-8">
          <button
            onClick={() => setMode("delivery")}
            className={`px-6 h-11 rounded-full text-sm transition-all ${mode === "delivery" ? "bg-gold text-foreground" : "text-muted-foreground"}`}
          >
            توصيل
          </button>
          <button
            onClick={() => setMode("pickup")}
            className={`px-6 h-11 rounded-full text-sm transition-all ${mode === "pickup" ? "bg-gold text-foreground" : "text-muted-foreground"}`}
          >
            استلام من المحل
          </button>
        </div>

        <section className="bg-background rounded-3xl p-6 border border-border mb-6">
          <h2 className="text-xl mb-5">بيانات التواصل</h2>
          <div className="space-y-4">
            {mode === "delivery" && (
              <div>
                <label className="block text-sm mb-2 text-muted-foreground">العنوان</label>
                <input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="أدخل العنوان"
                  className="w-full h-12 px-4 rounded-xl border border-border bg-background focus:border-gold outline-none"
                  maxLength={300}
                />
              </div>
            )}
            <div>
              <label className="block text-sm mb-2 text-muted-foreground">الاسم</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="أدخل الاسم"
                className="w-full h-12 px-4 rounded-xl border border-border bg-background focus:border-gold outline-none"
                maxLength={100}
              />
            </div>
            <div>
              <label className="block text-sm mb-2 text-muted-foreground">رقم الجوال</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="أدخل رقم الجوال"
                inputMode="tel"
                className="w-full h-12 px-4 rounded-xl border border-border bg-background focus:border-gold outline-none"
                maxLength={20}
              />
            </div>
            <div>
              <label className="block text-sm mb-2 text-muted-foreground">ملاحظات إضافية للطلب</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder="اختياري"
                className="w-full p-3 rounded-xl border border-border bg-background focus:border-gold outline-none resize-none"
                maxLength={500}
              />
            </div>
          </div>
        </section>

        <section className="bg-background rounded-3xl p-6 border border-border mb-6">
          <h2 className="text-xl mb-5">تفاصيل الطلب</h2>
          <ul className="space-y-3 mb-5">
            {items.map((item) => (
              <li key={`${item.product.id}-${item.size}-${item.addons.map((a) => a.id).join("|")}`} className="flex items-start justify-between text-sm">
                <div className="min-w-0 flex-1">
                  <p className="truncate">{item.product.name}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    مقاس {item.size} × {item.qty}
                  </p>
                  {item.addons.length > 0 && (
                    <p className="text-[11px] text-gold/90 mt-0.5">
                      إضافات: {item.addons.map((a) => a.name).join("، ")}
                    </p>
                  )}
                </div>
                <span className="shrink-0">{formatPrice(item.unitPrice * item.qty)}</span>
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between border-t border-border pt-4">
            <span className="text-sm text-muted-foreground">الطلب</span>
            <span>{formatPrice(total)}</span>
          </div>
          <div className="flex items-center justify-between mt-2">
            <span className="text-sm">الإجمالي</span>
            <span className="text-2xl text-gold">{formatPrice(total)}</span>
          </div>
        </section>

        <button
          onClick={handleSubmit}
          className="w-full h-14 rounded-full bg-[#25D366] text-white inline-flex items-center justify-center gap-3 transition-all disabled:opacity-50 hover:opacity-90"
        >
          <MessageCircle className="h-5 w-5" />
          إرسال الطلب عبر واتساب
        </button>
      </div>
    </div>
  );
}
