import { createContext, useContext, useState, useCallback, useEffect } from "react";
import { Bell, X, CheckCircle, AlertCircle, Info, Upload } from "lucide-react";

const NotificationContext = createContext(null);

export function useNotifications() {
  return useContext(NotificationContext);
}

const ICONS = {
  success: <CheckCircle size={16} className="text-green-400 shrink-0" />,
  error: <AlertCircle size={16} className="text-red-400 shrink-0" />,
  info: <Info size={16} className="text-cyan-400 shrink-0" />,
  upload: <Upload size={16} className="text-purple-400 shrink-0" />,
};

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("tc_notifications") || "[]");
    } catch {
      return [];
    }
  });

  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    setUnreadCount(notifications.filter((n) => !n.read).length);
    localStorage.setItem("tc_notifications", JSON.stringify(notifications.slice(0, 50)));
  }, [notifications]);

  const addNotification = useCallback((title, body, type = "info") => {
    const n = {
      id: Date.now() + Math.random(),
      title,
      body,
      type,
      time: new Date().toISOString(),
      read: false,
    };
    setNotifications((prev) => [n, ...prev].slice(0, 50));
    return n.id;
  }, []);

  const markRead = useCallback((id) => {
    setNotifications((prev) =>
      id === "all"
        ? prev.map((n) => ({ ...n, read: true }))
        : prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  const removeNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, addNotification, markRead, clearAll, removeNotification, ICONS }}>
      {children}
    </NotificationContext.Provider>
  );
}
