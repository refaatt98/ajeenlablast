import shefraLogo from "@/assets/shefra-logo.png";

export function BuiltByShefra() {
  return (
    <div className="w-full bg-background py-4 flex justify-center" dir="rtl">
      <a
        href="https://shefraps.site/"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex flex-col items-center gap-3 text-xs text-muted-foreground hover:text-foreground transition-colors"
      >
        <span style={{ filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.35))" }}>
          هذا الموقع تم بناؤه بواسطة فريق شيفرة
        </span>
        <span className="inline-flex items-center justify-center rounded-md bg-foreground/90 px-2 py-1 shadow-[0_2px_8px_rgba(0,0,0,0.45)]">
          <img src={shefraLogo} alt="Shefra" className="h-16 w-auto" />
        </span>
      </a>
    </div>
  );
}
