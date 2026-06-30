import { useState, useEffect } from "react";
import { supabase } from "../services/supabase";
import { useNavigate, Link } from "react-router-dom";
import { useToast } from "../context/ToastContext";
import {
  User, Mail, Lock, Trash2, Upload, ArrowLeft, CheckCircle,
  Eye, EyeOff, AlertTriangle, Camera, History, Shield, MapPin
} from "lucide-react";

function Profile() {
  const navigate = useNavigate();
  const toast = useToast();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("profile");

  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState("");

  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [showNewPw, setShowNewPw] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const [pwMsg, setPwMsg] = useState({ type: "", text: "" });

  const [avatarUrl, setAvatarUrl] = useState("");
  const [avatarLoading, setAvatarLoading] = useState(false);

  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [history, setHistory] = useState([]);

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { navigate("/login"); return; }
      setUser(user);
      setDisplayName(user.user_metadata?.display_name || "");
      setBio(user.user_metadata?.bio || "");
      setAvatarUrl(user.user_metadata?.avatar_url || "");

      const { data } = await supabase
        .from("upload_history")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(10);
      setHistory(data || []);
      setLoading(false);
    };
    load();
  }, [navigate]);

  const saveProfile = async () => {
    setProfileSaving(true);
    setProfileMsg("");
    const { error } = await supabase.auth.updateUser({
      data: { display_name: displayName, bio },
    });
    setProfileSaving(false);
    if (error) {
      setProfileMsg(error.message);
      toast?.error(error.message);
    } else {
      setProfileMsg("Profile updated successfully!");
      toast?.success("Profile updated successfully!");
      setTimeout(() => setProfileMsg(""), 3000);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setPwMsg({ type: "", text: "" });
    if (newPw.length < 6) { setPwMsg({ type: "error", text: "Password must be at least 6 characters." }); toast?.warning("Password must be at least 6 characters."); return; }
    if (newPw !== confirmPw) { setPwMsg({ type: "error", text: "Passwords do not match." }); toast?.warning("Passwords do not match."); return; }
    setPwLoading(true);
    const { error } = await supabase.auth.updateUser({ password: newPw });
    setPwLoading(false);
    if (error) {
      setPwMsg({ type: "error", text: error.message });
      toast?.error(error.message);
    } else {
      setPwMsg({ type: "success", text: "Password changed successfully!" });
      toast?.success("Password changed successfully!");
      setCurrentPw(""); setNewPw(""); setConfirmPw("");
    }
  };

  const uploadAvatar = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { alert("Avatar must be under 2MB."); return; }
    setAvatarLoading(true);
    const fileName = `avatars/${user.id}-${Date.now()}`;
    const { error } = await supabase.storage.from("images").upload(fileName, file, { upsert: true });
    if (error) { alert(error.message); setAvatarLoading(false); return; }
    const { data } = supabase.storage.from("images").getPublicUrl(fileName);
    await supabase.auth.updateUser({ data: { avatar_url: data.publicUrl } });
    setAvatarUrl(data.publicUrl);
    setAvatarLoading(false);
  };

  const deleteAccount = async () => {
    if (deleteConfirm !== "DELETE") { alert('Type "DELETE" to confirm.'); return; }
    setDeleteLoading(true);
    await supabase.from("upload_history").delete().eq("user_id", user.id);
    await supabase.auth.signOut();
    navigate("/");
  };

  const tabs = [
    { id: "profile", label: "Profile", icon: <User size={16} /> },
    { id: "password", label: "Password", icon: <Lock size={16} /> },
    { id: "avatar", label: "Avatar", icon: <Camera size={16} /> },
    { id: "history", label: "Activity", icon: <History size={16} /> },
    { id: "danger", label: "Danger Zone", icon: <Shield size={16} /> },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-cyan-400 text-xl animate-pulse">Loading profile...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white px-4 py-10">
      <div className="max-w-4xl mx-auto">
        <Link to="/dashboard" className="flex items-center gap-2 text-slate-400 hover:text-cyan-400 transition-colors mb-6 text-sm w-fit">
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>

        <div className="flex items-center gap-4 mb-8">
          <div className="relative">
            {avatarUrl ? (
              <img src={avatarUrl} alt="Avatar" className="w-16 h-16 rounded-full object-cover border-2 border-cyan-500" />
            ) : (
              <div className="w-16 h-16 rounded-full bg-cyan-500/20 border-2 border-cyan-500 flex items-center justify-center text-2xl font-bold text-cyan-400">
                {user?.email?.[0]?.toUpperCase()}
              </div>
            )}
          </div>
          <div>
            <h1 className="text-2xl font-bold">{displayName || "My Profile"}</h1>
            <p className="text-slate-400 text-sm">{user?.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                activeTab === tab.id
                  ? tab.id === "danger" ? "bg-red-500 text-white" : "bg-cyan-500 text-white"
                  : "bg-slate-800 text-slate-400 hover:bg-slate-700"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Profile Tab */}
        {activeTab === "profile" && (
          <div className="bg-slate-900 rounded-2xl p-8 border border-slate-800">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2"><User size={20} className="text-cyan-400" /> Update Profile</h2>
            <div className="space-y-4">
              <div>
                <label className="text-slate-300 text-sm font-medium block mb-1">Display Name</label>
                <input
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your name"
                  className="w-full p-3 rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
                />
              </div>
              <div>
                <label className="text-slate-300 text-sm font-medium block mb-1">Email</label>
                <input
                  value={user?.email}
                  readOnly
                  className="w-full p-3 rounded-lg bg-slate-800/50 border border-slate-700 text-slate-400 cursor-not-allowed"
                />
                <p className="text-slate-500 text-xs mt-1">Email cannot be changed here. Contact support.</p>
              </div>
              <div>
                <label className="text-slate-300 text-sm font-medium block mb-1">Bio</label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={3}
                  placeholder="Tell us a bit about yourself..."
                  className="w-full p-3 rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors resize-none"
                />
              </div>
              {profileMsg && (
                <div className="flex items-center gap-2 text-green-400 text-sm">
                  <CheckCircle size={16} /> {profileMsg}
                </div>
              )}
              <button
                onClick={saveProfile}
                disabled={profileSaving}
                className="bg-cyan-500 hover:bg-cyan-600 disabled:opacity-60 transition-all duration-300 px-6 py-3 rounded-lg font-semibold cursor-pointer"
              >
                {profileSaving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        )}

        {/* Password Tab */}
        {activeTab === "password" && (
          <div className="bg-slate-900 rounded-2xl p-8 border border-slate-800">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2"><Lock size={20} className="text-cyan-400" /> Change Password</h2>
            {pwMsg.text && (
              <div className={`rounded-lg p-3 mb-4 text-sm ${pwMsg.type === "error" ? "bg-red-500/10 border border-red-500/30 text-red-400" : "bg-green-500/10 border border-green-500/30 text-green-400"}`}>
                {pwMsg.text}
              </div>
            )}
            <form onSubmit={changePassword} className="space-y-4">
              <div>
                <label className="text-slate-300 text-sm font-medium block mb-1">New Password</label>
                <div className="relative">
                  <input
                    type={showNewPw ? "text" : "password"}
                    value={newPw}
                    onChange={(e) => setNewPw(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full p-3 pr-10 rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
                  />
                  <button type="button" onClick={() => setShowNewPw(!showNewPw)} className="absolute right-3 top-3.5 text-slate-400 hover:text-cyan-400">
                    {showNewPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="text-slate-300 text-sm font-medium block mb-1">Confirm New Password</label>
                <input
                  type="password"
                  value={confirmPw}
                  onChange={(e) => setConfirmPw(e.target.value)}
                  placeholder="Repeat password"
                  className="w-full p-3 rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
                />
              </div>
              <button
                type="submit"
                disabled={pwLoading}
                className="bg-cyan-500 hover:bg-cyan-600 disabled:opacity-60 transition-all duration-300 px-6 py-3 rounded-lg font-semibold cursor-pointer"
              >
                {pwLoading ? "Updating..." : "Change Password"}
              </button>
            </form>
          </div>
        )}

        {/* Avatar Tab */}
        {activeTab === "avatar" && (
          <div className="bg-slate-900 rounded-2xl p-8 border border-slate-800">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2"><Camera size={20} className="text-cyan-400" /> Profile Picture</h2>
            <div className="flex flex-col items-center gap-6">
              {avatarUrl ? (
                <img src={avatarUrl} alt="Avatar" className="w-32 h-32 rounded-full object-cover border-4 border-cyan-500 shadow-lg" />
              ) : (
                <div className="w-32 h-32 rounded-full bg-cyan-500/20 border-4 border-cyan-500 flex items-center justify-center text-5xl font-bold text-cyan-400">
                  {user?.email?.[0]?.toUpperCase()}
                </div>
              )}
              <div>
                <label className="cursor-pointer bg-cyan-500 hover:bg-cyan-600 transition-all duration-300 px-6 py-3 rounded-lg font-semibold flex items-center gap-2">
                  <Upload size={18} />
                  {avatarLoading ? "Uploading..." : "Upload New Avatar"}
                  <input type="file" accept="image/*" onChange={uploadAvatar} className="hidden" />
                </label>
                <p className="text-slate-500 text-xs text-center mt-2">Max 2MB. JPG, PNG, WebP.</p>
              </div>
            </div>
          </div>
        )}

        {/* Activity History Tab */}
        {activeTab === "history" && (
          <div className="bg-slate-900 rounded-2xl p-8 border border-slate-800">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2"><History size={20} className="text-cyan-400" /> Activity History</h2>
            {history.length === 0 ? (
              <div className="text-center py-10 text-slate-400">
                <History size={40} className="mx-auto mb-3 opacity-30" />
                <p>No activity yet. Upload your first fabric image.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {history.map((item) => (
                  <div key={item.id} className="flex items-center gap-4 bg-slate-800 rounded-xl p-4">
                    <img src={item.image_url} alt={item.file_name} className="w-12 h-12 rounded-lg object-cover" />
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-medium text-sm truncate">{item.file_name}</p>
                      <p className="text-slate-400 text-xs">{item.fabric_type} — Score: {item.score}</p>
                    </div>
                    <span className="text-slate-500 text-xs shrink-0">
                      {new Date(item.created_at).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Danger Zone Tab */}
        {activeTab === "danger" && (
          <div className="bg-slate-900 rounded-2xl p-8 border border-red-500/30">
            <h2 className="text-xl font-bold mb-2 flex items-center gap-2 text-red-400">
              <AlertTriangle size={20} /> Danger Zone
            </h2>
            <p className="text-slate-400 text-sm mb-6">
              Once you delete your account, all your data will be permanently removed. This action cannot be undone.
            </p>
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6">
              <h3 className="font-bold text-red-400 mb-4">Delete Account</h3>
              <p className="text-slate-400 text-sm mb-4">
                Type <strong className="text-white">DELETE</strong> to confirm account deletion.
              </p>
              <input
                value={deleteConfirm}
                onChange={(e) => setDeleteConfirm(e.target.value)}
                placeholder='Type "DELETE"'
                className="w-full p-3 rounded-lg bg-slate-800 border border-red-500/30 text-white placeholder-slate-500 focus:outline-none focus:border-red-500 transition-colors mb-4"
              />
              <button
                onClick={deleteAccount}
                disabled={deleteLoading || deleteConfirm !== "DELETE"}
                className="bg-red-500 hover:bg-red-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-300 px-6 py-3 rounded-lg font-semibold flex items-center gap-2 cursor-pointer"
              >
                <Trash2 size={16} />
                {deleteLoading ? "Deleting..." : "Delete My Account"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Profile;
