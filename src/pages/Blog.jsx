import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Search, Clock, Tag, ChevronRight, BookOpen, TrendingUp, Layers } from "lucide-react";

export const BLOG_POSTS = [
  {
    slug: "understanding-fabric-gsm",
    title: "Understanding Fabric GSM: The Complete Guide",
    excerpt: "GSM (Grams per Square Meter) is the most critical fabric weight measurement. Learn how it affects quality, durability, and best use cases for different textiles.",
    category: "Education",
    author: "Harshwardhan Misal",
    date: "2026-06-20",
    readTime: "5 min read",
    tags: ["GSM", "Fabric Weight", "Quality"],
    featured: true,
    content: `
## What is Fabric GSM?

GSM stands for **Grams per Square Meter** — it's the standard measurement for fabric weight used globally in the textile industry.

### Why GSM Matters

- **Lightweight (< 150 GSM):** Chiffon, georgette, voile — ideal for summer garments and drapes
- **Medium weight (150–350 GSM):** Cotton shirts, bed sheets, standard apparel
- **Heavyweight (350+ GSM):** Denim, canvas, upholstery fabrics

### How ThreadCounty Measures GSM

Our Gemini Vision AI estimates GSM by analyzing thread density, fiber diameter, and weave pattern. While not a substitute for physical measurement, it provides an accurate baseline for quality assessment.

### Industry Standards

Different industries use different GSM benchmarks:
- **Fashion:** 180–250 GSM for everyday wear
- **Sportswear:** 120–200 GSM for performance fabrics
- **Denim:** 280–400 GSM for jeans
- **Industrial:** 500+ GSM for heavy-duty applications
    `,
  },
  {
    slug: "ai-in-textile-industry",
    title: "How AI is Revolutionizing the Textile Industry",
    excerpt: "From predictive quality control to automated defect detection, artificial intelligence is transforming how manufacturers analyze and produce fabrics.",
    category: "Technology",
    author: "Harshwardhan Misal",
    date: "2026-06-15",
    readTime: "7 min read",
    tags: ["AI", "Machine Learning", "Innovation"],
    featured: true,
    content: `
## AI in Textiles: A New Era

The textile industry is one of the world's oldest, yet it's undergoing a digital revolution powered by artificial intelligence.

### Key Applications

**1. Quality Control**
Computer vision systems can detect defects at microscopic levels — far beyond human capability. ThreadCounty's Gemini Vision AI analyzes thread structures to identify anomalies.

**2. Thread Density Analysis**
Automated counting of warp and weft threads eliminates human error and dramatically speeds up QC processes.

**3. Fabric Classification**
Deep learning models trained on millions of fabric samples can classify fabric types with >95% accuracy.

### The Future

As vision AI models improve, we expect automated fabric grading to become standard across the supply chain — from mill to retailer.
    `,
  },
  {
    slug: "thread-count-myths",
    title: "Thread Count Myths: What Buyers Need to Know",
    excerpt: "A higher thread count doesn't always mean better quality. We debunk common misconceptions about thread density and help you make smarter fabric buying decisions.",
    category: "Consumer Guide",
    author: "Harshwardhan Misal",
    date: "2026-06-10",
    readTime: "4 min read",
    tags: ["Thread Count", "Consumer Tips", "Quality"],
    featured: false,
    content: `
## The Thread Count Myth

For decades, consumers have been told higher thread count = better sheets. This is only partially true.

### The Truth About Thread Count

**Myth:** 1000 TC sheets are always better than 300 TC sheets.  
**Reality:** It depends on the fiber quality, ply, and weave.

Some manufacturers inflate thread count by counting individual plies within each thread. A genuine 300 TC long-staple Egyptian cotton sheet will feel superior to a multi-ply 1000 TC sheet.

### What Really Matters

1. **Fiber quality** — Long-staple cotton (Egyptian, Pima, Supima) > Short-staple
2. **Weave type** — Percale (crisp) vs. Sateen (silky)
3. **Authentic GSM** — Should match the stated thread count
4. **Brand transparency** — Reputable brands disclose fiber sourcing

### Using ThreadCounty to Verify

Our AI analyzes the actual visual thread structure, not just what's on the label. Upload any fabric image to get an honest assessment.
    `,
  },
  {
    slug: "sustainable-fabrics-2026",
    title: "Sustainable Fabrics to Watch in 2026",
    excerpt: "From mushroom leather to recycled ocean plastic, discover the innovative sustainable textiles that are reshaping fashion's environmental footprint.",
    category: "Sustainability",
    author: "Harshwardhan Misal",
    date: "2026-06-05",
    readTime: "6 min read",
    tags: ["Sustainability", "Eco-Friendly", "Innovation"],
    featured: false,
    content: `
## The Future of Sustainable Textiles

The fashion industry accounts for ~10% of global carbon emissions. In 2026, several groundbreaking materials are offering a path forward.

### Top Sustainable Fabrics

**1. Mylo (Mushroom Leather)**
Grown from mycelium, this leather alternative is biodegradable, durable, and requires minimal water. Brands like Stella McCartney and Bolt Threads are leading adoption.

**2. Recycled Ocean Plastic (ECONYL)**
Discarded fishing nets and ocean plastic are transformed into regenerated nylon — used in swimwear, activewear, and accessories.

**3. Piñatex (Pineapple Fiber)**
Leaves from pineapple harvests become a leather-like material. No additional land, water, or pesticides required.

**4. Hemp**
Fast-growing, requiring no pesticides, with a versatile fiber that gets softer with washing. Now legal in most countries and growing in fashion.

### Eco Ratings in ThreadCounty

Our AI assigns an Eco-Friendly Rating based on material composition, certifications detected from labels, and known sustainability profiles of fabric types.
    `,
  },
  {
    slug: "fabric-care-101",
    title: "Fabric Care 101: Washing, Drying, and Storage",
    excerpt: "Proper fabric care extends garment life by years. Our complete guide covers washing temperatures, drying methods, and storage tips for every major fabric type.",
    category: "Consumer Guide",
    author: "Harshwardhan Misal",
    date: "2026-05-28",
    readTime: "8 min read",
    tags: ["Care Instructions", "Maintenance", "Laundry"],
    featured: false,
    content: `
## The Fabric Care Bible

Proper care is the single most impactful factor in fabric longevity. A well-cared garment can last decades; a neglected one degrades in months.

### By Fabric Type

**Cotton**
- Wash: 30–40°C, can go higher for whites
- Dry: Tumble dry low or air dry
- Iron: Medium-high heat, slightly damp

**Silk**
- Wash: Cold water hand wash or dry clean only
- Dry: Never tumble dry; dry flat in shade
- Iron: Low heat with pressing cloth

**Wool**
- Wash: Cold wool cycle or hand wash
- Dry: Reshape and lay flat to dry
- Iron: Steam iron, no direct contact

**Polyester**
- Wash: 30–40°C
- Dry: Tumble dry low
- Iron: Low heat only

### ThreadCounty OCR Feature

Upload a fabric label photo and our AI will extract and explain the care symbols and instructions automatically.
    `,
  },
  {
    slug: "comparing-weave-patterns",
    title: "Weave Patterns Explained: Plain, Twill, Satin & More",
    excerpt: "The weave pattern fundamentally determines a fabric's feel, durability, and appearance. Here's a comprehensive breakdown of the most important textile weave types.",
    category: "Education",
    author: "Harshwardhan Misal",
    date: "2026-05-20",
    readTime: "6 min read",
    tags: ["Weave Patterns", "Textile Engineering", "Fabric Types"],
    featured: false,
    content: `
## Understanding Weave Patterns

How threads interlace determines everything: texture, strength, breathability, and drape.

### The Major Weave Types

**Plain Weave**
The simplest and most durable. Each warp thread goes over and under each weft thread alternately. 
- Examples: Muslin, gingham, organza
- Characteristics: Strong, breathable, minimal stretch

**Twill Weave**
Diagonal rib pattern created by passing weft over multiple warps.
- Examples: Denim, gabardine, chino
- Characteristics: Durable, wrinkle-resistant, good drape

**Satin Weave**
Long weft floats create a smooth, lustrous surface.
- Examples: Satin, sateen, charmeuse
- Characteristics: Glossy, soft, snags easily

**Knit**
Interlocking loops rather than interlacing threads.
- Examples: Jersey, rib knit, fleece
- Characteristics: Stretchy, comfortable, varied weight

### AI Detection

ThreadCounty's Gemini AI detects weave patterns from fabric images with high confidence, identifying subtle structural differences visible in close-up photos.
    `,
  },
];

const CATEGORIES = ["All", "Education", "Technology", "Consumer Guide", "Sustainability"];
export const CATEGORY_COLORS = {
  "Education": "bg-blue-500/20 text-blue-400 border-blue-500/30",
  "Technology": "bg-purple-500/20 text-purple-400 border-purple-500/30",
  "Consumer Guide": "bg-green-500/20 text-green-400 border-green-500/30",
  "Sustainability": "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
};

function PostCard({ post, featured = false }) {
  return (
    <Link
      to={`/blog/${post.slug}`}
      className={`group block bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden hover:border-cyan-500/40 transition-all duration-300 card-hover ${featured ? "lg:col-span-2" : ""}`}
    >
      {/* Decorative header */}
      <div className={`h-36 ${featured ? "h-48" : ""} relative overflow-hidden`}
        style={{
          background: `linear-gradient(135deg, rgba(6,182,212,0.15) 0%, rgba(99,102,241,0.15) 50%, rgba(168,85,247,0.1) 100%)`,
        }}
      >
        <div className="absolute inset-0 flex items-center justify-center opacity-20">
          <Layers size={featured ? 80 : 60} className="text-cyan-400" />
        </div>
        <div className="absolute top-4 left-4">
          <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${CATEGORY_COLORS[post.category] || "bg-slate-700 text-slate-400 border-slate-600"}`}>
            {post.category}
          </span>
        </div>
        {post.featured && (
          <div className="absolute top-4 right-4">
            <span className="flex items-center gap-1 text-xs font-semibold bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 px-2.5 py-1 rounded-full">
              <TrendingUp size={10} /> Featured
            </span>
          </div>
        )}
      </div>

      <div className="p-5">
        <div className="flex items-center gap-3 text-slate-500 text-xs mb-3">
          <span className="flex items-center gap-1"><Clock size={11} /> {post.readTime}</span>
          <span>·</span>
          <span>{new Date(post.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
        </div>

        <h3 className={`font-bold text-white group-hover:text-cyan-300 transition-colors duration-200 leading-snug mb-3 ${featured ? "text-xl" : "text-base"}`}>
          {post.title}
        </h3>
        <p className="text-slate-400 text-sm leading-relaxed line-clamp-3 mb-4">{post.excerpt}</p>

        <div className="flex items-center justify-between">
          <div className="flex gap-1.5 flex-wrap">
            {post.tags.slice(0, 2).map((tag) => (
              <span key={tag} className="flex items-center gap-1 text-xs text-slate-500 bg-slate-800 px-2.5 py-1 rounded-lg">
                <Tag size={9} /> {tag}
              </span>
            ))}
          </div>
          <span className="text-cyan-400 text-xs font-medium flex items-center gap-1 group-hover:gap-2 transition-all duration-200">
            Read <ChevronRight size={13} />
          </span>
        </div>
      </div>
    </Link>
  );
}

export default function Blog() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const filtered = useMemo(() => {
    return BLOG_POSTS.filter((p) => {
      const matchCat = category === "All" || p.category === category;
      const matchSearch =
        !search.trim() ||
        p.title.toLowerCase().includes(search.toLowerCase()) ||
        p.excerpt.toLowerCase().includes(search.toLowerCase()) ||
        p.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()));
      return matchCat && matchSearch;
    });
  }, [search, category]);

  const featured = filtered.filter((p) => p.featured);
  const rest = filtered.filter((p) => !p.featured);

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      {/* Hero */}
      <div className="relative overflow-hidden border-b border-slate-800">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-transparent to-purple-500/5" aria-hidden="true" />
        <div className="max-w-4xl mx-auto px-4 py-16 text-center">
          <div className="inline-flex items-center gap-2 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-semibold px-4 py-1.5 rounded-full mb-4">
            <BookOpen size={12} /> ThreadCounty Blog
          </div>
          <h1 className="text-4xl sm:text-5xl font-black mb-4">
            Textile <span className="gradient-text">Knowledge Hub</span>
          </h1>
          <p className="text-slate-400 text-lg max-w-xl mx-auto">
            Expert guides on fabric analysis, AI in textiles, sustainability, and fabric care — written by industry professionals.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-4 mb-10">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search articles…"
              className="w-full pl-11 pr-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors text-sm"
              aria-label="Search blog articles"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`shrink-0 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  category === c
                    ? "bg-cyan-500 text-white shadow-lg shadow-cyan-500/20"
                    : "bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-20">
            <BookOpen size={48} className="mx-auto mb-4 text-slate-700" />
            <h3 className="text-xl font-bold text-slate-400 mb-2">No articles found</h3>
            <p className="text-slate-600 text-sm">Try adjusting your search or category filter.</p>
          </div>
        ) : (
          <>
            {/* Featured posts */}
            {featured.length > 0 && !search && category === "All" && (
              <div className="mb-8">
                <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Featured</h2>
                <div className="grid lg:grid-cols-2 gap-5">
                  {featured.map((p) => <PostCard key={p.slug} post={p} featured />)}
                </div>
              </div>
            )}

            {/* All / filtered posts */}
            <div>
              {!search && category === "All" && rest.length > 0 && (
                <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Latest Articles</h2>
              )}
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {(search || category !== "All" ? filtered : rest).map((p) => (
                  <PostCard key={p.slug} post={p} />
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      <Footer />
    </div>
  );
}
