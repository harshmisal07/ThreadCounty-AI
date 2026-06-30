import { useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { ChevronDown, ChevronUp } from "lucide-react";

const categories = [
  {
    label: "AI Analysis",
    color: "text-cyan-400",
    items: [
      {
        q: "How does ThreadCounty's AI fabric analysis work?",
        a: "ThreadCounty uses Google Gemini Vision AI to analyze uploaded fabric images. The AI examines the pixel-level structure to detect weave patterns, thread density, fiber alignment, and overall fabric quality. It returns a full report including warp/weft counts, estimated GSM, grade, and recommendations.",
      },
      {
        q: "How accurate is the AI prediction?",
        a: "Gemini Vision AI delivers strong accuracy for standard fabrics (Cotton, Silk, Denim, Linen, Wool, Polyester). For best results, upload clear, well-lit, flat images of fabric without folds or obstructions. Blended or specialty fabrics may vary slightly in accuracy.",
      },
      {
        q: "Which fabric types are supported?",
        a: "We currently support Cotton, Silk, Polyester, Linen, Wool, Nylon, Denim, Rayon, and blended fabrics. Gemini AI will identify the primary composition and flag any ambiguity in the analysis summary.",
      },
      {
        q: "Can I analyze synthetic or blended fabrics?",
        a: "Yes. The AI is capable of analyzing blended fabrics and will provide a primary fiber type estimate along with the weave pattern, density, and quality score. Blended fabric results include a note about the composition confidence.",
      },
      {
        q: "What information is included in the analysis report?",
        a: "Each report includes: Fabric Type, Thread Density (TPI), Warp Count, Weft Count, Weave Pattern, Estimated GSM, Quality Score (0–100), AI Confidence, Grade (A+/A/B/C), Recommendations, Possible Defects, and a 2–3 sentence AI Summary.",
      },
    ],
  },
  {
    label: "Upload & Files",
    color: "text-green-400",
    items: [
      {
        q: "What file formats are supported?",
        a: "We support JPG, JPEG, PNG, and WebP image formats. For the highest accuracy, use high-resolution images with minimum 800×800 pixels. The fabric should fill most of the frame.",
      },
      {
        q: "What is the maximum file size?",
        a: "The maximum upload size is 10MB per image. If your image exceeds this, compress it using a tool like TinyPNG or Squoosh before uploading — this won't significantly affect analysis quality.",
      },
      {
        q: "Can I upload multiple images at once?",
        a: "Currently, each analysis is done one image at a time for maximum accuracy. Batch processing is planned for Professional and Enterprise plans in an upcoming release.",
      },
      {
        q: "How should I photograph a fabric for best results?",
        a: "Lay the fabric flat on a clean, contrasting surface. Use natural or even artificial lighting — avoid harsh shadows or glare. Shoot from directly above at a 90° angle. Zoom in close enough so the weave texture is clearly visible.",
      },
    ],
  },
  {
    label: "Pricing",
    color: "text-yellow-400",
    items: [
      {
        q: "Is there a free plan?",
        a: "Yes. The free plan gives you 5 fabric analyses per month with basic AI analysis, standard report, and JPG/PNG uploads. No credit card required — just sign up and start analyzing.",
      },
      {
        q: "What's included in the Student plan?",
        a: "The Student plan ($9/month) includes 50 fabric analyses per month, advanced AI analysis, all file formats, PDF report export, warp & weft count, and email support.",
      },
      {
        q: "Can I download PDF reports on the free plan?",
        a: "PDF download is available on Student and above plans. Free users can view results on screen but cannot download the premium PDF report with the ThreadCounty branding and detailed breakdown.",
      },
      {
        q: "Can I cancel anytime?",
        a: "Yes. All plans are month-to-month with no long-term contracts. You can upgrade, downgrade, or cancel at any time from your account settings without any penalty.",
      },
    ],
  },
  {
    label: "Reports & History",
    color: "text-purple-400",
    items: [
      {
        q: "Are my analysis reports automatically saved?",
        a: "Yes. Every successful analysis is automatically saved to your History page, linked to your account. You can access, search, filter, sort, download, and delete reports at any time.",
      },
      {
        q: "How long are reports stored?",
        a: "Reports are stored as long as your account is active. Free accounts retain the last 30 reports. Student accounts retain 6 months of history. Professional and Enterprise accounts have unlimited history.",
      },
      {
        q: "Can I view previous analyses?",
        a: "Yes. Go to Dashboard → History or the /history page to see all your past analyses with thumbnails, report IDs, fabric types, quality scores, dates, and options to download PDF or delete.",
      },
      {
        q: "Can I share my analysis report?",
        a: "Yes. Each Results page has a Share button that uses the Web Share API on mobile devices, or copies the report summary to your clipboard on desktop. You can also print or download the full PDF report.",
      },
    ],
  },
  {
    label: "Security",
    color: "text-red-400",
    items: [
      {
        q: "How is my uploaded fabric image protected?",
        a: "All images are encrypted in transit (HTTPS/TLS) and stored securely in Supabase Storage with Row Level Security enabled. Only you can access your uploaded images — other users cannot view your reports or images.",
      },
      {
        q: "Is my account data private?",
        a: "Yes. ThreadCounty uses Supabase Auth with industry-standard bcrypt password hashing. We never store plain-text passwords. Row Level Security (RLS) ensures strict data isolation between users.",
      },
      {
        q: "Is the Gemini AI analysis private?",
        a: "Images sent for AI analysis are processed by Google Gemini Vision API under Google's data privacy policies. Images are not retained by Google for training purposes when using API keys. Review Google's AI privacy policy for full details.",
      },
      {
        q: "How can I delete my account and data?",
        a: "Go to Profile → Account Settings → Delete Account. This permanently removes all your uploaded images, analysis history, and account data from our systems. This action cannot be undone.",
      },
    ],
  },
];

function FAQItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-slate-800 last:border-0">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between py-5 text-left gap-4 cursor-pointer hover:text-cyan-400 transition-colors duration-200"
        aria-expanded={open}
      >
        <span className="font-medium text-sm md:text-base">{q}</span>
        {open ? <ChevronUp size={18} className="text-cyan-400 shrink-0" /> : <ChevronDown size={18} className="text-slate-400 shrink-0" />}
      </button>
      {open && (
        <div className="pb-5">
          <p className="text-slate-400 text-sm leading-relaxed">{a}</p>
        </div>
      )}
    </div>
  );
}

function FAQ() {
  const [activeCategory, setActiveCategory] = useState(0);

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <section className="pt-28 pb-12 px-4 text-center">
        <span className="inline-block bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-semibold px-4 py-1.5 rounded-full mb-6">
          FAQ
        </span>
        <h1 className="text-5xl md:text-6xl font-bold mb-4">Frequently Asked <span className="text-cyan-400">Questions</span></h1>
        <p className="text-slate-400 max-w-xl mx-auto">Everything you need to know about ThreadCounty AI fabric analysis.</p>
      </section>

      <section className="pb-20 px-4">
        <div className="max-w-3xl mx-auto">
          {/* Category Tabs */}
          <div className="flex flex-wrap gap-2 mb-8 justify-center">
            {categories.map((cat, i) => (
              <button
                key={cat.label}
                onClick={() => setActiveCategory(i)}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 cursor-pointer ${
                  activeCategory === i
                    ? "bg-cyan-500 text-white shadow-lg shadow-cyan-500/25"
                    : "bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Items */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl px-6 py-2">
            <div className={`mb-1 pt-4 pb-2 border-b border-slate-800 flex items-center gap-2`}>
              <span className={`text-sm font-bold uppercase tracking-wider ${categories[activeCategory].color}`}>
                {categories[activeCategory].label}
              </span>
            </div>
            {categories[activeCategory].items.map((item) => (
              <FAQItem key={item.q} {...item} />
            ))}
          </div>

          {/* Still have questions? */}
          <div className="mt-10 bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center">
            <h3 className="text-xl font-bold mb-2">Still have questions?</h3>
            <p className="text-slate-400 text-sm mb-5">
              Can't find what you're looking for? Reach out directly — we're happy to help.
            </p>
            <a
              href="mailto:misalharsh07@gmail.com"
              className="inline-flex items-center gap-2 bg-cyan-500 hover:bg-cyan-600 transition-all duration-300 px-6 py-3 rounded-xl font-semibold text-sm"
            >
              Contact Us
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default FAQ;
