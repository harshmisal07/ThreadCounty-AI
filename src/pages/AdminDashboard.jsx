import { useState, useEffect, useMemo } from "react";
import { ConfirmModal, useConfirm } from "../components/ConfirmModal";
import { supabase } from "../services/supabase";
import { useNavigate, Link } from "react-router-dom";
import {
  Users, Image, BarChart2, Shield, Trash2, Eye, ArrowLeft,
  TrendingUp, Upload, Activity, AlertTriangle, Mail, Search,
  ChevronLeft, ChevronRight, CheckCircle, Clock, MessageSquare,
  UserCog, Crown, UserX, RefreshCw, Download
} from "lucide-react";

const ADMIN_EMAILS = ["misalharsh07@gmail.com", "admin@threadcounty.ai"];
const PAGE_SIZE    = 10;

// Persist role overrides in localStorage (client-side role management)
const ROLES_KEY = "tc_admin_roles";
function loadRoles() {
  try { return JSON.parse(localStorage.getItem(ROLES_KEY) || "{}"); } catch { return {}; }
}
function saveRoles(roles) {
  localStorage.setItem(ROLES_KEY, JSON.stringify(roles));
}

function StatCard({ icon, label, value, color, sub }) {
  return (
    <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 hover:border-slate-600 transition-all duration-300 hover:scale-[1.02]">
      <div className={`w-12 h-12 rounded-xl bg-${color}-500/20 flex items-center justify-center mb-4`}>
        {icon}
      </div>
      <p className="text-slate-400 text-sm">{label}</p>
      <p className="text-3xl font-bold mt-1">{value}</p>
      {sub && <p className="text-slate-500 text-xs mt-1">{sub}</p>}
    </div>
  );
}

const ROLE_BADGE = {
  admin:     { label: "Admin",     cls: "bg-purple-500/20 text-purple-400 border-purple-500/30" },
  moderator: { label: "Moderator", cls: "bg-blue-500/20 text-blue-400 border-blue-500/30" },
  user:      { label: "User",      cls: "bg-slate-700 text-slate-400 border-slate-600/50" },
  banned:    { label: "Banned",    cls: "bg-red-500/20 text-red-400 border-red-500/30" },
};

function RoleBadge({ role }) {
  const r = ROLE_BADGE[role] || ROLE_BADGE.user;
  return (
    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${r.cls}`}>
      {r.label}
    </span>
  );
}

function AdminDashboard() {
  const navigate = useNavigate();
  const { confirm, modalProps } = useConfirm();

  const [loading,  setLoading]  = useState(true);
  const [isAdmin,  setIsAdmin]  = useState(false);
  const [stats,    setStats]    = useState({ totalUploads: 0, totalUsers: 0, todayUploads: 0, avgScore: 0 });
  const [uploads,  setUploads]  = useState([]);
  const [messages, setMessages] = useState([]);
  const [activeTab, setActiveTab] = useState("overview");

  const [uploadSearch, setUploadSearch] = useState("");
  const [uploadPage,   setUploadPage]   = useState(1);
  const [msgSearch,    setMsgSearch]    = useState("");
  const [msgPage,      setMsgPage]      = useState(1);

  // ── Users / Role Management state ─────────────────────────────────────────
  const [userSearch,   setUserSearch]   = useState("");
  const [userPage,     setUserPage]     = useState(1);
  const [roles, setRoles]               = useState(loadRoles);
  const [roleFilter,   setRoleFilter]   = useState("all");
  const [roleLoading,  setRoleLoading]  = useState(null); // userId being changed

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { navigate("/login"); return; }

      if (!ADMIN_EMAILS.includes(user.email)) {
        setIsAdmin(false); setLoading(false); return;
      }
      setIsAdmin(true);

      const [uploadsRes, msgsRes] = await Promise.all([
        supabase.from("upload_history").select("*").order("created_at", { ascending: false }),
        supabase.from("contact_messages").select("*").order("created_at", { ascending: false }),
      ]);

      const allUploads  = uploadsRes.data || [];
      const allMessages = msgsRes.data    || [];

      const today       = new Date().toDateString();
      const todayCount  = allUploads.filter(u => new Date(u.created_at).toDateString() === today).length;
      const scores      = allUploads.filter(u => u.score).map(u => parseInt(u.score) || 0);
      const avgScore    = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
      const userIds     = [...new Set(allUploads.map(u => u.user_id))];

      setStats({ totalUploads: allUploads.length, totalUsers: userIds.length, todayUploads: todayCount, avgScore });
      setUploads(allUploads);
      setMessages(allMessages);
      setLoading(false);
    };
    init();
  }, [navigate]);

  // ── Derived user list from uploads ────────────────────────────────────────
  const userList = useMemo(() => {
    const map = {};
    for (const u of uploads) {
      const id = u.user_id;
      if (!map[id]) {
        map[id] = { id, uploadCount: 0, lastActive: u.created_at, scores: [], fabricTypes: new Set() };
      }
      map[id].uploadCount++;
      if (u.score) map[id].scores.push(parseInt(u.score) || 0);
      if (u.fabric_type) map[id].fabricTypes.add(u.fabric_type);
      if (new Date(u.created_at) > new Date(map[id].lastActive)) {
        map[id].lastActive = u.created_at;
      }
    }
    return Object.values(map).map(u => ({
      ...u,
      avgScore: u.scores.length
        ? Math.round(u.scores.reduce((a, b) => a + b, 0) / u.scores.length)
        : 0,
      fabricTypes: [...u.fabricTypes],
      role: roles[u.id] || (ADMIN_EMAILS.some(e => u.id?.includes(e.split("@")[0])) ? "admin" : "user"),
    })).sort((a, b) => new Date(b.lastActive) - new Date(a.lastActive));
  }, [uploads, roles]);

  const filteredUsers = useMemo(() => {
    let list = userList;
    if (roleFilter !== "all") list = list.filter(u => u.role === roleFilter);
    if (userSearch.trim()) {
      const q = userSearch.toLowerCase();
      list = list.filter(u => u.id?.toLowerCase().includes(q) || u.fabricTypes.some(f => f.toLowerCase().includes(q)));
    }
    return list;
  }, [userList, roleFilter, userSearch]);

  const totalUserPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const pagedUsers     = filteredUsers.slice((userPage - 1) * PAGE_SIZE, userPage * PAGE_SIZE);

  const changeRole = async (userId, newRole) => {
    setRoleLoading(userId);
    await new Promise(r => setTimeout(r, 300)); // simulate async
    const updated = { ...roles, [userId]: newRole };
    setRoles(updated);
    saveRoles(updated);
    setRoleLoading(null);
  };

  const exportUserCSV = () => {
    const header = "User ID,Uploads,Avg Score,Top Fabric,Last Active,Role";
    const rows   = userList.map(u =>
      `${u.id},${u.uploadCount},${u.avgScore},${u.fabricTypes[0] || ""},${new Date(u.lastActive).toLocaleDateString()},${u.role}`
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv" });
    const url  = URL.createObjectURL(blob);
    const a    = Object.assign(document.createElement("a"), { href: url, download: "threadcounty-users.csv" });
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // ── Filters & pagination ──────────────────────────────────────────────────
  const deleteUpload = async (item) => {
    const ok = await confirm({ message: "This upload and its image will be removed permanently.", confirmLabel: "Delete", danger: true });
    if (!ok) return;
    await supabase.from("upload_history").delete().eq("id", item.id);
    try {
      const fileName = item.image_url?.split("/").pop();
      if (fileName) await supabase.storage.from("images").remove([fileName]);
    } catch {}
    setUploads(prev => prev.filter(u => u.id !== item.id));
    setStats(prev => ({ ...prev, totalUploads: prev.totalUploads - 1 }));
  };

  const deleteMessage = async (id) => {
    const ok = await confirm({ message: "This contact message will be removed permanently.", confirmLabel: "Delete", danger: true });
    if (!ok) return;
    await supabase.from("contact_messages").delete().eq("id", id);
    setMessages(prev => prev.filter(m => m.id !== id));
  };

  const markMessageRead = async (id) => {
    await supabase.from("contact_messages").update({ status: "read" }).eq("id", id);
    setMessages(prev => prev.map(m => m.id === id ? { ...m, status: "read" } : m));
  };

  const fabricTypeCounts = uploads.reduce((acc, item) => {
    const t = item.fabric_type || "Unknown";
    acc[t] = (acc[t] || 0) + 1;
    return acc;
  }, {});
  const topFabrics = Object.entries(fabricTypeCounts).sort((a, b) => b[1] - a[1]).slice(0, 6);

  const filteredUploads  = uploads.filter(u =>
    u.file_name?.toLowerCase().includes(uploadSearch.toLowerCase()) ||
    u.fabric_type?.toLowerCase().includes(uploadSearch.toLowerCase())
  );
  const totalUploadPages = Math.max(1, Math.ceil(filteredUploads.length / PAGE_SIZE));
  const pagedUploads     = filteredUploads.slice((uploadPage - 1) * PAGE_SIZE, uploadPage * PAGE_SIZE);

  const filteredMsgs   = messages.filter(m =>
    m.name?.toLowerCase().includes(msgSearch.toLowerCase()) ||
    m.email?.toLowerCase().includes(msgSearch.toLowerCase()) ||
    m.subject?.toLowerCase().includes(msgSearch.toLowerCase())
  );
  const totalMsgPages  = Math.max(1, Math.ceil(filteredMsgs.length / PAGE_SIZE));
  const pagedMsgs      = filteredMsgs.slice((msgPage - 1) * PAGE_SIZE, msgPage * PAGE_SIZE);
  const unreadCount    = messages.filter(m => m.status === "unread").length;

  // ── Loading / Access denied ───────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Loading admin dashboard…</p>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white px-4">
        <div className="w-24 h-24 bg-red-500/20 rounded-full flex items-center justify-center mb-6">
          <AlertTriangle className="text-red-400" size={48} />
        </div>
        <h1 className="text-3xl font-bold mb-2">Access Denied</h1>
        <p className="text-slate-400 mb-2">You do not have permission to access the admin dashboard.</p>
        <p className="text-slate-600 text-sm mb-8">This area is restricted to authorised administrators only.</p>
        <Link to="/dashboard" className="bg-cyan-500 hover:bg-cyan-600 px-6 py-3 rounded-xl font-semibold transition-all duration-300">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const tabs = [
    { id: "overview",  label: "Overview",                             icon: <BarChart2 size={16} /> },
    { id: "users",     label: `Users (${userList.length})`,           icon: <UserCog size={16} /> },
    { id: "uploads",   label: `Uploads (${uploads.length})`,          icon: <Image size={16} /> },
    { id: "messages",  label: `Messages${unreadCount > 0 ? ` (${unreadCount} new)` : ""}`, icon: <MessageSquare size={16} /> },
    { id: "analytics", label: "Analytics",                            icon: <TrendingUp size={16} /> },
  ];

  return (
    <>
    <div className="min-h-screen bg-slate-950 text-white px-4 py-10">
      <div className="max-w-7xl mx-auto">
        <Link to="/dashboard" className="flex items-center gap-2 text-slate-400 hover:text-cyan-400 transition-colors mb-6 text-sm w-fit">
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>

        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
            <Shield className="text-purple-400" size={24} />
          </div>
          <div>
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            <p className="text-slate-400 text-sm">Platform management & analytics — Harshwardhan Misal</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-8 flex-wrap">
          {tabs.map((tab) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 cursor-pointer ${
                activeTab === tab.id ? "bg-cyan-500 text-white shadow-lg shadow-cyan-500/20" : "bg-slate-800 text-slate-400 hover:bg-slate-700"
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* ── OVERVIEW ──────────────────────────────────────────────────────── */}
        {activeTab === "overview" && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <StatCard icon={<Upload className="text-cyan-400" size={22} />}   label="Total Uploads"    value={stats.totalUploads} color="cyan"   sub="All time" />
              <StatCard icon={<Users className="text-green-400" size={22} />}   label="Unique Users"     value={stats.totalUsers}   color="green"  sub="Active users" />
              <StatCard icon={<Activity className="text-yellow-400" size={22} />} label="Today's Uploads" value={stats.todayUploads} color="yellow" sub="Last 24 hours" />
              <StatCard icon={<Mail className="text-pink-400" size={22} />}     label="Contact Messages" value={messages.length}    color="pink"   sub={`${unreadCount} unread`} />
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800">
                <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <Image size={18} className="text-cyan-400" /> Recent Uploads
                </h2>
                <div className="space-y-3">
                  {uploads.slice(0, 5).map((item) => (
                    <div key={item.id} className="flex items-center gap-3 bg-slate-800 rounded-xl p-3">
                      {item.image_url ? (
                        <img src={item.image_url} alt={item.file_name} className="w-10 h-10 rounded-lg object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-slate-700 flex items-center justify-center">
                          <Image size={16} className="text-slate-500" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-medium truncate">{item.file_name}</p>
                        <p className="text-slate-500 text-xs">{item.fabric_type || "Unknown"} — Score: {item.score || "N/A"}</p>
                      </div>
                      <span className="text-slate-500 text-xs shrink-0">{new Date(item.created_at).toLocaleDateString()}</span>
                    </div>
                  ))}
                  {uploads.length === 0 && <p className="text-slate-500 text-sm text-center py-4">No uploads yet.</p>}
                </div>
              </div>

              <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800">
                <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <MessageSquare size={18} className="text-purple-400" /> Recent Messages
                </h2>
                <div className="space-y-3">
                  {messages.slice(0, 5).map((msg) => (
                    <div key={msg.id} className={`bg-slate-800 rounded-xl p-3 border-l-2 ${msg.status === "unread" ? "border-cyan-500" : "border-slate-700"}`}>
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-white text-sm font-semibold">{msg.name}</p>
                        {msg.status === "unread" && <span className="text-xs bg-cyan-500/20 text-cyan-400 px-2 py-0.5 rounded-full">New</span>}
                      </div>
                      <p className="text-slate-400 text-xs truncate">{msg.subject}</p>
                      <p className="text-slate-600 text-xs mt-0.5">{msg.email}</p>
                    </div>
                  ))}
                  {messages.length === 0 && <p className="text-slate-500 text-sm text-center py-4">No contact messages yet.</p>}
                </div>
              </div>
            </div>

            <div className="mt-6 bg-slate-900 rounded-2xl p-6 border border-slate-800">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <TrendingUp size={18} className="text-green-400" /> Platform Statistics
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: "Total Analyses",    value: stats.totalUploads,      color: "text-white" },
                  { label: "Active Users",       value: stats.totalUsers,        color: "text-white" },
                  { label: "Avg. Quality Score", value: `${stats.avgScore}/100`, color: "text-green-400" },
                  { label: "Contact Messages",   value: messages.length,         color: "text-cyan-400" },
                ].map((s) => (
                  <div key={s.label} className="bg-slate-800 rounded-xl p-4">
                    <p className="text-slate-400 text-xs mb-1">{s.label}</p>
                    <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-green-400 text-sm font-semibold">Platform Operational</span>
              </div>
            </div>
          </>
        )}

        {/* ── USERS / ROLE MANAGEMENT ───────────────────────────────────────── */}
        {activeTab === "users" && (
          <div className="space-y-6">
            {/* Role summary cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { role: "admin",     label: "Admins",     icon: <Crown size={18} className="text-purple-400" />,  color: "purple" },
                { role: "moderator", label: "Moderators", icon: <Shield size={18} className="text-blue-400" />,   color: "blue"   },
                { role: "user",      label: "Users",      icon: <Users size={18} className="text-slate-400" />,   color: "slate"  },
                { role: "banned",    label: "Banned",     icon: <UserX size={18} className="text-red-400" />,     color: "red"    },
              ].map(({ role, label, icon, color }) => {
                const count = userList.filter(u => (roles[u.id] || "user") === role).length;
                return (
                  <button key={role}
                    onClick={() => { setRoleFilter(roleFilter === role ? "all" : role); setUserPage(1); }}
                    className={`bg-slate-900 rounded-2xl p-4 border transition-all duration-200 text-left ${
                      roleFilter === role ? `border-${color}-500/50 bg-${color}-500/5` : "border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-xl bg-${color}-500/10 flex items-center justify-center mb-3`}>{icon}</div>
                    <p className="text-2xl font-bold text-white">{count}</p>
                    <p className="text-slate-400 text-sm">{label}</p>
                  </button>
                );
              })}
            </div>

            {/* Search + export toolbar */}
            <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden">
              <div className="p-5 border-b border-slate-800 flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                <h2 className="text-base font-bold flex items-center gap-2 flex-1">
                  <UserCog size={16} className="text-cyan-400" />
                  User Role Management
                  <span className="text-slate-500 text-sm font-normal">({filteredUsers.length} users)</span>
                </h2>
                <div className="flex gap-2 flex-wrap">
                  <div className="relative">
                    <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input value={userSearch} onChange={(e) => { setUserSearch(e.target.value); setUserPage(1); }}
                      placeholder="Search user ID or fabric…"
                      className="bg-slate-800 border border-slate-700 rounded-xl pl-8 pr-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 w-48"
                    />
                  </div>
                  <button onClick={exportUserCSV}
                    className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 px-3 py-2 rounded-xl text-sm text-slate-300 hover:text-white transition-colors">
                    <Download size={14} /> Export CSV
                  </button>
                  <button onClick={() => setRoleFilter("all")}
                    className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 px-3 py-2 rounded-xl text-sm text-slate-300 hover:text-white transition-colors">
                    <RefreshCw size={13} /> Reset filter
                  </button>
                </div>
              </div>

              {/* Info banner */}
              <div className="px-5 py-3 bg-blue-500/5 border-b border-blue-500/20">
                <p className="text-blue-400 text-xs flex items-center gap-1.5">
                  <Shield size={11} />
                  Role assignments are stored locally. Users are derived from upload history — only users who have performed at least one analysis appear here.
                </p>
              </div>

              {/* Users table */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-800/80">
                    <tr>
                      {["User", "Uploads", "Avg Score", "Top Fabric", "Last Active", "Current Role", "Actions"].map(h => (
                        <th key={h} className="text-left text-slate-400 text-xs font-medium p-4">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {pagedUsers.map((u) => {
                      const currentRole = roles[u.id] || "user";
                      const isChanging  = roleLoading === u.id;
                      return (
                        <tr key={u.id} className="hover:bg-slate-800/30 transition-colors">
                          {/* User cell */}
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white text-sm font-bold shrink-0">
                                {u.id?.[0]?.toUpperCase() || "?"}
                              </div>
                              <div className="min-w-0">
                                <p className="text-white text-sm font-medium font-mono truncate max-w-[120px]" title={u.id}>
                                  {u.id?.slice(0, 8)}…
                                </p>
                                <p className="text-slate-600 text-xs">{u.id?.slice(-8)}</p>
                              </div>
                            </div>
                          </td>

                          <td className="p-4">
                            <span className="text-white font-semibold">{u.uploadCount}</span>
                          </td>

                          <td className="p-4">
                            <span className={`font-semibold ${u.avgScore >= 90 ? "text-green-400" : u.avgScore >= 80 ? "text-blue-400" : u.avgScore >= 70 ? "text-yellow-400" : "text-red-400"}`}>
                              {u.avgScore > 0 ? `${u.avgScore}/100` : "—"}
                            </span>
                          </td>

                          <td className="p-4 text-slate-400 text-sm">{u.fabricTypes[0] || "—"}</td>

                          <td className="p-4 text-slate-400 text-xs">
                            {new Date(u.lastActive).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                          </td>

                          <td className="p-4">
                            <RoleBadge role={currentRole} />
                          </td>

                          {/* Role actions */}
                          <td className="p-4">
                            {isChanging ? (
                              <div className="w-4 h-4 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
                            ) : (
                              <div className="flex gap-1 flex-wrap">
                                {["admin", "moderator", "user", "banned"].map((r) => (
                                  <button key={r}
                                    disabled={currentRole === r}
                                    onClick={() => changeRole(u.id, r)}
                                    title={`Set role to ${r}`}
                                    className={`text-xs px-2.5 py-1 rounded-lg border transition-all duration-150 disabled:opacity-30 disabled:cursor-not-allowed ${
                                      currentRole === r
                                        ? "bg-cyan-500/20 border-cyan-500/40 text-cyan-400"
                                        : "bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-500 hover:text-white cursor-pointer"
                                    }`}
                                  >
                                    {r === "admin" ? "👑" : r === "moderator" ? "🛡" : r === "banned" ? "🚫" : "👤"} {r}
                                  </button>
                                ))}
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                    {pagedUsers.length === 0 && (
                      <tr>
                        <td colSpan={7} className="text-center text-slate-500 py-16">
                          <Users size={40} className="mx-auto mb-3 opacity-20" />
                          <p>No users match your filter.</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalUserPages > 1 && (
                <div className="p-4 border-t border-slate-800 flex items-center justify-between">
                  <p className="text-slate-500 text-sm">Page {userPage} of {totalUserPages}</p>
                  <div className="flex gap-2">
                    <button disabled={userPage === 1} onClick={() => setUserPage(p => p - 1)}
                      className="p-2 rounded-lg bg-slate-800 disabled:opacity-40 hover:bg-slate-700 transition-colors cursor-pointer">
                      <ChevronLeft size={16} />
                    </button>
                    <button disabled={userPage === totalUserPages} onClick={() => setUserPage(p => p + 1)}
                      className="p-2 rounded-lg bg-slate-800 disabled:opacity-40 hover:bg-slate-700 transition-colors cursor-pointer">
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── UPLOADS TABLE ─────────────────────────────────────────────────── */}
        {activeTab === "uploads" && (
          <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden">
            <div className="p-6 border-b border-slate-800 flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <h2 className="text-lg font-bold flex-1">All Uploads ({filteredUploads.length})</h2>
              <div className="relative">
                <Search size={14} className="absolute left-3 top-3 text-slate-500" />
                <input value={uploadSearch}
                  onChange={(e) => { setUploadSearch(e.target.value); setUploadPage(1); }}
                  placeholder="Search file name or fabric…"
                  className="bg-slate-800 border border-slate-700 rounded-xl pl-8 pr-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 w-64"
                />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-800">
                  <tr>
                    {["Image", "File Name", "Fabric", "Score", "Pattern", "Date", "Actions"].map(h => (
                      <th key={h} className="text-left text-slate-400 text-xs font-medium p-4">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {pagedUploads.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-800/50 transition-colors">
                      <td className="p-4">
                        {item.image_url ? (
                          <img src={item.image_url} alt={item.file_name} className="w-12 h-12 rounded-lg object-cover" />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-slate-800 flex items-center justify-center">
                            <Image size={16} className="text-slate-600" />
                          </div>
                        )}
                      </td>
                      <td className="p-4">
                        <p className="text-white text-sm font-medium max-w-[150px] truncate">{item.file_name}</p>
                        <p className="text-slate-500 text-xs">{item.user_id?.slice(0, 8)}…</p>
                      </td>
                      <td className="p-4 text-slate-300 text-sm">{item.fabric_type || "—"}</td>
                      <td className="p-4">
                        <span className={`text-sm font-bold ${parseInt(item.score) >= 90 ? "text-green-400" : parseInt(item.score) >= 80 ? "text-blue-400" : "text-yellow-400"}`}>
                          {item.score || "—"}
                        </span>
                      </td>
                      <td className="p-4 text-slate-400 text-xs">{item.pattern || "—"}</td>
                      <td className="p-4 text-slate-400 text-xs">{new Date(item.created_at).toLocaleDateString()}</td>
                      <td className="p-4">
                        <div className="flex gap-2">
                          {item.image_url && (
                            <button onClick={() => window.open(item.image_url)}
                              className="p-2 rounded-lg bg-slate-700 hover:bg-slate-600 transition-colors cursor-pointer" title="View Image">
                              <Eye size={14} className="text-cyan-400" />
                            </button>
                          )}
                          <button onClick={() => deleteUpload(item)}
                            className="p-2 rounded-lg bg-red-500/20 hover:bg-red-500/40 transition-colors cursor-pointer" title="Delete">
                            <Trash2 size={14} className="text-red-400" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {pagedUploads.length === 0 && (
                    <tr><td colSpan={7} className="text-center text-slate-500 py-12">No uploads found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            {totalUploadPages > 1 && (
              <div className="p-4 border-t border-slate-800 flex items-center justify-between">
                <p className="text-slate-500 text-sm">Page {uploadPage} of {totalUploadPages}</p>
                <div className="flex gap-2">
                  <button disabled={uploadPage === 1} onClick={() => setUploadPage(p => p - 1)}
                    className="p-2 rounded-lg bg-slate-800 disabled:opacity-40 hover:bg-slate-700 transition-colors cursor-pointer">
                    <ChevronLeft size={16} />
                  </button>
                  <button disabled={uploadPage === totalUploadPages} onClick={() => setUploadPage(p => p + 1)}
                    className="p-2 rounded-lg bg-slate-800 disabled:opacity-40 hover:bg-slate-700 transition-colors cursor-pointer">
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── CONTACT MESSAGES ──────────────────────────────────────────────── */}
        {activeTab === "messages" && (
          <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden">
            <div className="p-6 border-b border-slate-800 flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="flex-1">
                <h2 className="text-lg font-bold">Contact Messages ({filteredMsgs.length})</h2>
                {unreadCount > 0 && <p className="text-cyan-400 text-sm mt-0.5">{unreadCount} unread message{unreadCount > 1 ? "s" : ""}</p>}
              </div>
              <div className="relative">
                <Search size={14} className="absolute left-3 top-3 text-slate-500" />
                <input value={msgSearch}
                  onChange={(e) => { setMsgSearch(e.target.value); setMsgPage(1); }}
                  placeholder="Search name, email, subject…"
                  className="bg-slate-800 border border-slate-700 rounded-xl pl-8 pr-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 w-64"
                />
              </div>
            </div>

            <div className="divide-y divide-slate-800">
              {pagedMsgs.map((msg) => (
                <div key={msg.id} className={`p-6 hover:bg-slate-800/30 transition-colors ${msg.status === "unread" ? "border-l-2 border-cyan-500" : ""}`}>
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1 flex-wrap">
                        <span className="font-semibold text-white">{msg.name}</span>
                        {msg.status === "unread" && (
                          <span className="text-xs bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 px-2 py-0.5 rounded-full">New</span>
                        )}
                        <span className="text-slate-500 text-xs">{new Date(msg.created_at).toLocaleDateString()} {new Date(msg.created_at).toLocaleTimeString()}</span>
                      </div>
                      <p className="text-slate-400 text-sm mb-1">
                        <span className="text-cyan-400">{msg.email}</span>
                        {msg.subject && <span className="text-slate-500 ml-2">— {msg.subject}</span>}
                      </p>
                      <p className="text-slate-300 text-sm leading-relaxed mt-2 bg-slate-800/50 rounded-lg p-3">{msg.message}</p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <a href={`mailto:${msg.email}?subject=Re: ${msg.subject || "ThreadCounty"}`}
                        className="p-2 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/40 transition-colors cursor-pointer" title="Reply">
                        <Mail size={14} className="text-cyan-400" />
                      </a>
                      {msg.status === "unread" && (
                        <button onClick={() => markMessageRead(msg.id)}
                          className="p-2 rounded-lg bg-green-500/20 hover:bg-green-500/40 transition-colors cursor-pointer" title="Mark as Read">
                          <CheckCircle size={14} className="text-green-400" />
                        </button>
                      )}
                      <button onClick={() => deleteMessage(msg.id)}
                        className="p-2 rounded-lg bg-red-500/20 hover:bg-red-500/40 transition-colors cursor-pointer" title="Delete">
                        <Trash2 size={14} className="text-red-400" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {pagedMsgs.length === 0 && (
                <div className="text-center text-slate-500 py-16">
                  <MessageSquare size={40} className="mx-auto mb-3 opacity-20" />
                  <p>No contact messages found.</p>
                </div>
              )}
            </div>

            {totalMsgPages > 1 && (
              <div className="p-4 border-t border-slate-800 flex items-center justify-between">
                <p className="text-slate-500 text-sm">Page {msgPage} of {totalMsgPages}</p>
                <div className="flex gap-2">
                  <button disabled={msgPage === 1} onClick={() => setMsgPage(p => p - 1)}
                    className="p-2 rounded-lg bg-slate-800 disabled:opacity-40 hover:bg-slate-700 transition-colors cursor-pointer">
                    <ChevronLeft size={16} />
                  </button>
                  <button disabled={msgPage === totalMsgPages} onClick={() => setMsgPage(p => p + 1)}
                    className="p-2 rounded-lg bg-slate-800 disabled:opacity-40 hover:bg-slate-700 transition-colors cursor-pointer">
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── ANALYTICS ─────────────────────────────────────────────────────── */}
        {activeTab === "analytics" && (
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800">
              <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
                <BarChart2 size={18} className="text-cyan-400" /> Fabric Type Distribution
              </h2>
              {topFabrics.length === 0 ? (
                <p className="text-slate-500 text-sm text-center py-8">No data available.</p>
              ) : (
                <div className="space-y-4">
                  {topFabrics.map(([type, count]) => {
                    const pct = stats.totalUploads ? Math.round((count / stats.totalUploads) * 100) : 0;
                    return (
                      <div key={type}>
                        <div className="flex justify-between text-sm mb-1.5">
                          <span className="text-slate-300 font-medium">{type}</span>
                          <span className="text-slate-400">{count} ({pct}%)</span>
                        </div>
                        <div className="bg-slate-800 rounded-full h-2.5">
                          <div className="bg-gradient-to-r from-cyan-500 to-blue-500 h-2.5 rounded-full transition-all duration-700" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800">
              <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
                <TrendingUp size={18} className="text-purple-400" /> Quality Score Distribution
              </h2>
              {[
                { label: "A+ Grade (90–100)", min: 90, max: 100, color: "bg-green-400"  },
                { label: "A Grade (80–89)",   min: 80, max: 89,  color: "bg-blue-400"   },
                { label: "B Grade (70–79)",   min: 70, max: 79,  color: "bg-yellow-400" },
                { label: "C Grade (< 70)",    min: 0,  max: 69,  color: "bg-red-400"    },
              ].map((band) => {
                const count = uploads.filter(u => { const s = parseInt(u.score) || 0; return s >= band.min && s <= band.max; }).length;
                const pct   = stats.totalUploads ? Math.round((count / stats.totalUploads) * 100) : 0;
                return (
                  <div key={band.label} className="mb-4">
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="text-slate-300 font-medium">{band.label}</span>
                      <span className="text-slate-400">{count} ({pct}%)</span>
                    </div>
                    <div className="bg-slate-800 rounded-full h-2.5">
                      <div className={`${band.color} h-2.5 rounded-full transition-all duration-700`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 md:col-span-2">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Clock size={18} className="text-yellow-400" /> Recent Activity (Last 10)
              </h2>
              <div className="space-y-2">
                {uploads.slice(0, 10).map((item) => (
                  <div key={item.id} className="flex items-center gap-4 bg-slate-800 rounded-xl p-3 text-sm">
                    <span className="text-slate-500 text-xs w-24 shrink-0">{new Date(item.created_at).toLocaleDateString()}</span>
                    <span className="text-white font-medium truncate flex-1">{item.file_name}</span>
                    <span className="text-slate-400 shrink-0">{item.fabric_type || "Unknown"}</span>
                    <span className={`font-bold shrink-0 ${parseInt(item.score) >= 90 ? "text-green-400" : "text-yellow-400"}`}>{item.score || "—"}</span>
                  </div>
                ))}
                {uploads.length === 0 && <p className="text-slate-500 text-center py-6">No activity yet.</p>}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
    <ConfirmModal {...modalProps} />
    </>
  );
}

export default AdminDashboard;
