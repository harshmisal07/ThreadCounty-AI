import { Link } from "react-router-dom";
import { Share2, Globe, Code2, Mail, ArrowUpRight, Heart } from "lucide-react";

const LINKS = {
  Product: [
    { label: "Home", to: "/" },
    { label: "Compare", to: "/compare" },
    { label: "Pricing", to: "/pricing" },
    { label: "Dashboard", to: "/dashboard" },
    { label: "FAQ", to: "/faq" },
  ],
  Resources: [
    { label: "Blog", to: "/blog" },
    { label: "Community Forum", to: "/forum" },
    { label: "About Us", to: "/about" },
    { label: "Contact", to: "/contact" },
  ],
  Account: [
    { label: "Login", to: "/login" },
    { label: "Sign Up", to: "/signup" },
    { label: "Profile", to: "/profile" },
    { label: "History", to: "/history" },
    { label: "Admin", to: "/admin" },
  ],
};

const SOCIALS = [
  { icon: <Globe size={15} />, label: "LinkedIn", href: "https://www.linkedin.com/in/harshwardhanmisal" },
  { icon: <Code2 size={15} />, label: "GitHub", href: "https://github.com/harshmisal07" },
  { icon: <Mail size={15} />, label: "Email", href: "mailto:misalharsh07@gmail.com" },
];

export default function Footer() {
  return (
    <footer className="relative border-t border-slate-800/60 bg-slate-950 pt-16 pb-8 px-4 overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/20 to-transparent pointer-events-none" aria-hidden="true" />

      <div className="relative max-w-7xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-14">
          {/* Brand */}
          <div className="col-span-2 md:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4 group w-fit">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/30 group-hover:scale-105 transition-transform">
                <span className="text-white text-xs font-black">TC</span>
              </div>
              <span className="text-xl font-bold text-white group-hover:text-cyan-300 transition-colors">
                Thread<span className="text-cyan-400">County</span>
              </span>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed mb-5 max-w-xs">
              AI-powered fabric analysis platform for designers, manufacturers, and textile researchers worldwide.
            </p>
            <div className="flex gap-2">
              {SOCIALS.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target={s.href.startsWith("mailto") ? undefined : "_blank"}
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-xl glass-light flex items-center justify-center text-slate-400 hover:text-cyan-400 hover:border-cyan-500/30 transition-all duration-200 hover:scale-110"
                  title={s.label}
                  aria-label={s.label}
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Nav columns */}
          {Object.entries(LINKS).map(([section, items]) => (
            <div key={section}>
              <h4 className="font-semibold text-white mb-4 text-sm tracking-wide">{section}</h4>
              <ul className="space-y-2.5">
                {items.map((l) => (
                  <li key={l.to}>
                    <Link
                      to={l.to}
                      className="text-slate-400 text-sm hover:text-cyan-400 transition-colors duration-200 flex items-center gap-1 group w-fit"
                    >
                      {l.label}
                      <ArrowUpRight size={10} className="opacity-0 group-hover:opacity-100 transition-opacity -translate-y-0.5" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Newsletter / CTA strip */}
        <div className="bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-purple-500/10 border border-slate-700/60 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4 mb-10">
          <div>
            <p className="text-white font-bold text-base">Ready to analyze your fabric?</p>
            <p className="text-slate-400 text-sm mt-0.5">Get instant AI analysis — completely free to start.</p>
          </div>
          <Link
            to="/signup"
            className="shrink-0 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold px-6 py-2.5 rounded-xl text-sm transition-all hover:scale-105 shadow-lg shadow-cyan-500/20"
          >
            Get Started Free
          </Link>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-slate-800/60 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-slate-500 text-sm">
            © 2026 ThreadCounty. All Rights Reserved.
          </p>
          <p className="text-slate-600 text-xs flex items-center gap-1.5">
            Built with <Heart size={11} className="text-red-400" /> using React + Vite + Supabase + Gemini AI
          </p>
        </div>
      </div>
    </footer>
  );
}
