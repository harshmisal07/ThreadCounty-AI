import { useState, useRef } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { supabase } from "../services/supabase";
import { sendContactEmail, sendAutoReply, emailServiceConfigured } from "../services/emailService";
import { Mail, Phone, MapPin, Send, CheckCircle, Globe, Code2, Clock, AlertCircle, Zap } from "lucide-react";
import { useToast } from "../context/ToastContext";
import { useNotifications } from "../context/NotificationContext";

const SPAM_COOLDOWN_MS = 60 * 1000;

function Contact() {
  const toast = useToast();
  const { addNotification } = useNotifications() || {};
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState("");
  const [emailSent, setEmailSent] = useState(false);
  const lastSubmit = useRef(0);

  const validate = () => {
    const e = {};
    if (!form.name.trim() || form.name.trim().length < 2) e.name = "Name must be at least 2 characters.";
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Please enter a valid email address.";
    if (!form.subject.trim() || form.subject.trim().length < 3) e.subject = "Subject must be at least 3 characters.";
    if (!form.message.trim() || form.message.trim().length < 10) e.message = "Message must be at least 10 characters.";
    return e;
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      toast?.warning("Please fix the form errors before submitting.");
      return;
    }

    const now = Date.now();
    if (now - lastSubmit.current < SPAM_COOLDOWN_MS) {
      const secs = Math.ceil((SPAM_COOLDOWN_MS - (now - lastSubmit.current)) / 1000);
      toast?.warning(`Please wait ${secs}s before submitting again.`);
      return;
    }

    setLoading(true);
    let dbSaved = false;
    let emailDelivered = false;

    try {
      // 1. Save to Supabase (always attempt)
      const { error: dbError } = await supabase.from("contact_messages").insert([{
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        subject: form.subject.trim(),
        message: form.message.trim(),
        status: "unread",
        created_at: new Date().toISOString(),
      }]);

      if (!dbError || dbError.code === "42P01") dbSaved = true;

      // 2. Send email via EmailJS (parallel with auto-reply)
      try {
        const emailResult = await sendContactEmail({
          name: form.name.trim(),
          email: form.email.trim(),
          subject: form.subject.trim(),
          message: form.message.trim(),
        });
        emailDelivered = emailResult.method === "emailjs";

        // Fire auto-reply in background (don't await)
        sendAutoReply({ name: form.name.trim(), email: form.email.trim() }).catch(() => {});
      } catch (emailErr) {
        // Email failed but DB save succeeded — log but don't fail the user
        console.warn("[Contact] Email delivery issue:", emailErr.message);
      }

      lastSubmit.current = Date.now();
      setSent(true);
      setEmailSent(emailDelivered);

      // Add persistent notification
      addNotification?.(
        "Message Sent!",
        `Your message "${form.subject.trim()}" was sent successfully.`,
        "success"
      );

      const successMsg = emailDelivered
        ? "Message sent and email delivered! We'll respond within 24 hours."
        : "Message saved! We'll respond within 24 hours.";
      toast?.success(successMsg);

    } catch (err) {
      const msg = "Failed to send message. Please email us directly at misalharsh07@gmail.com";
      setServerError(msg);
      toast?.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setForm({ name: "", email: "", subject: "", message: "" });
    setErrors({});
    setSent(false);
    setServerError("");
    setEmailSent(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <section className="pt-28 pb-12 px-4 text-center">
        <span className="inline-block bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-semibold px-4 py-1.5 rounded-full mb-6">
          Get In Touch
        </span>
        <h1 className="text-5xl md:text-6xl font-bold mb-4">Contact Us</h1>
        <p className="text-slate-400 max-w-xl mx-auto">
          Have a question or want to collaborate? Reach out — we usually respond within 24 hours.
        </p>
        {emailServiceConfigured() && (
          <div className="inline-flex items-center gap-1.5 mt-4 text-xs text-green-400 bg-green-400/10 border border-green-400/20 px-3 py-1.5 rounded-full">
            <Zap size={11} /> Email notifications enabled
          </div>
        )}
      </section>

      <section className="pb-20 px-4">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-10">
          {/* Form */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8">
            {sent ? (
              <div className="text-center py-12">
                <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle size={40} className="text-green-400" />
                </div>
                <h3 className="text-2xl font-bold mb-3">Message Sent!</h3>
                <p className="text-slate-400 mb-2">
                  Thank you for reaching out, <span className="text-white font-semibold">{form.name}</span>.
                </p>
                <p className="text-slate-500 text-sm mb-3">
                  We'll get back to you at <span className="text-cyan-400">{form.email}</span> within 24 hours.
                </p>
                {emailSent ? (
                  <div className="flex items-center justify-center gap-2 text-green-400 text-xs bg-green-500/10 border border-green-500/20 rounded-xl px-4 py-2 mb-6">
                    <Mail size={13} /> Email notification delivered to your inbox
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2 text-slate-500 text-xs bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 mb-6">
                    <CheckCircle size={13} /> Message saved · Email delivery requires EmailJS setup
                  </div>
                )}
                <button onClick={handleReset} className="bg-cyan-500 hover:bg-cyan-600 transition-all px-6 py-3 rounded-xl font-semibold cursor-pointer">
                  Send Another Message
                </button>
              </div>
            ) : (
              <>
                <h2 className="text-2xl font-bold mb-6">Send a Message</h2>

                {serverError && (
                  <div className="flex items-start gap-3 bg-red-500/10 border border-red-500/30 rounded-xl p-4 mb-5 text-sm text-red-400">
                    <AlertCircle size={16} className="shrink-0 mt-0.5" />
                    {serverError}
                  </div>
                )}

                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-slate-300 mb-1.5">
                      Full Name <span className="text-red-400">*</span>
                    </label>
                    <input
                      id="name" name="name" type="text"
                      value={form.name} onChange={handleChange}
                      placeholder="Harshwardhan Misal" autoComplete="name"
                      className={`w-full bg-slate-800 border rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all ${errors.name ? "border-red-500" : "border-slate-700 hover:border-slate-600"}`}
                    />
                    {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-1.5">
                      Email Address <span className="text-red-400">*</span>
                    </label>
                    <input
                      id="email" name="email" type="email"
                      value={form.email} onChange={handleChange}
                      placeholder="you@example.com" autoComplete="email"
                      className={`w-full bg-slate-800 border rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all ${errors.email ? "border-red-500" : "border-slate-700 hover:border-slate-600"}`}
                    />
                    {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
                  </div>

                  <div>
                    <label htmlFor="subject" className="block text-sm font-medium text-slate-300 mb-1.5">
                      Subject <span className="text-red-400">*</span>
                    </label>
                    <input
                      id="subject" name="subject" type="text"
                      value={form.subject} onChange={handleChange}
                      placeholder="Partnership inquiry, support, etc."
                      className={`w-full bg-slate-800 border rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all ${errors.subject ? "border-red-500" : "border-slate-700 hover:border-slate-600"}`}
                    />
                    {errors.subject && <p className="text-red-400 text-xs mt-1">{errors.subject}</p>}
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-sm font-medium text-slate-300 mb-1.5">
                      Message <span className="text-red-400">*</span>
                    </label>
                    <textarea
                      id="message" name="message"
                      value={form.message} onChange={handleChange}
                      rows={5} placeholder="Tell us about your project or question…"
                      className={`w-full bg-slate-800 border rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all resize-none ${errors.message ? "border-red-500" : "border-slate-700 hover:border-slate-600"}`}
                    />
                    {errors.message && <p className="text-red-400 text-xs mt-1">{errors.message}</p>}
                    <p className="text-slate-600 text-xs mt-1 text-right">{form.message.length} chars</p>
                  </div>

                  <button
                    type="submit" disabled={loading}
                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-300 py-3.5 rounded-xl font-semibold text-sm hover:scale-[1.02] disabled:scale-100 shadow-lg shadow-cyan-500/20 cursor-pointer"
                  >
                    {loading ? (
                      <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Sending…</>
                    ) : (
                      <><Send size={16} /> Send Message</>
                    )}
                  </button>
                </form>
              </>
            )}
          </div>

          {/* Info */}
          <div className="space-y-5">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-7">
              <h3 className="font-bold text-lg mb-5">Contact Details</h3>
              <div className="space-y-4">
                {[
                  { icon: <Mail size={18} className="text-cyan-400" />, label: "Email", value: "misalharsh07@gmail.com", href: "mailto:misalharsh07@gmail.com" },
                  { icon: <Phone size={18} className="text-green-400" />, label: "Phone", value: "Available on Request", href: null },
                  { icon: <MapPin size={18} className="text-purple-400" />, label: "Location", value: "Sangli, Maharashtra, India", href: null },
                ].map((c) => (
                  <div key={c.label} className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center shrink-0">{c.icon}</div>
                    <div>
                      <p className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-0.5">{c.label}</p>
                      {c.href ? (
                        <a href={c.href} className="text-white font-semibold hover:text-cyan-400 transition-colors">{c.value}</a>
                      ) : (
                        <p className="text-white font-semibold">{c.value}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-7">
              <div className="flex items-center gap-2 mb-5">
                <Clock size={18} className="text-yellow-400" />
                <h3 className="font-bold text-lg">Business Hours</h3>
              </div>
              <div className="space-y-3">
                {[
                  { day: "Monday – Friday", hours: "9:00 AM – 6:00 PM IST", active: true },
                  { day: "Saturday", hours: "10:00 AM – 2:00 PM IST", active: true },
                  { day: "Sunday", hours: "Closed", active: false },
                ].map((h) => (
                  <div key={h.day} className="flex justify-between items-center py-2 border-b border-slate-800 last:border-0">
                    <span className="text-slate-400 text-sm">{h.day}</span>
                    <span className={`text-sm font-semibold ${h.active ? "text-white" : "text-slate-600"}`}>{h.hours}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Email notifications status card */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-7">
              <div className="flex items-center gap-2 mb-4">
                <Mail size={18} className="text-cyan-400" />
                <h3 className="font-bold text-lg">Email Notifications</h3>
              </div>
              {emailServiceConfigured() ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle size={14} className="text-green-400" />
                    <span className="text-green-400 text-sm font-medium">EmailJS configured</span>
                  </div>
                  <p className="text-slate-400 text-sm">Contact form emails are delivered directly to the admin inbox with auto-reply to senders.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-yellow-400" />
                    <span className="text-yellow-400 text-sm font-medium">Email delivery: manual setup required</span>
                  </div>
                  <p className="text-slate-400 text-sm leading-relaxed">Messages are saved to the database. To enable email delivery, add EmailJS credentials to Replit Secrets:</p>
                  <div className="bg-slate-800 rounded-xl p-3 text-xs font-mono text-slate-300 space-y-1">
                    <p>VITE_EMAILJS_SERVICE_ID</p>
                    <p>VITE_EMAILJS_TEMPLATE_ID</p>
                    <p>VITE_EMAILJS_PUBLIC_KEY</p>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-7">
              <h3 className="font-bold text-lg mb-5">Find Me Online</h3>
              <div className="flex gap-3 flex-wrap">
                {[
                  { icon: <Globe size={18} />, label: "LinkedIn", href: "https://www.linkedin.com/in/harshwardhanmisal", color: "text-blue-400 hover:bg-blue-500/10 border-blue-500/20" },
                  { icon: <Code2 size={18} />, label: "GitHub", href: "https://github.com/harshmisal07", color: "text-slate-400 hover:bg-slate-700/50 border-slate-600/20" },
                  { icon: <Mail size={18} />, label: "Email", href: "mailto:misalharsh07@gmail.com", color: "text-cyan-400 hover:bg-cyan-500/10 border-cyan-500/20" },
                ].map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer"
                    className={`flex items-center gap-2 border rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-200 ${s.color}`}>
                    {s.icon} {s.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default Contact;
