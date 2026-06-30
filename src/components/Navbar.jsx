import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { supabase } from "../services/supabase";
import { useLanguage } from "../context/LanguageContext";
import { useNotifications } from "../context/NotificationContext";
import {
  Menu, X, LogOut, User, LayoutDashboard, ChevronDown,
  Bell, Globe, BookOpen, Check, Trash2
} from "lucide-react";

const LANG_LABELS = { en: "EN", hi: "हि", mr: "म" };
const LANG_FULL   = { en: "English", hi: "हिन्दी", mr: "मराठी" };

const TYPE_COLORS = {
  success : "text-green-400",
  error   : "text-red-400",
  upload  : "text-purple-400",
  info    : "text-cyan-400",
};

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t, lang, setLanguage } = useLanguage();
  const { notifications, unreadCount, markRead, clearAll, removeNotification } = useNotifications() || {};

  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen]     = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen]   = useState(false);
  const [langOpen, setLangOpen]     = useState(false);
  const [scrolled, setScrolled]     = useState(false);

  const userMenuRef = useRef(null);
  const notifRef    = useRef(null);
  const langRef     = useRef(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => setUser(user));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) =>
      setUser(s?.user || null)
    );
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setUserMenuOpen(false);
      if (notifRef.current    && !notifRef.current.contains(e.target))    setNotifOpen(false);
      if (langRef.current     && !langRef.current.contains(e.target))     setLangOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  const handleBellOpen = () => {
    setNotifOpen((v) => !v);
    if (!notifOpen && unreadCount > 0) markRead?.("all");
  };

  const navLinks = [
    { label: t("home"),    to: "/" },
    { label: t("compare"), to: "/compare" },
    { label: t("blog"),    to: "/blog" },
    { label: t("forum"),   to: "/forum" },
    { label: t("pricing"), to: "/pricing" },
    { label: t("about"),   to: "/about" },
    { label: t("faq"),     to: "/faq" },
    { label: t("contact"), to: "/contact" },
  ];

  const isActive = (to) =>
    to === "/" ? location.pathname === "/" : location.pathname.startsWith(to);

  return (
    <nav className={`sticky top-0 z-50 transition-all duration-300 ${
      scrolled
        ? "bg-slate-950/95 backdrop-blur-xl border-b border-slate-800/80 shadow-lg shadow-black/20"
        : "bg-slate-950/80 backdrop-blur-md border-b border-slate-800/50"
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-3.5 flex justify-between items-center">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group" aria-label="ThreadCounty Home">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/30 group-hover:scale-110 transition-transform duration-200">
            <span className="text-white text-xs font-black">TC</span>
          </div>
          <span className="text-xl font-bold text-white group-hover:text-cyan-300 transition-colors duration-200">
            Thread<span className="text-cyan-400">County</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <ul className="hidden lg:flex items-center gap-1" role="navigation" aria-label="Main navigation">
          {navLinks.map((link) => (
            <li key={link.to}>
              <Link to={link.to} className={`relative px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                isActive(link.to)
                  ? "text-cyan-400 bg-cyan-500/10"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/60"
              }`}>
                {link.label}
                {isActive(link.to) && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 bg-cyan-400 rounded-full" />
                )}
              </Link>
            </li>
          ))}
        </ul>

        {/* Right side controls */}
        <div className="hidden md:flex items-center gap-2">

          {/* Language switcher */}
          <div className="relative" ref={langRef}>
            <button
              onClick={() => setLangOpen((v) => !v)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800/60 hover:bg-slate-700/80 text-slate-300 hover:text-white text-sm font-medium transition-all duration-200"
              aria-label={t("language")} title={t("language")}
            >
              <Globe size={14} />
              <span>{LANG_LABELS[lang]}</span>
              <ChevronDown size={12} className={`transition-transform duration-200 ${langOpen ? "rotate-180" : ""}`} />
            </button>
            {langOpen && (
              <div className="absolute right-0 mt-2 w-36 bg-slate-900/95 backdrop-blur-xl border border-slate-700/80 rounded-xl shadow-2xl overflow-hidden z-50 animate-[slideUp_0.15s_ease]">
                {["en", "hi", "mr"].map((l) => (
                  <button key={l} onClick={() => { setLanguage(l); setLangOpen(false); }}
                    className={`w-full flex items-center justify-between px-4 py-2.5 text-sm transition-colors hover:bg-slate-800 ${lang === l ? "text-cyan-400" : "text-slate-300"}`}
                  >
                    <span>{LANG_FULL[l]}</span>
                    {lang === l && <Check size={12} className="text-cyan-400" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Notifications bell */}
          {user && (
            <div className="relative" ref={notifRef}>
              <button
                onClick={handleBellOpen}
                className="relative p-2.5 rounded-lg bg-slate-800/60 hover:bg-slate-700/80 text-slate-300 hover:text-white transition-all duration-200"
                aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
              >
                <Bell size={16} />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-cyan-400 rounded-full animate-pulse" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-slate-900/95 backdrop-blur-xl border border-slate-700/80 rounded-2xl shadow-2xl z-50 overflow-hidden animate-[slideUp_0.15s_ease]">
                  {/* Header */}
                  <div className="p-4 border-b border-slate-800 flex items-center justify-between">
                    <h3 className="font-bold text-sm text-white flex items-center gap-2">
                      <Bell size={13} className="text-cyan-400" />
                      Notifications
                      {unreadCount > 0 && (
                        <span className="bg-cyan-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">{unreadCount}</span>
                      )}
                    </h3>
                    <div className="flex items-center gap-2">
                      {(notifications?.length > 0) && (
                        <button
                          onClick={() => clearAll?.()}
                          className="text-slate-500 hover:text-red-400 transition-colors text-xs flex items-center gap-1"
                          title="Clear all"
                        >
                          <Trash2 size={11} /> Clear all
                        </button>
                      )}
                      <button onClick={() => setNotifOpen(false)} className="text-slate-500 hover:text-slate-300 transition-colors">
                        <X size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Notification list */}
                  <div className="max-h-80 overflow-y-auto">
                    {!notifications || notifications.length === 0 ? (
                      <div className="text-center py-10">
                        <Bell size={28} className="mx-auto mb-2 text-slate-700" />
                        <p className="text-slate-500 text-sm">No notifications yet</p>
                        <p className="text-slate-700 text-xs mt-0.5">Analyse a fabric to get started</p>
                      </div>
                    ) : (
                      notifications.slice(0, 15).map((n) => (
                        <div
                          key={n.id}
                          className={`group flex items-start gap-3 p-3.5 border-b border-slate-800/60 hover:bg-slate-800/40 transition-colors ${!n.read ? "bg-slate-800/20" : ""}`}
                        >
                          {/* Type dot */}
                          <div className={`mt-1 w-1.5 h-1.5 rounded-full shrink-0 ${n.read ? "bg-slate-700" : "bg-cyan-400"}`} />
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm font-semibold leading-snug ${TYPE_COLORS[n.type] || "text-white"}`}>{n.title}</p>
                            <p className="text-slate-400 text-xs mt-0.5 leading-relaxed line-clamp-2">{n.body}</p>
                            <p className="text-slate-600 text-xs mt-1">
                              {new Date(n.time).toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                            </p>
                          </div>
                          <button
                            onClick={() => removeNotification?.(n.id)}
                            className="opacity-0 group-hover:opacity-100 text-slate-600 hover:text-red-400 transition-all shrink-0 mt-0.5"
                            title="Dismiss"
                            aria-label="Dismiss notification"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Footer */}
                  {notifications && notifications.length > 15 && (
                    <div className="p-3 border-t border-slate-800 text-center">
                      <p className="text-slate-600 text-xs">{notifications.length - 15} older notifications not shown</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Auth / User Menu */}
          {user ? (
            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => setUserMenuOpen((v) => !v)}
                className="flex items-center gap-2 bg-slate-800/60 hover:bg-slate-700/80 transition-all duration-200 px-3 py-2 rounded-xl text-sm font-medium border border-slate-700/60 hover:border-slate-600"
              >
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-xs font-bold text-white shadow-sm">
                  {(user.user_metadata?.display_name || user.email)?.[0]?.toUpperCase()}
                </div>
                <span className="max-w-[100px] truncate text-slate-200">
                  {user.user_metadata?.display_name || user.email?.split("@")[0]}
                </span>
                <ChevronDown size={13} className={`text-slate-400 transition-transform duration-200 ${userMenuOpen ? "rotate-180" : ""}`} />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-52 bg-slate-900/95 backdrop-blur-xl border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden z-50 animate-[slideUp_0.15s_ease]">
                  <div className="p-3 border-b border-slate-800">
                    <p className="text-white text-sm font-semibold truncate">{user.user_metadata?.display_name || user.email?.split("@")[0]}</p>
                    <p className="text-slate-500 text-xs truncate">{user.email}</p>
                  </div>
                  {[
                    { to: "/dashboard", icon: <LayoutDashboard size={14} />, label: t("dashboard") },
                    { to: "/profile",   icon: <User size={14} />,           label: t("profile") },
                    { to: "/history",   icon: <BookOpen size={14} />,       label: t("history") },
                  ].map(({ to, icon, label }) => (
                    <Link key={to} to={to} onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800/70 hover:text-cyan-400 transition-colors">
                      {icon} {label}
                    </Link>
                  ))}
                  <div className="border-t border-slate-800 mt-1" />
                  <button
                    onClick={() => { handleLogout(); setUserMenuOpen(false); }}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                  >
                    <LogOut size={14} /> {t("logout")}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="text-sm font-medium text-slate-300 hover:text-white transition-colors px-3 py-2 rounded-lg hover:bg-slate-800/60">
                {t("login")}
              </Link>
              <Link to="/signup" className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 transition-all duration-300 text-white text-sm font-semibold px-4 py-2 rounded-xl shadow-lg shadow-cyan-500/20 hover:scale-105">
                {t("signup")}
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          onClick={() => setMenuOpen((v) => !v)}
          className="md:hidden p-2.5 rounded-xl bg-slate-800/60 text-slate-300 hover:text-white hover:bg-slate-700/80 transition-all duration-200"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-slate-800/60 bg-slate-950/98 backdrop-blur-xl px-4 py-4 space-y-1 animate-[slideUp_0.2s_ease]">
          {navLinks.map((link) => (
            <Link key={link.to} to={link.to} onClick={() => setMenuOpen(false)}
              className={`block px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive(link.to)
                  ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                  : "text-slate-300 hover:bg-slate-800/70 hover:text-white"
              }`}
            >
              {link.label}
            </Link>
          ))}

          {/* Language mobile */}
          <div className="border-t border-slate-800/60 pt-3 mt-3">
            <p className="text-slate-600 text-xs px-4 mb-2 uppercase tracking-wider">{t("language")}</p>
            <div className="flex gap-2 px-4">
              {["en", "hi", "mr"].map((l) => (
                <button key={l} onClick={() => setLanguage(l)}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${lang === l ? "bg-cyan-500 text-white" : "bg-slate-800 text-slate-400 hover:bg-slate-700"}`}
                >
                  {LANG_LABELS[l]}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-800/60 pt-3 mt-3 space-y-1">
            {user ? (
              <>
                <Link to="/dashboard" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm text-slate-300 hover:bg-slate-800/70 hover:text-white transition-colors">
                  <LayoutDashboard size={16} /> {t("dashboard")}
                </Link>
                <Link to="/profile" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm text-slate-300 hover:bg-slate-800/70 hover:text-white transition-colors">
                  <User size={16} /> {t("profile")}
                </Link>
                <button onClick={() => { handleLogout(); setMenuOpen(false); }}
                  className="w-full flex items-center gap-2 px-4 py-3 rounded-xl text-sm text-red-400 hover:bg-red-500/10 transition-colors">
                  <LogOut size={16} /> {t("logout")}
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMenuOpen(false)} className="block px-4 py-3 rounded-xl text-sm text-slate-300 hover:bg-slate-800/70 transition-colors">
                  {t("login")}
                </Link>
                <Link to="/signup" onClick={() => setMenuOpen(false)} className="block px-4 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-sm font-semibold text-center">
                  {t("signup")}
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
