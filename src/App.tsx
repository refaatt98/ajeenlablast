import { Routes, Route, Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { BuiltByShefra } from "@/components/BuiltByShefra";
import { CartPanel } from "@/components/CartPanel";
import { Toaster } from "@/components/ui/sonner";
import { IntroVideo } from "@/components/IntroVideo";
import Home from "@/pages/Home";
import CategoryPage from "@/pages/Category";
import ProductPage from "@/pages/Product";

import CheckoutPage from "@/pages/Checkout";
import AdminPage from "@/pages/Admin";

function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4" dir="rtl">
      <div className="max-w-md text-center">
        <h1 className="text-7xl text-gold">404</h1>
        <h2 className="mt-4 text-xl">الصفحة غير موجودة</h2>
        <div className="mt-8">
          <Link to="/" className="inline-flex items-center justify-center rounded-full bg-gold px-6 h-12 text-foreground">
            العودة للرئيسية
          </Link>
        </div>
      </div>
    </div>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <IntroVideo />
      <Nav />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/category/:id" element={<CategoryPage />} />
          <Route path="/product/:id" element={<ProductPage />} />
          
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <BuiltByShefra />
      <Footer />
      <CartPanel />
      <Toaster position="top-center" richColors closeButton />
    </>
  );
}
