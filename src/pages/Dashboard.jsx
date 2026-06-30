import { supabase } from "../services/supabase";
import { useNavigate, Link } from "react-router-dom";
import { useState, useEffect, useMemo } from "react";
import { ConfirmModal, useConfirm } from "../components/ConfirmModal";
import { useNotifications } from "../context/NotificationContext";
import {
  User, LogOut, LayoutDashboard, Upload, FileText, HardDrive,
  Brain, Mail, Calendar, History, CircleUser, Bell, Activity,
  TrendingUp, Clock, Image, ChevronRight, X, BarChart2, ArrowLeftRight
} from "lucide-react";
import UploadSection from "../components/UploadSection";
import Results from "../components/Results";

function NotificationPanel({ notifications, onClose, onRemove, onClearAll }) {
  return (
    <div className="absolute right-0 top-12 w-80 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl z-50 overflow-hidden">
      <div className="p-4 border-b border-slate-800 flex items-center justify-between">
        <h3 className="font-bold text-sm flex items-center gap-2">
          <Bell size={13} className="text-cyan-400" />
          Notifications
          {notifications.filter(n => !n.read).length > 0 && (
            <span className="bg-cyan-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">
              {notifications.filter(n => !n.read).length}
            </span>
          )}
        </h3>
        <div className="flex items-center gap-2">
          {notifications.length > 0 && (
            <button onClick={() => onClearAll?.()} className="text-slate-500 hover:text-red-400 text-xs transition-colors">Clear all</button>
          )}
          <button onClick={onClose} className="text-slate-400 hover:text-white"><X size={16} /></button>
        </div>
      </div>
      <div className="max-h-72 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="py-10 text-center">
            <Bell size={28} className="mx-auto mb-2 text-slate-700" />
            <p className="text-slate-500 text-sm">No notifications yet</p>
          </div>
        ) : (
          notifications.slice(0, 15).map((n) => (
            <div key={n.id} className="group flex items-start gap-3 p-3.5 border-b border-slate-800 hover:bg-slate-800/50 transition-colors">
              <div className={`mt-1 w-1.5 h-1.5 rounded-full shrink-0 ${n.read ? "bg-slate-700" : "bg-cyan-400"}`} />
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-medium truncate">{n.title}</p>
                <p className="text-slate-400 text-xs mt-0.5">{n.body}</p>
                <p className="text-slate-600 text-xs mt-1">
                  {new Date(n.time).toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                </p>
              </div>
              <button onClick={() => onRemove?.(n.id)} className="opacity-0 group-hover:opacity-100 text-slate-600 hover:text-red-400 transition-all shrink-0">
                <X size={12} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function MiniBar({ label, value, max, color = "bg-cyan-500" }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="flex items-center gap-3">
      <span className="text-slate-400 text-xs w-20 shrink-0 truncate">{label}</span>
      <div className="flex-1 bg-slate-800 rounded-full h-2">
        <div className={`${color} h-2 rounded-full transition-all duration-700`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-slate-300 text-xs w-6 text-right">{value}</span>
    </div>
  );
}

function GradeDonut({ counts }) {
  const grades = ["A+", "A", "B", "C"];
  const colors = { "A+": "#22c55e", "A": "#3b82f6", "B": "#eab308", "C": "#ef4444" };
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  if (total === 0) return <div className="text-slate-500 text-sm text-center py-6">No data yet</div>;

  let offset = 0;
  const r = 36, cx = 44, cy = 44, stroke = 12;
  const circ = 2 * Math.PI * r;

  const segments = grades.map((g) => {
    const pct = (counts[g] || 0) / total;
    const seg = { grade: g, pct, dasharray: pct * circ, dashoffset: -offset * circ, color: colors[g] };
    offset += pct;
    return seg;
  });

  return (
    <div className="flex items-center gap-6">
      <svg width="88" height="88" className="shrink-0 -rotate-90">
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#1e293b" strokeWidth={stroke} />
        {segments.map((s) => s.pct > 0 && (
          <circle key={s.grade} cx={cx} cy={cy} r={r} fill="none"
            stroke={s.color} strokeWidth={stroke}
            strokeDasharray={`${s.dasharray} ${circ}`}
            strokeDashoffset={s.dashoffset}
            style={{ transition: "stroke-dasharray 0.7s ease" }}
          />
        ))}
      </svg>
      <div className="space-y-1.5">
        {grades.map((g) => (counts[g] || 0) > 0 && (
          <div key={g} className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: colors[g] }} />
            <span className="text-slate-400 text-xs">{g}</span>
            <span className="text-white text-xs font-bold ml-1">{counts[g] || 0}</span>
            <span className="text-slate-600 text-xs">({Math.round(((counts[g] || 0) / total) * 100)}%)</span>
          </div>
        ))}
        <p className="text-slate-600 text-xs mt-1">{total} total</p>
      </div>
    </div>
  );
}

function AnalyticsTab({ history }) {
  const stats = useMemo(() => {
    const gradeCounts = { "A+": 0, "A": 0, "B": 0, "C": 0 };
    const fabricCounts = {};
    const patternCounts = {};
    const byDay = {};

    history.forEach((h) => {
      const score = parseInt(h.score) || 0;
      const grade = score >= 90 ? "A+" : score >= 80 ? "A" : score >= 70 ? "B" : "C";
      gradeCounts[grade] = (gradeCounts[grade] || 0) + 1;

      const ft = h.fabric_type || "Unknown";
      fabricCounts[ft] = (fabricCounts[ft] || 0) + 1;

      const pt = h.pattern || "Unknown";
      patternCounts[pt] = (patternCounts[pt] || 0) + 1;

      const day = new Date(h.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" });
      byDay[day] = (byDay[day] || 0) + 1;
    });

    const scores = history.map((h) => parseInt(h.score) || 0).filter(Boolean);
    const avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

    const topFabrics = Object.entries(fabricCounts).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const topPatterns = Object.entries(patternCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);

    const last7 = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const label = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      return { label, count: byDay[label] || 0 };
    });

    return { gradeCounts, topFabrics, topPatterns, avgScore, last7 };
  }, [history]);

  const maxFabric = stats.topFabrics[0]?.[1] || 1;
  const maxPattern = stats.topPatterns[0]?.[1] || 1;
  const maxDay = Math.max(...stats.last7.map((d) => d.count), 1);

  return (
    <div className="space-y-6">
      {history.length === 0 ? (
        <div className="bg-slate-900 rounded-2xl p-12 border border-slate-800 text-center">
          <BarChart2 size={48} className="mx-auto mb-4 text-slate-600" />
          <h3 className="text-xl font-bold mb-2">No analytics yet</h3>
          <p className="text-slate-400 text-sm">Upload and analyze fabrics to see your analytics here.</p>
        </div>
      ) : (
        <>
          {/* Summary row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Total Analyses", value: history.length, color: "text-cyan-400", bg: "border-cyan-500/30" },
              { label: "Avg Quality Score", value: `${stats.avgScore}/100`, color: "text-green-400", bg: "border-green-500/30" },
              { label: "Top Fabric", value: stats.topFabrics[0]?.[0] || "—", color: "text-purple-400", bg: "border-purple-500/30" },
              { label: "Top Pattern", value: stats.topPatterns[0]?.[0] || "—", color: "text-yellow-400", bg: "border-yellow-500/30" },
            ].map((s) => (
              <div key={s.label} className={`bg-slate-900 rounded-xl p-4 border ${s.bg}`}>
                <p className="text-slate-400 text-xs mb-1">{s.label}</p>
                <p className={`font-bold text-lg ${s.color} truncate`}>{s.value}</p>
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Grade distribution */}
            <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800">
              <h3 className="font-bold mb-4 flex items-center gap-2 text-sm">
                <span className="w-2 h-2 bg-green-400 rounded-full" /> Grade Distribution
              </h3>
              <GradeDonut counts={stats.gradeCounts} />
            </div>

            {/* Upload trend */}
            <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800">
              <h3 className="font-bold mb-4 flex items-center gap-2 text-sm">
                <span className="w-2 h-2 bg-cyan-400 rounded-full" /> Last 7 Days
              </h3>
              <div className="flex items-end gap-2 h-28">
                {stats.last7.map((d) => (
                  <div key={d.label} className="flex-1 flex flex-col items-center gap-1">
                    <span className="text-slate-400 text-xs">{d.count || ""}</span>
                    <div className="w-full flex flex-col justify-end" style={{ height: "72px" }}>
                      <div
                        className="bg-gradient-to-t from-cyan-500 to-blue-400 rounded-t-sm transition-all duration-700 min-h-[4px]"
                        style={{ height: `${Math.round((d.count / maxDay) * 72)}px` }}
                      />
                    </div>
                    <span className="text-slate-600 text-[10px] truncate w-full text-center">{d.label.split(" ")[1]}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Fabric types */}
            <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800">
              <h3 className="font-bold mb-4 flex items-center gap-2 text-sm">
                <span className="w-2 h-2 bg-purple-400 rounded-full" /> Top Fabric Types
              </h3>
              <div className="space-y-2.5">
                {stats.topFabrics.map(([name, count]) => (
                  <MiniBar key={name} label={name} value={count} max={maxFabric} color="bg-purple-500" />
                ))}
              </div>
            </div>

            {/* Weave patterns */}
            <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800">
              <h3 className="font-bold mb-4 flex items-center gap-2 text-sm">
                <span className="w-2 h-2 bg-yellow-400 rounded-full" /> Weave Patterns
              </h3>
              <div className="space-y-2.5">
                {stats.topPatterns.map(([name, count]) => (
                  <MiniBar key={name} label={name} value={count} max={maxPattern} color="bg-yellow-500" />
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function Dashboard() {
  const navigate = useNavigate();
  const { confirm, modalProps } = useConfirm();
  const { notifications: ctxNotifications, unreadCount, markRead, clearAll, removeNotification } = useNotifications() || {};
  const [user, setUser] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [storageUsed, setStorageUsed] = useState(0);
  const [avgScore, setAvgScore] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [activeSection, setActiveSection] = useState("overview");
  const [uploadResult, setUploadResult] = useState(null);

  const STORAGE_LIMIT_MB = 500;
  const storagePercent = Math.min(100, Math.round((storageUsed / STORAGE_LIMIT_MB) * 100));
  const storageColor =
    storagePercent >= 85 ? "bg-red-500" :
    storagePercent >= 60 ? "bg-yellow-500" :
    "bg-cyan-500";

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { navigate("/login"); return; }
      setUser(user);
      await loadHistory(user.id);
      setLoading(false);
    };
    init();
  }, [navigate]);

  const loadHistory = async (userId) => {
    const uid = userId || user?.id;
    if (!uid) return;
    const { data, error } = await supabase
      .from("upload_history")
      .select("*")
      .eq("user_id", uid)
      .order("created_at", { ascending: false });

    if (!error && data) {
      setHistory(data);
      const scores = data.filter((d) => d.score).map((d) => parseInt(d.score) || 0);
      setAvgScore(scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0);
      setStorageUsed(((data.length * 180 * 1024) / (1024 * 1024)).toFixed(1));
    }
  };

  const handleDelete = async (item) => {
    const ok = await confirm({ message: "This upload and its image will be removed permanently.", confirmLabel: "Delete", danger: true });
    if (!ok) return;
    await supabase.from("upload_history").delete().eq("id", item.id);
    const fileName = item.image_url.split("/").pop();
    await supabase.storage.from("images").remove([fileName]);
    await loadHistory();
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  const dashboardUpload = async (file, result) => {
    const { data: { user: currentUser } } = await supabase.auth.getUser();
    if (!currentUser) return;
    const fileName = `${Date.now()}-${file.name}`;
    const { error } = await supabase.storage.from("images").upload(fileName, file);
    if (error) return;
    const { data } = supabase.storage.from("images").getPublicUrl(fileName);
    await supabase.from("upload_history").insert([{
      user_id: currentUser.id,
      file_name: fileName,
      image_url: data.publicUrl,
      fabric_type: result.fabricType,
      density: result.density,
      pattern: result.pattern,
      score: result.score,
      status: result.status,
    }]);
    await loadHistory(currentUser.id);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-cyan-400 text-xl animate-pulse">Loading dashboard…</div>
      </div>
    );
  }

  const recentReports = history.slice(0, 3);

  const TABS = [
    { id: "overview", label: "Overview", icon: <LayoutDashboard size={14} /> },
    { id: "upload", label: "Upload", icon: <Upload size={14} /> },
    { id: "history", label: "History", icon: <History size={14} /> },
    { id: "analytics", label: "Analytics", icon: <BarChart2 size={14} /> },
  ];

  return (
    <>
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-slate-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="text-xl font-bold text-cyan-400">ThreadCounty</Link>
          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                onClick={() => { setShowNotifications(!showNotifications); if (!showNotifications && unreadCount > 0) markRead?.("all"); }}
                className="relative p-2 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors"
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-cyan-400 rounded-full animate-pulse" />
                )}
              </button>
              {showNotifications && (
                <NotificationPanel notifications={ctxNotifications || []} onClose={() => setShowNotifications(false)} onRemove={removeNotification} onClearAll={clearAll} />
              )}
            </div>
            <Link to="/profile" className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 transition-all px-3 py-2 rounded-lg text-sm">
              <div className="w-6 h-6 rounded-full bg-cyan-500 flex items-center justify-center text-xs font-bold">
                {user?.email?.[0]?.toUpperCase()}
              </div>
              <span className="hidden sm:block text-sm truncate max-w-[120px]">
                {user?.user_metadata?.display_name || user?.email?.split("@")[0]}
              </span>
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 transition-all px-3 py-2 rounded-lg text-sm"
            >
              <LogOut size={16} />
              <span className="hidden sm:block">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Welcome */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <LayoutDashboard className="text-cyan-400" size={32} />
            Dashboard
          </h1>
          <p className="text-slate-400 mt-1">
            Welcome back, <span className="text-cyan-400">{user?.user_metadata?.display_name || user?.email?.split("@")[0]}</span>!
          </p>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 hover:border-cyan-500/40 transition-all hover:scale-105">
            <Upload className="text-cyan-400 mb-3" size={28} />
            <p className="text-slate-400 text-sm">Total Uploads</p>
            <p className="text-3xl font-bold mt-1">{history.length}</p>
          </div>
          <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 hover:border-green-500/40 transition-all hover:scale-105">
            <FileText className="text-green-400 mb-3" size={28} />
            <p className="text-slate-400 text-sm">Reports</p>
            <p className="text-3xl font-bold mt-1">{history.length}</p>
          </div>
          <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 hover:border-yellow-500/40 transition-all hover:scale-105">
            <HardDrive className="text-yellow-400 mb-3" size={28} />
            <p className="text-slate-400 text-sm">Storage Used</p>
            <p className="text-3xl font-bold mt-1">{storageUsed} <span className="text-lg">MB</span></p>
            <div className="mt-3 w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
              <div
                className={`${storageColor} h-1.5 rounded-full transition-all duration-1000`}
                style={{ width: `${storagePercent}%` }}
              />
            </div>
            <p className="text-slate-600 text-xs mt-1">{storagePercent}% of {STORAGE_LIMIT_MB} MB</p>
          </div>
          <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 hover:border-pink-500/40 transition-all hover:scale-105">
            <Brain className="text-pink-400 mb-3" size={28} />
            <p className="text-slate-400 text-sm">Avg Quality</p>
            <p className="text-3xl font-bold mt-1">{avgScore}<span className="text-lg">/100</span></p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveSection(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                activeSection === tab.id ? "bg-cyan-500 text-white" : "bg-slate-800 text-slate-400 hover:bg-slate-700"
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* Overview */}
        {activeSection === "overview" && (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* User Info */}
            <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <User size={18} className="text-cyan-400" /> User Information
              </h2>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Mail size={16} className="text-cyan-400 shrink-0" />
                  <span className="text-slate-300 text-sm truncate">{user?.email}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar size={16} className="text-green-400 shrink-0" />
                  <span className="text-slate-300 text-sm">Joined: {user?.created_at ? new Date(user.created_at).toLocaleDateString() : "Today"}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-green-400 text-sm">🟢</span>
                  <span className="text-slate-300 text-sm">Status: Active</span>
                </div>
                <div className="flex items-center gap-3">
                  <TrendingUp size={16} className="text-purple-400 shrink-0" />
                  <span className="text-slate-300 text-sm">Plan: Free</span>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-800">
                <Link to="/profile" className="flex items-center gap-2 text-cyan-400 text-sm hover:underline">
                  <CircleUser size={14} /> Edit Profile
                </Link>
              </div>
            </div>

            {/* Activity Timeline */}
            <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Activity size={18} className="text-purple-400" /> Activity Timeline
              </h2>
              {history.length === 0 ? (
                <div className="text-center py-6">
                  <Clock size={32} className="mx-auto mb-2 text-slate-600" />
                  <p className="text-slate-500 text-sm">No activity yet</p>
                </div>
              ) : (
                <div className="space-y-3 relative">
                  <div className="absolute left-2.5 top-0 bottom-0 w-px bg-slate-700" />
                  {history.slice(0, 5).map((item) => (
                    <div key={item.id} className="flex gap-4 items-start pl-1">
                      <div className="relative z-10 w-5 h-5 rounded-full bg-cyan-500/20 border-2 border-cyan-500 shrink-0 mt-0.5" />
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-xs font-medium truncate">{item.file_name}</p>
                        <p className="text-slate-500 text-xs">{new Date(item.created_at).toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {history.length > 5 && (
                <Link to="/history" className="flex items-center gap-1 text-cyan-400 text-xs mt-3 hover:underline">
                  View all <ChevronRight size={12} />
                </Link>
              )}
            </div>

            {/* Recent Reports */}
            <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <FileText size={18} className="text-green-400" /> Recent Reports
              </h2>
              {recentReports.length === 0 ? (
                <div className="text-center py-6">
                  <FileText size={32} className="mx-auto mb-2 text-slate-600" />
                  <p className="text-slate-500 text-sm">No reports yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentReports.map((item) => {
                    const score = parseInt(item.score) || 0;
                    const grade = score >= 90 ? "A+" : score >= 80 ? "A" : score >= 70 ? "B" : "C";
                    const gradeColor = grade === "A+" ? "text-green-400" : grade === "A" ? "text-blue-400" : "text-yellow-400";
                    return (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 bg-slate-800 rounded-xl p-3 cursor-pointer hover:bg-slate-700 transition-colors"
                        onClick={() => navigate("/results", { state: { result: { fabricType: item.fabric_type, density: item.density, pattern: item.pattern, score: item.score, status: item.status } } })}
                      >
                        <img src={item.image_url} alt={item.file_name} className="w-10 h-10 rounded-lg object-cover shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-white text-xs font-medium truncate">{item.file_name}</p>
                          <p className="text-slate-500 text-xs">{item.fabric_type}</p>
                        </div>
                        <span className={`text-xs font-bold ${gradeColor}`}>{grade}</span>
                      </div>
                    );
                  })}
                </div>
              )}
              <Link to="/history" className="flex items-center gap-1 text-cyan-400 text-xs mt-3 hover:underline">
                View all history <ChevronRight size={12} />
              </Link>
            </div>

            {/* Quick Actions */}
            <div className="lg:col-span-3 bg-slate-900 rounded-2xl p-6 border border-slate-800">
              <h2 className="text-lg font-bold mb-4">⚡ Quick Actions</h2>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <button
                  onClick={() => setActiveSection("upload")}
                  className="flex flex-col items-center gap-2 bg-cyan-500 hover:bg-cyan-600 transition-all duration-300 rounded-xl p-4 font-semibold text-sm cursor-pointer"
                >
                  <Upload size={22} /> Upload Image
                </button>
                <Link to="/history" className="flex flex-col items-center gap-2 bg-green-500 hover:bg-green-600 transition-all duration-300 rounded-xl p-4 font-semibold text-sm text-white text-center">
                  <History size={22} /> View History
                </Link>
                <Link to="/compare" className="flex flex-col items-center gap-2 bg-purple-500 hover:bg-purple-600 transition-all duration-300 rounded-xl p-4 font-semibold text-sm text-white text-center">
                  <ArrowLeftRight size={22} /> Compare
                </Link>
                <Link to="/profile" className="flex flex-col items-center gap-2 bg-slate-700 hover:bg-slate-600 transition-all duration-300 rounded-xl p-4 font-semibold text-sm text-white text-center">
                  <CircleUser size={22} /> Profile
                </Link>
                <Link to="/pricing" className="flex flex-col items-center gap-2 bg-yellow-500 hover:bg-yellow-600 transition-all duration-300 rounded-xl p-4 font-semibold text-sm text-white text-center">
                  <TrendingUp size={22} /> Upgrade
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Upload */}
        {activeSection === "upload" && (
          <div>
            <UploadSection setResult={setUploadResult} resultsRef={{ current: null }} dashboardUpload={dashboardUpload} />
            {uploadResult && <div className="mt-6"><Results result={uploadResult} /></div>}
          </div>
        )}

        {/* History */}
        {activeSection === "history" && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">Upload History ({history.length})</h2>
              <Link to="/history" className="text-cyan-400 text-sm hover:underline flex items-center gap-1">
                Full history <ChevronRight size={14} />
              </Link>
            </div>
            {history.length === 0 ? (
              <div className="bg-slate-900 rounded-2xl p-12 border border-slate-800 text-center">
                <Image size={48} className="mx-auto mb-4 text-slate-600" />
                <h3 className="text-xl font-bold mb-2">No uploads yet</h3>
                <p className="text-slate-400 text-sm mb-4">Upload your first fabric image to start analysis.</p>
                <button onClick={() => setActiveSection("upload")} className="bg-cyan-500 hover:bg-cyan-600 px-6 py-3 rounded-lg font-semibold transition-all">
                  Upload Image
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {history.map((item) => (
                  <div key={item.id} className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden hover:border-cyan-500/40 transition-all duration-300">
                    <img src={item.image_url} alt={item.file_name} className="w-full h-40 object-cover" />
                    <div className="p-4">
                      <h3 className="font-bold text-sm truncate">{item.file_name}</h3>
                      <p className="text-slate-500 text-xs mt-1">{new Date(item.created_at).toLocaleString()}</p>
                      <div className="flex gap-2 mt-3">
                        <button onClick={() => window.open(item.image_url)} className="flex-1 bg-slate-800 hover:bg-slate-700 py-2 rounded-lg text-xs cursor-pointer transition-colors">👁 View</button>
                        <button onClick={() => navigate("/results", { state: { result: { fabricType: item.fabric_type, density: item.density, pattern: item.pattern, score: item.score, status: item.status } } })} className="flex-1 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 py-2 rounded-lg text-xs cursor-pointer transition-colors">🤖 Report</button>
                        <button onClick={() => handleDelete(item)} className="bg-red-500/20 hover:bg-red-500/30 text-red-400 py-2 px-3 rounded-lg text-xs cursor-pointer transition-colors">🗑</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Analytics */}
        {activeSection === "analytics" && <AnalyticsTab history={history} />}
      </div>
    </div>
    <ConfirmModal {...modalProps} />
    </>
  );
}

export default Dashboard;
