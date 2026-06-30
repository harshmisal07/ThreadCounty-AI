import { useEffect, useState, useRef } from "react";
import { TrendingUp, Users, Clock, Star } from "lucide-react";

const STATS = [
  { value: 50000, suffix: "+", label: "Fabric Analyses", icon: <TrendingUp size={20} className="text-cyan-400" />, color: "text-cyan-400" },
  { value: 5000, suffix: "+", label: "Active Users", icon: <Users size={20} className="text-purple-400" />, color: "text-purple-400" },
  { value: 99.2, suffix: "%", label: "Accuracy Rate", icon: <Star size={20} className="text-yellow-400" />, color: "text-yellow-400", decimal: 1 },
  { value: 2.8, suffix: "s", label: "Avg. Analysis Time", icon: <Clock size={20} className="text-green-400" />, color: "text-green-400", decimal: 1 },
];

function useCountUp(target, duration = 1500, enabled = false, decimal = 0) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    let start = null;
    const step = (ts) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(parseFloat((eased * target).toFixed(decimal)));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [enabled, target, duration, decimal]);
  return count;
}

function StatCard({ stat, enabled }) {
  const count = useCountUp(stat.value, 1800, enabled, stat.decimal || 0);

  return (
    <div className="group relative glass rounded-2xl p-8 text-center card-hover overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-transparent to-slate-900/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      <div className="relative">
        <div className="w-12 h-12 bg-slate-800/80 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-200">
          {stat.icon}
        </div>
        <p className={`text-4xl font-black mb-1.5 ${stat.color}`}>
          {enabled ? `${count}${stat.suffix}` : `0${stat.suffix}`}
        </p>
        <p className="text-slate-400 text-sm font-medium">{stat.label}</p>
      </div>
    </div>
  );
}

export default function Stats() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); observer.disconnect(); } },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="py-20 px-4 relative overflow-hidden" ref={ref}>
      {/* Background elements */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="absolute left-1/4 top-1/2 -translate-y-1/2 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl" />
        <div className="absolute right-1/4 top-1/2 -translate-y-1/2 w-80 h-80 bg-purple-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-slate-500 text-xs font-semibold uppercase tracking-widest mb-2">By the Numbers</p>
          <h2 className="text-4xl font-black">
            Trusted by Textile <span className="gradient-text">Professionals</span>
          </h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {STATS.map((s) => (
            <StatCard key={s.label} stat={s} enabled={visible} />
          ))}
        </div>
      </div>
    </section>
  );
}
