import { useState } from "react";
import { supabase } from "../services/supabase";
import { Link } from "react-router-dom";
import { Mail, ArrowLeft, CheckCircle } from "lucide-react";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleReset = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    setLoading(false);

    if (error) {
      setError(error.message);
    } else {
      setSent(true);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4">
      <div className="bg-slate-900 p-8 rounded-2xl w-full max-w-md shadow-2xl border border-slate-800">
        <Link
          to="/login"
          className="flex items-center gap-2 text-slate-400 hover:text-cyan-400 transition-colors mb-6 text-sm"
        >
          <ArrowLeft size={16} />
          Back to Login
        </Link>

        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-full bg-cyan-500/20 flex items-center justify-center">
            <Mail className="text-cyan-400" size={20} />
          </div>
          <h2 className="text-2xl font-bold text-white">Forgot Password</h2>
        </div>

        {!sent ? (
          <>
            <p className="text-slate-400 mb-6 text-sm">
              Enter your email address and we'll send you a link to reset your password.
            </p>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-3 mb-4 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleReset} className="space-y-4">
              <div>
                <label className="text-slate-300 text-sm font-medium block mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full p-3 rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-cyan-500 hover:bg-cyan-600 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-300 rounded-lg p-3 font-semibold text-white cursor-pointer"
              >
                {loading ? "Sending..." : "Send Reset Link"}
              </button>
            </form>
          </>
        ) : (
          <div className="text-center py-6">
            <CheckCircle className="text-green-400 mx-auto mb-4" size={48} />
            <h3 className="text-xl font-bold text-white mb-2">Check Your Email</h3>
            <p className="text-slate-400 text-sm mb-6">
              We've sent a password reset link to <span className="text-cyan-400">{email}</span>. Check your inbox and follow the instructions.
            </p>
            <Link
              to="/login"
              className="inline-block bg-cyan-500 hover:bg-cyan-600 transition-all duration-300 px-6 py-3 rounded-lg font-semibold text-white"
            >
              Back to Login
            </Link>
          </div>
        )}

        <p className="text-center text-slate-500 text-sm mt-6">
          Don't have an account?{" "}
          <Link to="/signup" className="text-cyan-400 hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}

export default ForgotPassword;
