import { useState, useEffect } from "react";
import { Download, X, Smartphone, Sparkles } from "lucide-react";

export default function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    const dismissed = localStorage.getItem("pwa_dismissed");
    if (dismissed) return;

    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowBanner(true);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    setShowBanner(false);
    if (outcome === "dismissed") {
      localStorage.setItem("pwa_dismissed", "1");
    }
  };

  const handleDismiss = () => {
    setShowBanner(false);
    localStorage.setItem("pwa_dismissed", "1");
  };

  if (!showBanner) return null;

  return (
    <div className="fixed bottom-6 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-sm z-[9997] animate-[slideUp_0.4s_ease] no-print">
      <div className="glass-premium border border-slate-700/60 rounded-2xl p-4 shadow-2xl shadow-black/60 flex items-start gap-3">
        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-500/20 flex items-center justify-center shrink-0">
          <Smartphone size={18} className="text-cyan-400" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-0.5">
            <p className="text-white text-sm font-bold">Install ThreadCounty</p>
            <Sparkles size={10} className="text-cyan-400" />
          </div>
          <p className="text-slate-400 text-xs leading-relaxed">
            Add to your home screen for quick access and offline use.
          </p>
          <div className="flex gap-2 mt-3">
            <button
              onClick={handleInstall}
              className="flex items-center gap-1.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-semibold px-3.5 py-1.5 rounded-lg transition-all hover:scale-105 shadow-md shadow-cyan-500/20"
            >
              <Download size={12} /> Install App
            </button>
            <button
              onClick={handleDismiss}
              className="text-slate-500 hover:text-slate-300 text-xs px-3 py-1.5 rounded-lg transition-colors hover:bg-slate-800"
            >
              Not now
            </button>
          </div>
        </div>
        <button
          onClick={handleDismiss}
          className="text-slate-600 hover:text-slate-400 transition-colors shrink-0 mt-0.5"
          aria-label="Dismiss install prompt"
        >
          <X size={15} />
        </button>
      </div>
    </div>
  );
}
