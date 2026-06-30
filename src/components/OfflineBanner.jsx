import { useState, useEffect } from "react";
import { WifiOff, Wifi, X } from "lucide-react";

export default function OfflineBanner() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [wasOffline, setWasOffline] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const onOnline = () => {
      setIsOnline(true);
      setWasOffline(true);
      setDismissed(false);
      setTimeout(() => setWasOffline(false), 4000);
    };
    const onOffline = () => {
      setIsOnline(false);
      setWasOffline(false);
      setDismissed(false);
    };
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  if ((isOnline && !wasOffline) || dismissed) return null;

  return (
    <div
      className={`fixed top-0 left-0 right-0 z-[10000] transition-all duration-300 animate-[slideDown_0.3s_ease] ${
        isOnline
          ? "bg-green-500/90 backdrop-blur-md"
          : "bg-red-500/90 backdrop-blur-md"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center justify-center gap-2.5">
        <div className={`w-5 h-5 rounded-full flex items-center justify-center ${isOnline ? "bg-green-400/30" : "bg-red-400/30"}`}>
          {isOnline ? <Wifi size={12} className="text-white" /> : <WifiOff size={12} className="text-white" />}
        </div>
        <span className="text-white text-xs font-semibold">
          {isOnline
            ? "Back online! Your connection has been restored."
            : "You are offline. Some features may be unavailable."}
        </span>
        <button
          onClick={() => setDismissed(true)}
          className="absolute right-4 text-white/70 hover:text-white transition-colors"
          aria-label="Dismiss"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
