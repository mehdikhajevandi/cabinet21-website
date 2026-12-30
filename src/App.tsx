import { LanguageProvider, useLanguage } from "./i18n/LanguageContext";
import AdminInbox from "./components/AdminInbox";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import About from "./components/About";
import Services from "./components/Services";
import Portfolio from "./components/Portfolio";
import Process from "./components/Process";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import FloatingActions from "./components/FloatingActions";
import ScrollProgress from "./components/ScrollProgress";

function CabinetTools() {
  const { lang } = useLanguage();
  const fa = lang === "fa";

  return (
    <section id="tools" className="relative scroll-mt-24 bg-graphite py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="glass-panel relative overflow-hidden rounded-3xl border-[#b8935a]/25 p-6 sm:p-10 lg:p-14">
          <div className="pointer-events-none absolute -end-24 -top-24 h-72 w-72 rounded-full bg-[#b8935a]/10 blur-3xl" />
          <div className="relative grid items-center gap-10 md:grid-cols-[1.25fr_1fr]">
            <div>
              <p className="mb-4 text-sm font-semibold text-gold-light">
                {fa ? "ابزارهای تخصصی کابینت‌سازی" : "Cabinetmaking tools"}
              </p>
              <h2 className="serif-heading mb-4 text-3xl font-semibold text-beige-light sm:text-4xl">
                {fa ? "محاسبه‌گر کرو و خم MDF" : "MDF curve & bend calculator"}
              </h2>
              <p className="mb-6 max-w-xl leading-relaxed text-beige/80">
                {fa
                  ? "برای محاسبه طول ورق صاف، شعاع و زاویه خم و بررسی مترکشی، مقطع و شیارزنی از ابزار آنلاین کابینت ۲۱ استفاده کنید."
                  : "Use Cabinet21’s online tool to calculate flat sheet length, bend radius and angle, and explore measuring, cross-sections and grooving."}
              </p>
              <a
                href="https://mehdikhajevandi.github.io/cabinetapp/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-gradient-to-r from-[#e0bd85] to-[#b8935a] px-6 py-3 font-semibold text-noir shadow-lg shadow-black/30 transition-transform hover:scale-105"
              >
                {fa ? "باز کردن نرم‌افزار" : "Open calculator"}
                <span aria-hidden="true">↗</span>
              </a>
              <p className="mt-4 text-sm text-beige/60">
                {fa ? "نرم‌افزار در تب جدید باز می‌شود." : "Opens in a new tab."}
              </p>
            </div>
            <div className="rounded-2xl border border-gold/30 bg-noir/70 p-6 text-center sm:p-9" aria-hidden="true">
              <svg viewBox="0 0 220 120" className="mx-auto mb-5 w-full max-w-64 text-gold-light" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M25 95V55H85A42 42 0 0 1 127 97H195" strokeWidth="5" strokeLinecap="round" />
                <path d="M85 55V97H127M85 97L115 67" strokeDasharray="5 5" opacity=".55" />
                <path d="M25 26H85M25 21V31M85 21V31M140 78H195M140 73V83M195 73V83" opacity=".6" />
                <text x="102" y="86" fill="currentColor" stroke="none" fontSize="13">R</text>
              </svg>
              <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-beige">
                {(fa ? ["محاسبه", "مترکشی", "مقطع", "شیارزنی"] : ["Calculate", "Measure", "Section", "Grooving"]).map((label) => (
                  <span key={label} className="rounded-full border border-white/10 px-3 py-1.5">{label}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function App() {
  if (window.location.pathname.replace(/\/$/, "") === "/admin") return <AdminInbox />;
  return (
    <LanguageProvider>
      <div className="grain-overlay" />
      <ScrollProgress />
      <div className="relative min-h-screen bg-noir text-beige-light">
        <Navbar />
        <main>
          <Hero />
          <About />
          <Services />
          <CabinetTools />
          <Portfolio />
          <Process />
          <Contact />
        </main>
        <Footer />
        <FloatingActions />
      </div>
    </LanguageProvider>
  );
}
