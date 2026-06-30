import { useState } from "react";
import { supabase } from "../services/supabase";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, UserPlus, CheckCircle, Sparkles } from "lucide-react";

function Signup() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [done, setDone] = useState(false);

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPw) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.signUp({ email, password });
    setLoading(false);

    if (error) {
      setError(error.message);
    } else {
      setDone(true);
    }
  };

  const passwordStrength = () => {
    if (!password) return null;
    if (password.length < 6) return { label: "Weak", color: "bg-red-500", width: "33%" };
    if (password.length < 10 || !/[A-Z]/.test(password)) return { label: "Fair", color: "bg-yellow-500", width: "66%" };
    return { label: "Strong", color: "bg-green-500", width: "100%" };
  };

  const strength = passwordStrength();

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4 py-8 relative overflow-hidden">
      {/* Background glows */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-1/4 w-80 h-80 bg-cyan-500/5 rounded-full blur-3xl" />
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
          <h2 className="text-2xl font-bold text-white mt-2">Create your account</h2>
          <p className="text-slate-400 text-sm mt-1">Start analyzing fabrics for free today</p>
        </div>

        {done ? (
          <div className="text-center py-6 animate-[fadeIn_0.4s_ease]">
            <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-5">
              <CheckCircle className="text-green-400" size={40} />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">Account Created!</h3>
            <p className="text-slate-400 text-sm mb-2">
              Check your email at
            </p>
            <p className="text-cyan-400 font-semibold text-sm mb-5">{email}</p>
            <p className="text-slate-500 text-xs mb-6">Click the link in your inbox to complete sign-up.</p>
            <Link
              to="/verify-email"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 transition-all duration-300 px-6 py-3 rounded-xl font-semibold text-white hover:scale-105 shadow-lg shadow-cyan-500/20"
            >
              Check Verification Status
            </Link>
            <p className="text-slate-600 text-xs mt-4">
              Already verified?{" "}
              <Link to="/login" className="text-cyan-400 hover:underline">Sign in</Link>
            </p>
          </div>
        ) : (
          <>
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-3.5 mb-5 text-sm flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-red-400 rounded-full shrink-0" />
                {error}
              </div>
            )}

            <form onSubmit={handleSignup} className="space-y-4">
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
                    placeholder="At least 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="new-password"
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
                {strength && (
                  <div className="mt-2">
                    <div className="flex justify-between mb-1">
                      <span className="text-xs text-slate-500">Password strength</span>
                      <span className={`text-xs font-medium ${strength.label === "Strong" ? "text-green-400" : strength.label === "Fair" ? "text-yellow-400" : "text-red-400"}`}>
                        {strength.label}
                      </span>
                    </div>
                    <div className="h-1 bg-slate-700 rounded-full overflow-hidden">
                      <div className={`h-full ${strength.color} rounded-full transition-all duration-300`} style={{ width: strength.width }} />
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="text-slate-300 text-sm font-medium block mb-1.5">Confirm Password</label>
                <input
                  type="password"
                  placeholder="Repeat your password"
                  value={confirmPw}
                  onChange={(e) => setConfirmPw(e.target.value)}
                  required
                  autoComplete="new-password"
                  className={`w-full p-3.5 rounded-xl bg-slate-800/80 border text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/15 hover:border-slate-600 transition-all ${
                    confirmPw && confirmPw !== password
                      ? "border-red-500/60 focus:border-red-500/70"
                      : confirmPw && confirmPw === password
                      ? "border-green-500/60 focus:border-green-500/70"
                      : "border-slate-700/60 focus:border-cyan-500/70"
                  }`}
                />
                {confirmPw && confirmPw !== password && (
                  <p className="text-red-400 text-xs mt-1">Passwords do not match</p>
                )}
                {confirmPw && confirmPw === password && (
                  <p className="text-green-400 text-xs mt-1 flex items-center gap-1">
                    <CheckCircle size={10} /> Passwords match
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary disabled:opacity-60 disabled:cursor-not-allowed rounded-xl p-3.5 font-semibold text-white flex items-center justify-center gap-2 cursor-pointer mt-2"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Creating account…
                  </>
                ) : (
                  <>
                    <UserPlus size={16} />
                    Create Free Account
                  </>
                )}
              </button>
            </form>

            {/* Perks */}
            <div className="mt-5 grid grid-cols-3 gap-2">
              {["Free forever", "No credit card", "Instant access"].map((perk) => (
                <div key={perk} className="text-center">
                  <div className="flex items-center justify-center gap-1 text-green-400 text-xs">
                    <CheckCircle size={10} />
                    <span className="font-medium">{perk}</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Divider */}
        <div className="flex items-center gap-3 my-5">
          <div className="flex-1 divider-glow" />
          <span className="text-slate-600 text-xs">or</span>
          <div className="flex-1 divider-glow" />
        </div>

        <p className="text-center text-slate-500 text-sm">
          Already have an account?{" "}
          <Link to="/login" className="text-cyan-400 hover:text-cyan-300 transition-colors font-semibold hover:underline">
            Sign in
          </Link>
        </p>

        <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-slate-600">
          <Sparkles size={11} className="text-cyan-600" />
          <span>Powered by Gemini Vision AI</span>
        </div>
      </div>
    </div>
  );
}

export default Signup;
