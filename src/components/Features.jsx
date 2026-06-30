import { useLanguage } from "../context/LanguageContext";
import {
  Cpu, BarChart2, FileText, History, Scan, ArrowLeftRight,
  MessageSquare, Globe, Shield, Zap, BookOpen, Users
} from "lucide-react";

const FEATURES = [
  {
    icon: <Cpu size={22} className="text-cyan-400" />,
    title: "Gemini Vision AI",
    desc: "Powered by Google's most advanced vision model for accurate fabric property extraction.",
    accent: "from-cyan-500/10 to-blue-500/10 border-cyan-500/20",
    iconBg: "bg-cyan-500/10",
  },
  {
    icon: <BarChart2 size={22} className="text-purple-400" />,
    title: "Thread Density Analysis",
    desc: "Precisely detect warp and weft counts, TPI, GSM, and structural properties in seconds.",
    accent: "from-purple-500/10 to-pink-500/10 border-purple-500/20",
    iconBg: "bg-purple-500/10",
  },
  {
    icon: <FileText size={22} className="text-green-400" />,
    title: "PDF Reports",
    desc: "Generate professional, branded PDF reports with full analysis data ready to share.",
    accent: "from-green-500/10 to-emerald-500/10 border-green-500/20",
    iconBg: "bg-green-500/10",
  },
  {
    icon: <Scan size={22} className="text-yellow-400" />,
    title: "Label OCR",
    desc: "Extract care instructions, fiber composition, and brand info from fabric labels automatically.",
    accent: "from-yellow-500/10 to-orange-500/10 border-yellow-500/20",
    iconBg: "bg-yellow-500/10",
  },
  {
    icon: <ArrowLeftRight size={22} className="text-pink-400" />,
    title: "Fabric Comparison",
    desc: "Compare two fabrics side-by-side with AI-powered similarity scores and recommendations.",
    accent: "from-pink-500/10 to-rose-500/10 border-pink-500/20",
    iconBg: "bg-pink-500/10",
  },
  {
    icon: <History size={22} className="text-blue-400" />,
    title: "Analysis History",
    desc: "Save, search, and filter all your fabric analyses with full report access anytime.",
    accent: "from-blue-500/10 to-indigo-500/10 border-blue-500/20",
    iconBg: "bg-blue-500/10",
  },
  {
    icon: <MessageSquare size={22} className="text-indigo-400" />,
    title: "AI Chatbot",
    desc: "Get instant textile expertise from our AI assistant — care tips, fiber facts, and more.",
    accent: "from-indigo-500/10 to-violet-500/10 border-indigo-500/20",
    iconBg: "bg-indigo-500/10",
  },
  {
    icon: <Globe size={22} className="text-teal-400" />,
    title: "Multi-language",
    desc: "Full support for English, Hindi, and Marathi — designed for India's textile industry.",
    accent: "from-teal-500/10 to-cyan-500/10 border-teal-500/20",
    iconBg: "bg-teal-500/10",
  },
];

export default function Features() {
  const { t } = useLanguage();

  return (
    <section className="py-24 px-4" id="features">
      <div className="max-w-7xl mx-auto">
        {/* Section header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-semibold px-4 py-1.5 rounded-full mb-4">
            <Zap size={12} /> Platform Features
          </div>
          <h2 className="text-4xl sm:text-5xl font-black mb-4">
            Everything You Need to
            <span className="gradient-text"> Analyze Fabric</span>
          </h2>
          <p className="text-slate-400 text-lg max-w-xl mx-auto">
            From AI-powered image analysis to OCR label reading — ThreadCounty has all the tools professionals need.
          </p>
        </div>

        {/* Features grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className={`group bg-gradient-to-br ${f.accent} border rounded-2xl p-6 transition-all duration-300 card-hover hover:shadow-2xl hover:shadow-black/30`}
            >
              <div className={`w-11 h-11 rounded-xl ${f.iconBg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200`}>
                {f.icon}
              </div>
              <h3 className="text-white font-bold mb-2 text-base">{f.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>

        {/* Bottom CTA strip */}
        <div className="mt-14 grid sm:grid-cols-3 gap-4">
          {[
            { icon: <Shield size={18} className="text-green-400" />, title: "Privacy First", desc: "Images are never stored permanently. Analysis runs in your session only." },
            { icon: <Zap size={18} className="text-yellow-400" />, title: "Lightning Fast", desc: "Get complete fabric analysis results in under 3 seconds." },
            { icon: <Users size={18} className="text-blue-400" />, title: "Community Driven", desc: "Join thousands of textile professionals using ThreadCounty." },
          ].map((b) => (
            <div key={b.title} className="glass rounded-2xl p-5 flex items-start gap-4 card-hover">
              <div className="w-9 h-9 bg-slate-800 rounded-xl flex items-center justify-center shrink-0">{b.icon}</div>
              <div>
                <p className="text-white text-sm font-semibold mb-0.5">{b.title}</p>
                <p className="text-slate-500 text-xs leading-relaxed">{b.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
