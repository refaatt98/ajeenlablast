import { Link, useLocation } from "react-router-dom";
import { Home, Settings, ShoppingBag } from "lucide-react";
import { cartStore, useCart } from "@/lib/cart-store";

export function MobileNav() {
  const loc = useLocation();
  const { items } = useCart();
  const count = items.reduce((s, i) => s + i.qty, 0);

  const item = (active: boolean) =>
    `flex flex-col items-center gap-1 text-[10px] px-4 py-1 ${active ? "text-gold" : "text-muted-foreground"}`;

  return (
    <nav className="md:hidden fixed bottom-4 left-4 right-4 z-50 glass border border-border/60 rounded-full px-2 py-2 flex items-center justify-around shadow-[var(--shadow-float)]">
      <Link to="/" className={item(loc.pathname === "/")}>
        <Home className="h-5 w-5" />
        الرئيسية
      </Link>
      <button onClick={() => cartStore.open()} className={item(false) + " relative"}>
        <ShoppingBag className="h-5 w-5" />
        السلة
        {count > 0 && (
          <span className="absolute top-0 right-2 h-4 w-4 rounded-full bg-gold text-[9px] text-foreground flex items-center justify-center">
            {count}
          </span>
        )}
      </button>
      <Link to="/admin" className={item(loc.pathname.startsWith("/admin"))}>
        <Settings className="h-5 w-5" />
        الإدارة
      </Link>
    </nav>
  );
}
