import { useState } from "react";
import { supabase } from "../services/supabase";
import { useNavigate, Link } from "react-router-dom";
import { Eye, EyeOff, LogIn, Sparkles } from "lucide-react";
import { useNotifications } from "../context/NotificationContext";

function Login() {
  const navigate = useNavigate();
  const { addNotification } = useNotifications() || {};
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setLoading(false);
      setError(error.message);
    } else {
      if (rememberMe) {
        localStorage.setItem("tc_remember", email);
      } else {
        localStorage.removeItem("tc_remember");
      }
      addNotification?.(
        "Welcome back!",
        `Signed in as ${data?.user?.email || email}`,
        "success"
      );
      setLoading(false);
      navigate("/dashboard");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4 relative overflow-hidden">
      {/* Background glows */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-500/5 rounded-full blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage: `linear-gradient(rgba(6,182,212,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(6,182,212,0.5) 1px, transparent 1px)`,
            backgroundSize: "60px 60px",
          }}
        />
      </div>

      <div className="glass-premium rounded-3xl w-full max-w-md p-8 shadow-2xl animate-[fadeIn_0.4s_ease]">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 group mb-5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/30 group-hover:scale-110 transition-transform">
              <span className="text-white text-sm font-black">TC</span>
            </div>
            <span className="text-2xl font-bold text-white group-hover:text-cyan-300 transition-colors">
              Thread<span className="text-cyan-400">County</span>
            </span>
          </Link>
          <h2 className="text-2xl font-bold text-white mt-2">Welcome back</h2>
          <p className="text-slate-400 text-sm mt-1">Sign in to your account to continue</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-3.5 mb-5 text-sm flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-red-400 rounded-full shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="text-slate-300 text-sm font-medium block mb-1.5">Email Address</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="w-full p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/60 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/70 focus:ring-2 focus:ring-cyan-500/15 hover:border-slate-600 transition-all"
            />
          </div>

          <div>
            <label className="text-slate-300 text-sm font-medium block mb-1.5">Password</label>
            <div className="relative">
              <input
                type={showPw ? "text" : "password"}
                placeholder="Your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                className="w-full p-3.5 pr-11 rounded-xl bg-slate-800/80 border border-slate-700/60 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/70 focus:ring-2 focus:ring-cyan-500/15 hover:border-slate-600 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-cyan-400 transition-colors"
                aria-label={showPw ? "Hide password" : "Show password"}
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer select-none group">
              <div className="relative">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 accent-cyan-500 rounded"
                />
              </div>
              <span className="text-slate-400 text-sm group-hover:text-slate-300 transition-colors">Remember me</span>
            </label>
            <Link to="/forgot-password" className="text-cyan-400 text-sm hover:text-cyan-300 transition-colors hover:underline">
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary disabled:opacity-60 disabled:cursor-not-allowed rounded-xl p-3.5 font-semibold text-white flex items-center justify-center gap-2 cursor-pointer mt-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Signing in…
              </>
            ) : (
              <>
                <LogIn size={16} />
                Sign In
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-3 my-5">
          <div className="flex-1 divider-glow" />
          <span className="text-slate-600 text-xs">or</span>
          <div className="flex-1 divider-glow" />
        </div>

        <p className="text-center text-slate-500 text-sm">
          Don&apos;t have an account?{" "}
          <Link to="/signup" className="text-cyan-400 hover:text-cyan-300 transition-colors font-semibold hover:underline">
            Create one free
          </Link>
        </p>

        {/* Feature hint */}
        <div className="mt-6 flex items-center justify-center gap-1.5 text-xs text-slate-600">
          <Sparkles size={11} className="text-cyan-600" />
          <span>Powered by Gemini Vision AI</span>
        </div>
      </div>
    </div>
  );
}

export default Login;
