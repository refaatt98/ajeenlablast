import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import { cartStore, useCart } from "@/lib/cart-store";
import { LiveSearch, MobileSearchButton } from "@/components/LiveSearch";
import logo from "@/assets/ajeen-logo.png";

export function Nav() {
  const { items } = useCart();
  const count = items.reduce((s, i) => s + i.qty, 0);

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] as const }}
      className="fixed top-0 left-0 right-0 z-50 glass border-b border-border/40"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-5 lg:px-8 h-20 flex items-center gap-3 sm:gap-4">
        <Link to="/" className="flex items-center gap-3 shrink-0">
          <img src={logo} alt="عجين لاب" className="h-10 sm:h-12 w-auto" />
        </Link>

        <div className="flex-1 flex justify-center min-w-0">
          <LiveSearch />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <MobileSearchButton />

          <button
            onClick={() => cartStore.open()}
            className="relative p-2.5 sm:p-3 rounded-full hover:bg-secondary transition-colors"
            aria-label="فتح السلة"
          >
            <ShoppingBag className="h-5 w-5" />
            {count > 0 && (
              <motion.span
                key={count}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-0.5 -right-0.5 h-5 w-5 rounded-full bg-gold text-[11px] text-foreground flex items-center justify-center"
              >
                {count}
              </motion.span>
            )}
          </button>
        </div>
      </div>
    </motion.header>
  );
}
