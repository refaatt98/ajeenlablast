import { Facebook, Instagram, MapPin, Phone, Music2 } from "lucide-react";
import logo from "@/assets/ajeen-logo.png";

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.198-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.095 3.2 5.076 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.247-.694.247-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413"/>
    </svg>
  );
}

const SOCIALS = [
  { label: "فيسبوك", href: "https://www.facebook.com/ajeen.labPS", Icon: Facebook, color: "#1877F2" },
  { label: "إنستغرام", href: "https://www.instagram.com/ajeen.lab", Icon: Instagram, color: "#E4405F" },
  { label: "تيك توك", href: "https://www.tiktok.com/@ajeen.lab", Icon: Music2, color: "#000000" },
  { label: "واتساب", href: "https://wa.me/972594940004", Icon: WhatsAppIcon, color: "#25D366" },
];

export function Footer() {
  return (
    <footer className="relative mt-24 bg-gradient-to-b from-foreground to-[oklch(0.12_0.005_60)] text-background overflow-hidden">
      {/* decorative blobs */}
      <div className="pointer-events-none absolute -top-40 -right-40 w-96 h-96 rounded-full bg-primary/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />

      <div className="relative mx-auto max-w-7xl px-6 lg:px-10 py-16">
        <div className="grid md:grid-cols-3 gap-12 md:gap-8 text-center md:text-right">
          {/* Brand */}
          <div className="flex flex-col items-center md:items-start gap-4">
            <img src={logo} alt="عجين لاب" className="h-16 w-auto drop-shadow-[0_10px_30px_rgba(214,164,69,0.4)]" />
            <h3 className="text-2xl text-shimmer">عجين لاب</h3>
            <p className="text-sm text-background/70 max-w-xs leading-relaxed">
              مخبوزات حرفية تُصنع بعناية وحب — منذ ٢٠٢١
            </p>
          </div>

          {/* Contact */}
          <div className="flex flex-col items-center md:items-end gap-3 md:text-right">
            <h4 className="text-xs text-primary mb-2 self-center md:self-start">تواصل معنا</h4>

            <a
              href="https://maps.google.com/?q=نابلس+رفيديا+برج+رفيديا"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-3 text-sm text-background/85 hover:text-primary transition-colors w-full max-w-xs"
            >
              <span className="shrink-0 inline-flex h-10 w-10 items-center justify-center rounded-full bg-background/5 border border-background/10 group-hover:border-primary group-hover:bg-primary/10 transition-all">
                <MapPin className="h-4 w-4" />
              </span>
              <span className="leading-relaxed">
                نابلس — رفيديا<br />
                الشارع الرئيسي، بجانب برج رفيديا
              </span>
            </a>

            <a
              href="tel:+970594940004"
              className="group grid grid-cols-[auto_1fr] items-center gap-3 text-sm text-background/85 hover:text-primary transition-colors w-full max-w-xs"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-background/5 border border-background/10 group-hover:border-primary group-hover:bg-primary/10 transition-all">
                <Phone className="h-4 w-4" />
              </span>
              <span dir="ltr" className="text-right">0594940004</span>
            </a>

            <a
              href="https://wa.me/972594940004"
              target="_blank"
              rel="noopener noreferrer"
              className="group grid grid-cols-[auto_1fr] items-center gap-3 text-sm text-background/85 hover:text-[#25D366] transition-colors w-full max-w-xs"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-background/5 border border-background/10 group-hover:border-[#25D366] group-hover:bg-[#25D366]/15 transition-all">
                <WhatsAppIcon className="h-4 w-4" />
              </span>
              <span dir="ltr" className="text-right">+972 59 494 0004</span>
            </a>
          </div>

          {/* Socials */}
          <div className="flex flex-col items-center md:items-start gap-4">
            <h4 className="text-xs text-primary mb-2">تابعنا</h4>
            <div className="flex flex-wrap justify-center md:justify-start gap-3">
              {SOCIALS.map(({ label, href, Icon, color }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="group relative h-12 w-12 inline-flex items-center justify-center rounded-2xl bg-background/5 border border-background/10 overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-primary/60"
                  style={{ ["--social-color" as never]: color }}
                >
                  <span
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{ background: `radial-gradient(circle at center, ${color}55, transparent 70%)` }}
                  />
                  <Icon className="relative h-5 w-5 text-background/80 transition-all duration-300 group-hover:scale-110" style={{ color: "currentColor" }} />
                  <span
                    className="absolute inset-0 rounded-2xl ring-0 group-hover:ring-2 transition-all duration-300"
                    style={{ ["--tw-ring-color" as never]: color, boxShadow: `0 0 0 0 ${color}` }}
                  />
                </a>
              ))}
            </div>
            <p className="text-xs text-background/50 mt-2 leading-relaxed">
              تابعنا على وسائل التواصل لآخر العروض والإصدارات الجديدة
            </p>
          </div>
        </div>

        {/* Divider + bottom bar */}
        <div className="mt-12 pt-6 border-t border-background/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-background/55">
          <p>© {new Date().getFullYear()} عجين لاب — جميع الحقوق محفوظة</p>
          <p className="inline-flex items-center gap-2">
            <span className="h-1 w-1 rounded-full bg-primary" />
            صُنع بحب في فلسطين
            <span className="h-1 w-1 rounded-full bg-primary" />
          </p>
        </div>
      </div>
    </footer>
  );
}
