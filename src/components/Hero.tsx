import { useLanguage } from "../i18n/LanguageContext";

export default function Hero() {
  const { t, lang } = useLanguage();
  const fa = lang === "fa";
  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <section id="home" className="relative flex min-h-[min(860px,100svh)] w-full items-center overflow-hidden bg-noir pb-20 pt-36 sm:pb-24">
      <img src="/images/cabinet21-ivory-wide.webp" alt={fa ? "رندر آشپزخانه نئوکلاسیک کابینت ۲۱" : "Cabinet21 neoclassical kitchen visualization"} className="absolute inset-0 h-full w-full object-cover object-center" fetchPriority="high" />
      <div className="absolute inset-0 bg-gradient-to-t from-noir via-black/45 to-black/60" />
      <div className="absolute inset-0 bg-black/20" />
      <div className="relative mx-auto w-full max-w-7xl px-6 lg:px-10">
        <div className="max-w-3xl rounded-3xl border border-white/10 bg-noir/75 p-7 shadow-2xl sm:p-12 lg:p-14">
          <p className="mb-6 flex items-center gap-3 text-sm font-semibold text-gold-light"><span className="h-px w-10 bg-gold" />{t.hero.eyebrow}</p>
          <h1 className="serif-heading mb-6 text-4xl font-bold leading-[1.55] text-beige-light sm:text-5xl lg:text-6xl">
            {fa ? "آشپزخانه رویایی‌تان را قبل از اجرا ببینید" : "See your dream kitchen before it's built"}
          </h1>
          <p className="mb-9 max-w-2xl text-base leading-loose text-beige sm:text-lg">
            {fa ? "طراحی کابینت، کمد و دکوراسیون داخلی با رندر واقعی؛ از روی عکس و ابعاد فضای شما، به‌صورت آنلاین در سراسر ایران." : "Bespoke cabinet, wardrobe and interior design with realistic renders from your photos and dimensions, available online throughout Iran."}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button onClick={() => scrollTo("contact")} className="min-h-12 rounded-full bg-gradient-to-r from-gold-light to-gold px-7 py-3 font-semibold text-noir transition-colors hover:bg-gold-light cursor-pointer">{t.hero.ctaSecondary}</button>
            <button onClick={() => scrollTo("portfolio")} className="min-h-12 rounded-full border border-white/30 px-7 py-3 text-sm font-semibold text-beige-light transition-colors hover:bg-white/10 cursor-pointer">{t.hero.ctaPrimary}</button>
          </div>
          <div className="mt-9 flex flex-wrap gap-x-6 gap-y-2 border-t border-white/10 pt-5 text-xs text-beige/75 sm:text-sm">
            <span>{fa ? "رندر سه‌بعدی" : "3D visualization"}</span>
            <span>{fa ? "مدرن و نئوکلاسیک" : "Modern & neoclassical"}</span>
            <span>{fa ? "مشاوره آنلاین" : "Online consultation"}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
