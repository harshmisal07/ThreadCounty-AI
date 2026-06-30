import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { supabase } from "../services/supabase";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Check, Zap, GraduationCap, Briefcase, Building2 } from "lucide-react";

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    icon: <Zap className="text-slate-400" size={28} />,
    color: "border-slate-700",
    badge: "",
    badgeColor: "",
    cta: "Get Started",
    ctaClass: "bg-slate-700 hover:bg-slate-600 text-white",
    features: [
      "5 fabric analyses per month",
      "Basic AI analysis",
      "JPG & PNG uploads",
      "Standard report",
      "Community support",
    ],
    missing: ["Warp/Weft count", "PDF export", "Priority support", "API access"],
  },
  {
    name: "Student",
    price: "$9",
    period: "per month",
    icon: <GraduationCap className="text-blue-400" size={28} />,
    color: "border-blue-500",
    badge: "Popular",
    badgeColor: "bg-blue-500",
    cta: "Start Free Trial",
    ctaClass: "bg-blue-500 hover:bg-blue-600 text-white",
    features: [
      "50 fabric analyses per month",
      "Advanced AI analysis",
      "All file formats",
      "PDF report export",
      "Warp & Weft count",
      "Email support",
      "History & analytics",
    ],
    missing: ["Team collaboration", "API access"],
  },
  {
    name: "Professional",
    price: "$29",
    period: "per month",
    icon: <Briefcase className="text-cyan-400" size={28} />,
    color: "border-cyan-500",
    badge: "Best Value",
    badgeColor: "bg-cyan-500",
    cta: "Start Free Trial",
    ctaClass: "bg-cyan-500 hover:bg-cyan-600 text-white",
    features: [
      "500 fabric analyses per month",
      "Premium AI analysis",
      "All file formats",
      "PDF & Excel exports",
      "Warp, Weft & Confidence score",
      "Priority email support",
      "Full history & analytics",
      "Team collaboration (5 seats)",
      "REST API access",
    ],
    missing: [],
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "contact us",
    icon: <Building2 className="text-purple-400" size={28} />,
    color: "border-purple-500",
    badge: "Enterprise",
    badgeColor: "bg-purple-500",
    cta: "Contact Sales",
    ctaClass: "bg-purple-500 hover:bg-purple-600 text-white",
    features: [
      "Unlimited fabric analyses",
      "Custom AI model training",
      "All file formats",
      "White-label exports",
      "Full analysis suite",
      "Dedicated account manager",
      "SLA guarantee",
      "Unlimited team seats",
      "Full API access",
      "On-premise deployment option",
    ],
    missing: [],
  },
];

function Pricing() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => setUser(user));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) =>
      setUser(s?.user || null)
    );
    return () => subscription.unsubscribe();
  }, []);

  const getPlanCta = (plan) => {
    if (!user) {
      return { label: plan.cta, to: plan.name === "Enterprise" ? "/contact" : "/signup" };
    }
    if (plan.name === "Free") {
      return { label: "Go to Dashboard", to: "/dashboard" };
    }
    if (plan.name === "Enterprise") {
      return { label: "Contact Sales", to: "/contact" };
    }
    return { label: "Contact Us to Upgrade", to: "/contact" };
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <section className="py-20 px-4">
        <div className="text-center mb-16">
          <span className="inline-block bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 px-4 py-1 rounded-full text-sm font-medium mb-4">
            Pricing
          </span>
          <h1 className="text-5xl font-bold mb-4">
            Simple,{" "}
            <span className="text-cyan-400">Transparent</span> Pricing
          </h1>
          <p className="text-slate-400 text-lg max-w-xl mx-auto">
            Choose the plan that fits your needs. Upgrade or downgrade at any time.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 max-w-7xl mx-auto">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative bg-slate-900 rounded-2xl p-6 border-2 ${plan.color} flex flex-col hover:scale-105 transition-all duration-300 shadow-xl`}
            >
              {plan.badge && (
                <span
                  className={`absolute -top-3 left-1/2 -translate-x-1/2 ${plan.badgeColor} text-white text-xs font-bold px-3 py-1 rounded-full`}
                >
                  {plan.badge}
                </span>
              )}

              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center">
                  {plan.icon}
                </div>
                <h3 className="text-xl font-bold">{plan.name}</h3>
              </div>

              <div className="mb-6">
                <span className="text-4xl font-bold">{plan.price}</span>
                <span className="text-slate-400 ml-2 text-sm">/{plan.period}</span>
              </div>

              <ul className="space-y-3 mb-8 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm">
                    <Check size={16} className="text-green-400 mt-0.5 shrink-0" />
                    <span className="text-slate-300">{f}</span>
                  </li>
                ))}
                {plan.missing.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm opacity-40">
                    <span className="w-4 h-4 mt-0.5 shrink-0 text-center leading-none">✕</span>
                    <span className="text-slate-500">{f}</span>
                  </li>
                ))}
              </ul>

              {(() => {
                const cta = getPlanCta(plan);
                return (
                  <Link
                    to={cta.to}
                    className={`w-full text-center py-3 rounded-xl font-semibold transition-all duration-300 ${plan.ctaClass}`}
                  >
                    {cta.label}
                  </Link>
                );
              })()}
            </div>
          ))}
        </div>

        <div className="text-center mt-14 text-slate-400 text-sm">
          All plans include a 14-day free trial. No credit card required.{" "}
          <Link to="/contact" className="text-cyan-400 hover:underline">
            Questions? Contact us
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default Pricing;
