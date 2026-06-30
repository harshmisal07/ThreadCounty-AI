import { useState, useEffect } from "react";
import { RefreshCw, X, Sparkles } from "lucide-react";

export default function UpdateDetector() {
  const [updateReady, setUpdateReady] = useState(false);
  const [wb, setWb] = useState(null);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    navigator.serviceWorker.getRegistration().then((reg) => {
      if (!reg) return;

      const checkUpdate = () => { reg.update().catch(() => {}); };
      const interval = setInterval(checkUpdate, 60000);

      reg.addEventListener("updatefound", () => {
        const newWorker = reg.installing;
        if (!newWorker) return;
        newWorker.addEventListener("statechange", () => {
          if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
            setUpdateReady(true);
            setWb(newWorker);
          }
        });
      });

      return () => clearInterval(interval);
    });

    navigator.serviceWorker.addEventListener("controllerchange", () => {
      window.location.reload();
    });
  }, []);

  const handleUpdate = () => {
    if (wb) {
      wb.postMessage({ type: "SKIP_WAITING" });
    } else {
      window.location.reload();
    }
  };

  if (!updateReady) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[9998] animate-[slideUp_0.4s_ease] no-print">
      <div className="flex items-center gap-3 glass-premium border border-cyan-500/30 shadow-2xl shadow-cyan-500/15 rounded-2xl px-5 py-3.5">
        <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center shrink-0 animate-pulse-glow">
          <Sparkles size={15} className="text-cyan-400" />
        </div>
        <div className="mr-2">
          <p className="text-white text-sm font-bold leading-tight">New version available!</p>
          <p className="text-slate-400 text-xs mt-0.5">Refresh to get the latest features.</p>
        </div>
        <button
          onClick={handleUpdate}
          className="flex items-center gap-1.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all duration-200 shrink-0 hover:scale-105 shadow-lg shadow-cyan-500/20"
        >
          <RefreshCw size={12} />
          Update Now
        </button>
        <button
          onClick={() => setUpdateReady(false)}
          className="text-slate-500 hover:text-slate-300 transition-colors shrink-0 p-1"
          aria-label="Dismiss update notification"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
