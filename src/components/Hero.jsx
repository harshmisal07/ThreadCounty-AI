import { Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";
import { Sparkles, ArrowRight, Play, Cpu, Shield, Zap } from "lucide-react";

const TRUST_BADGES = [
  { icon: <Cpu size={14} className="text-cyan-400" />, label: "Gemini Vision AI" },
  { icon: <Shield size={14} className="text-green-400" />, label: "Secure & Private" },
  { icon: <Zap size={14} className="text-yellow-400" />, label: "Instant Analysis" },
];

const STATS = [
  { value: "50K+", label: "Analyses Done" },
  { value: "99.2%", label: "Accuracy Rate" },
  { value: "<3s", label: "Analysis Time" },
  { value: "Free", label: "To Start" },
];

export default function Hero() {
  const { t } = useLanguage();

  return (
    <section className="relative overflow-hidden">
      {/* Background gradients */}
      <div className="absolute inset-0 pointer-events-none select-none" aria-hidden="true">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[600px] bg-gradient-radial from-cyan-500/8 via-blue-600/5 to-transparent rounded-full blur-3xl" />
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-600/5 rounded-full blur-3xl" />
        <div className="absolute top-40 right-10 w-64 h-64 bg-cyan-500/6 rounded-full blur-3xl" />
        {/* Animated grid */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(rgba(6,182,212,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(6,182,212,0.5) 1px, transparent 1px)`,
            backgroundSize: "60px 60px",
          }}
        />
      </div>

      <div className="relative max-w-6xl mx-auto px-4 pt-20 pb-16 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-semibold px-4 py-2 rounded-full mb-8 animate-[fadeIn_0.6s_ease] hover:border-cyan-500/40 transition-colors cursor-default">
          <Sparkles size={12} className="animate-pulse" />
          {t("hero_badge")}
          <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse" />
        </div>

        {/* Headline */}
        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black mb-6 leading-[1.08] tracking-tight animate-[slideUp_0.5s_ease]">
          <span className="text-white">{t("hero_title").split(" ").slice(0, 2).join(" ")} </span>
          <br className="hidden sm:block" />
          <span className="gradient-text">{t("hero_title").split(" ").slice(2).join(" ")}</span>
        </h1>

        {/* Subtitle */}
        <p className="text-slate-400 text-lg sm:text-xl max-w-2xl mx-auto mb-10 leading-relaxed animate-[slideUp_0.6s_ease]">
          {t("hero_subtitle")}
        </p>

        {/* CTA buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12 animate-[slideUp_0.7s_ease]">
          <Link
            to="/signup"
            className="group flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold px-8 py-4 rounded-2xl transition-all duration-300 shadow-2xl shadow-cyan-500/30 hover:shadow-cyan-500/50 hover:scale-105 text-base"
          >
            {t("hero_cta")}
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform duration-200" />
          </Link>
          <a
            href="#upload"
            className="group flex items-center gap-2 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/60 hover:border-slate-600 text-white font-semibold px-8 py-4 rounded-2xl transition-all duration-300 hover:scale-105 text-base backdrop-blur-sm"
          >
            <div className="w-6 h-6 rounded-full bg-cyan-500/20 flex items-center justify-center group-hover:bg-cyan-500/30 transition-colors">
              <Play size={10} className="text-cyan-400 ml-0.5" />
            </div>
            {t("hero_cta2")}
          </a>
        </div>

        {/* Trust badges */}
        <div className="flex flex-wrap items-center justify-center gap-4 mb-14 animate-[fadeIn_0.9s_ease]">
          {TRUST_BADGES.map((b) => (
            <div
              key={b.label}
              className="flex items-center gap-1.5 text-slate-500 text-xs bg-slate-900/60 border border-slate-800/60 px-3 py-1.5 rounded-full backdrop-blur-sm"
            >
              {b.icon}
              <span>{b.label}</span>
            </div>
          ))}
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto animate-[fadeIn_1s_ease]">
          {STATS.map((s) => (
            <div
              key={s.label}
              className="glass rounded-2xl p-4 group hover:border-cyan-500/20 transition-all duration-300 card-hover"
            >
              <p className="text-2xl font-black text-white group-hover:text-cyan-300 transition-colors duration-200">{s.value}</p>
              <p className="text-slate-500 text-xs mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Decorative fabric pattern */}
        <div className="mt-16 relative animate-float" aria-hidden="true">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-slate-950 z-10" />
          <div className="max-w-md mx-auto grid grid-cols-8 gap-1 opacity-20">
            {Array.from({ length: 64 }).map((_, i) => (
              <div
                key={i}
                className="aspect-square rounded-sm"
                style={{
                  background: `rgba(${i % 3 === 0 ? "6,182,212" : i % 3 === 1 ? "99,102,241" : "168,85,247"},${0.3 + (i % 5) * 0.1})`,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
