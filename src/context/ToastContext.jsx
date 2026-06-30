import { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle, AlertCircle, AlertTriangle, Info, X } from "lucide-react";

const ToastContext = createContext(null);

export function useToast() {
  return useContext(ToastContext);
}

function ToastItem({ id, type, message, onClose }) {
  const styles = {
    success: { bg: "bg-green-500/10 border-green-500/30", icon: <CheckCircle size={16} className="text-green-400 shrink-0" />, text: "text-green-300" },
    error: { bg: "bg-red-500/10 border-red-500/30", icon: <AlertCircle size={16} className="text-red-400 shrink-0" />, text: "text-red-300" },
    warning: { bg: "bg-yellow-500/10 border-yellow-500/30", icon: <AlertTriangle size={16} className="text-yellow-400 shrink-0" />, text: "text-yellow-300" },
    info: { bg: "bg-cyan-500/10 border-cyan-500/30", icon: <Info size={16} className="text-cyan-400 shrink-0" />, text: "text-cyan-300" },
  };
  const s = styles[type] || styles.info;

  return (
    <div
      className={`flex items-start gap-3 px-4 py-3 rounded-xl border ${s.bg} backdrop-blur-sm shadow-lg animate-[slideIn_0.3s_ease] max-w-sm w-full`}
    >
      {s.icon}
      <p className={`text-sm font-medium flex-1 ${s.text}`}>{message}</p>
      <button
        onClick={() => onClose(id)}
        className="text-slate-500 hover:text-slate-300 transition-colors ml-2"
      >
        <X size={14} />
      </button>
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const toast = useCallback((message, type = "info", duration = 4000) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
    return id;
  }, []);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const api = {
    success: (msg, dur) => toast(msg, "success", dur),
    error: (msg, dur) => toast(msg, "error", dur),
    warning: (msg, dur) => toast(msg, "warning", dur),
    info: (msg, dur) => toast(msg, "info", dur),
  };

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto">
            <ToastItem {...t} onClose={dismiss} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
