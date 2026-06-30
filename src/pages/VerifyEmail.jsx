import { useState, useEffect } from "react";
import { supabase } from "../services/supabase";
import { Link, useNavigate } from "react-router-dom";
import { Mail, CheckCircle, RefreshCw, ArrowRight, Inbox } from "lucide-react";

function VerifyEmail() {
  const navigate = useNavigate();
  const [resending, setResending] = useState(false);
  const [resent, setResent] = useState(false);
  const [verified, setVerified] = useState(false);
  const [email, setEmail] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    // Check if user is already verified
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user?.email) setEmail(user.email);
      if (user?.email_confirmed_at) {
        setVerified(true);
        setTimeout(() => navigate("/dashboard"), 2500);
      }
    });

    // Poll for verification every 4 seconds
    const poll = setInterval(async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user?.email_confirmed_at) {
        setVerified(true);
        clearInterval(poll);
        setTimeout(() => navigate("/dashboard"), 2000);
      }
    }, 4000);

    return () => clearInterval(poll);
  }, [navigate]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    setResending(true);
    setResent(false);
    const { error } = await supabase.auth.resend({ type: "signup", email });
    setResending(false);
    if (!error) {
      setResent(true);
      setResendCooldown(60);
    }
  };

  if (verified) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4">
        <div className="bg-slate-900 p-10 rounded-2xl w-full max-w-md shadow-2xl border border-green-500/30 text-center">
          <div className="relative w-20 h-20 mx-auto mb-6">
            <div className="absolute inset-0 bg-green-500/20 rounded-full animate-ping" />
            <div className="relative w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center">
              <CheckCircle size={40} className="text-green-400" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Email Verified!</h2>
          <p className="text-slate-400 text-sm mb-6">
            Your email has been confirmed. Redirecting to your dashboard…
          </p>
          <div className="flex justify-center">
            <div className="flex gap-1">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="w-2 h-2 bg-green-400 rounded-full animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl" />
      </div>

      <div className="bg-slate-900 p-8 rounded-2xl w-full max-w-md shadow-2xl border border-slate-800 relative z-10">
        {/* Animated email icon */}
        <div className="flex justify-center mb-6">
          <div className="relative">
            <div className="w-20 h-20 bg-cyan-500/10 border-2 border-cyan-500/30 rounded-2xl flex items-center justify-center">
              <Inbox size={36} className="text-cyan-400" />
            </div>
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-yellow-400 rounded-full flex items-center justify-center text-slate-900 text-xs font-black">1</span>
          </div>
        </div>

        <h2 className="text-2xl font-bold text-white text-center mb-1">
          Check Your Inbox
        </h2>
        <p className="text-slate-400 text-sm text-center mb-6">
          We sent a verification link to
        </p>

        {email && (
          <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-xl p-3 mb-6 flex items-center gap-2 justify-center">
            <Mail size={16} className="text-cyan-400 shrink-0" />
            <span className="text-cyan-300 text-sm font-medium truncate">{email}</span>
          </div>
        )}

        {/* Instructions */}
        <div className="space-y-3 mb-8">
          {[
            { step: "1", text: "Open your email inbox" },
            { step: "2", text: 'Click the "Confirm your email" button in the email' },
            { step: "3", text: "This page will update automatically when verified" },
          ].map(({ step, text }) => (
            <div key={step} className="flex items-start gap-3">
              <span className="w-6 h-6 bg-cyan-500 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                {step}
              </span>
              <p className="text-slate-300 text-sm">{text}</p>
            </div>
          ))}
        </div>

        {/* Auto-polling indicator */}
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-6 justify-center">
          <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse" />
          Checking for verification automatically…
        </div>

        {/* Resend section */}
        <div className="border-t border-slate-800 pt-6">
          <p className="text-slate-500 text-xs text-center mb-3">
            Didn't receive the email? Check spam or resend below.
          </p>

          {resent && (
            <div className="bg-green-500/10 border border-green-500/30 text-green-400 rounded-lg p-3 mb-3 text-sm text-center flex items-center justify-center gap-2">
              <CheckCircle size={14} /> Verification email resent!
            </div>
          )}

          <button
            onClick={handleResend}
            disabled={resending || resendCooldown > 0}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm transition-all duration-300
              bg-slate-800 hover:bg-slate-700 disabled:opacity-60 disabled:cursor-not-allowed text-white border border-slate-700 hover:border-slate-600"
          >
            <RefreshCw size={16} className={resending ? "animate-spin" : ""} />
            {resending
              ? "Resending…"
              : resendCooldown > 0
              ? `Resend in ${resendCooldown}s`
              : "Resend Verification Email"}
          </button>
        </div>

        <div className="mt-4 text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-1 text-cyan-400 hover:text-cyan-300 text-sm transition-colors"
          >
            Back to Login <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default VerifyEmail;
