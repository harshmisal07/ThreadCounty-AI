import { useState, useEffect, useRef, useCallback } from "react";
import { AlertTriangle, X } from "lucide-react";

/**
 * ConfirmModal — modern replacement for window.confirm()
 * Matches the ThreadCounty dark glassmorphism theme.
 */
export function ConfirmModal({ open, title, message, confirmLabel = "Delete", cancelLabel = "Cancel", danger = true, onConfirm, onCancel }) {
  const cancelRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setTimeout(() => cancelRef.current?.focus(), 50);

    const handleKey = (e) => {
      if (e.key === "Escape") onCancel?.();
      if (e.key === "Enter")  onConfirm?.();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onConfirm, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onCancel?.(); }}
    >
      <div
        className="relative bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden"
        style={{ animation: "confirmSlideIn 0.18s ease-out" }}
      >
        <div className={`h-1 w-full ${danger ? "bg-gradient-to-r from-red-500 to-rose-600" : "bg-gradient-to-r from-cyan-500 to-blue-600"}`} />

        <div className="p-6">
          <div className="flex items-start gap-3 mb-4">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${danger ? "bg-red-500/15 border border-red-500/25" : "bg-cyan-500/15 border border-cyan-500/25"}`}>
              <AlertTriangle size={18} className={danger ? "text-red-400" : "text-cyan-400"} />
            </div>
            <div className="flex-1 pt-0.5">
              <h3 className="font-bold text-white text-base leading-tight">
                {title || (danger ? "Confirm Deletion" : "Confirm Action")}
              </h3>
              {message && (
                <p className="text-slate-400 text-sm mt-1.5 leading-relaxed">{message}</p>
              )}
            </div>
            <button
              onClick={onCancel}
              className="p-1 rounded-lg hover:bg-slate-800 text-slate-500 hover:text-slate-300 transition-colors shrink-0"
            >
              <X size={16} />
            </button>
          </div>

          <div className="flex gap-3 mt-5">
            <button
              ref={cancelRef}
              onClick={onCancel}
              className="flex-1 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white text-sm font-semibold transition-all"
            >
              {cancelLabel}
            </button>
            <button
              onClick={onConfirm}
              className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-semibold transition-all ${
                danger
                  ? "bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/20"
                  : "bg-cyan-500 hover:bg-cyan-600 text-white shadow-lg shadow-cyan-500/20"
              }`}
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes confirmSlideIn {
          from { opacity: 0; transform: scale(0.93) translateY(-8px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>
    </div>
  );
}

/**
 * useConfirm — promise-based confirm hook.
 *
 * const { confirm, modalProps } = useConfirm();
 *
 * // In an async handler:
 * const ok = await confirm({ message: "Delete this item?" });
 * if (!ok) return;
 */
export function useConfirm() {
  const [state, setState] = useState({
    open: false,
    title: "",
    message: "",
    confirmLabel: "Confirm",
    cancelLabel: "Cancel",
    danger: true,
    resolve: null,
  });

  const confirm = useCallback(({ title, message, confirmLabel = "Delete", cancelLabel = "Cancel", danger = true } = {}) => {
    return new Promise((resolve) => {
      setState({ open: true, title, message, confirmLabel, cancelLabel, danger, resolve });
    });
  }, []);

  const handleConfirm = useCallback(() => {
    setState((s) => {
      s.resolve?.(true);
      return { ...s, open: false, resolve: null };
    });
  }, []);

  const handleCancel = useCallback(() => {
    setState((s) => {
      s.resolve?.(false);
      return { ...s, open: false, resolve: null };
    });
  }, []);

  const modalProps = {
    open:         state.open,
    title:        state.title,
    message:      state.message,
    confirmLabel: state.confirmLabel,
    cancelLabel:  state.cancelLabel,
    danger:       state.danger,
    onConfirm:    handleConfirm,
    onCancel:     handleCancel,
  };

  return { confirm, modalProps };
}
