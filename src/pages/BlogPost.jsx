import { useParams, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { BLOG_POSTS, CATEGORY_COLORS } from "./Blog";
import { ArrowLeft, Clock, Tag, BookOpen, ChevronRight } from "lucide-react";

function renderMarkdown(text) {
  // Very simple markdown renderer — headings, bold, lists
  const lines = text.trim().split("\n");
  const elements = [];
  let listItems = [];

  const flushList = () => {
    if (listItems.length > 0) {
      elements.push(
        <ul key={`list-${elements.length}`} className="space-y-2 mb-5 ml-4">
          {listItems.map((item, i) => (
            <li key={i} className="flex items-start gap-2 text-slate-300 text-base leading-relaxed">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0" />
              <span dangerouslySetInnerHTML={{ __html: parseBold(item) }} />
            </li>
          ))}
        </ul>
      );
      listItems = [];
    }
  };

  const parseBold = (str) =>
    str.replace(/\*\*(.*?)\*\*/g, '<strong class="text-white font-semibold">$1</strong>');

  for (const line of lines) {
    if (line.startsWith("## ")) {
      flushList();
      elements.push(
        <h2 key={`h2-${elements.length}`} className="text-2xl font-bold text-white mt-8 mb-4 flex items-center gap-2">
          <span className="w-1 h-6 bg-cyan-400 rounded-full shrink-0" />
          {line.slice(3)}
        </h2>
      );
    } else if (line.startsWith("### ")) {
      flushList();
      elements.push(
        <h3 key={`h3-${elements.length}`} className="text-lg font-bold text-cyan-300 mt-6 mb-3">
          {line.slice(4)}
        </h3>
      );
    } else if (line.startsWith("**") && line.endsWith("**") && !line.slice(2, -2).includes("**")) {
      flushList();
      elements.push(
        <p key={`bold-${elements.length}`} className="font-bold text-white text-base mb-2">
          {line.slice(2, -2)}
        </p>
      );
    } else if (line.startsWith("- ")) {
      listItems.push(line.slice(2));
    } else if (line.trim() === "") {
      flushList();
    } else {
      flushList();
      if (line.trim()) {
        elements.push(
          <p
            key={`p-${elements.length}`}
            className="text-slate-300 text-base leading-relaxed mb-4"
            dangerouslySetInnerHTML={{ __html: parseBold(line) }}
          />
        );
      }
    }
  }
  flushList();
  return elements;
}

export default function BlogPost() {
  const { slug } = useParams();
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  const related = BLOG_POSTS.filter((p) => p.slug !== slug && p.category === post?.category).slice(0, 2);

  if (!post) {
    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <Navbar />
        <div className="max-w-2xl mx-auto px-4 py-32 text-center">
          <BookOpen size={48} className="mx-auto mb-4 text-slate-700" />
          <h1 className="text-3xl font-bold mb-3">Article Not Found</h1>
          <p className="text-slate-400 mb-8">This article doesn't exist or may have been removed.</p>
          <Link to="/blog" className="bg-cyan-500 hover:bg-cyan-600 px-6 py-3 rounded-xl font-semibold transition-all">
            Back to Blog
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <article className="max-w-3xl mx-auto px-4 py-12">
        {/* Back */}
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 text-slate-400 hover:text-cyan-400 text-sm mb-8 transition-colors group"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          Back to Blog
        </Link>

        {/* Category & meta */}
        <div className="flex items-center gap-3 mb-5 flex-wrap">
          <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${CATEGORY_COLORS?.[post.category] || "bg-slate-700 text-slate-400 border-slate-600"}`}>
            {post.category}
          </span>
          <span className="flex items-center gap-1.5 text-slate-500 text-xs">
            <Clock size={11} /> {post.readTime}
          </span>
          <span className="text-slate-600 text-xs">
            {new Date(post.date).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
          </span>
        </div>

        {/* Title */}
        <h1 className="text-3xl sm:text-4xl font-black text-white leading-tight mb-4">{post.title}</h1>

        {/* Excerpt */}
        <p className="text-slate-400 text-lg leading-relaxed mb-6 border-l-2 border-cyan-500/40 pl-4">
          {post.excerpt}
        </p>

        {/* Author */}
        <div className="flex items-center gap-3 mb-10 pb-8 border-b border-slate-800">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white font-bold text-sm">
            {post.author[0]}
          </div>
          <div>
            <p className="text-white text-sm font-semibold">{post.author}</p>
            <p className="text-slate-500 text-xs">ThreadCounty · Textile AI Expert</p>
          </div>
        </div>

        {/* Content */}
        <div className="prose-like">
          {renderMarkdown(post.content)}
        </div>

        {/* Tags */}
        <div className="flex gap-2 flex-wrap mt-8 pt-6 border-t border-slate-800">
          {post.tags.map((tag) => (
            <span key={tag} className="flex items-center gap-1.5 text-xs text-slate-400 bg-slate-800 hover:bg-slate-700 border border-slate-700 px-3 py-1.5 rounded-lg transition-colors cursor-default">
              <Tag size={10} /> {tag}
            </span>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-10 bg-gradient-to-br from-cyan-500/10 via-blue-500/10 to-purple-500/10 border border-cyan-500/20 rounded-2xl p-6 text-center">
          <h3 className="text-xl font-bold mb-2">Analyze Your Fabric Now</h3>
          <p className="text-slate-400 text-sm mb-4">Try ThreadCounty's AI fabric analysis — free, instant, and powered by Gemini Vision AI.</p>
          <Link to="/" className="inline-flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold px-6 py-3 rounded-xl transition-all hover:scale-105">
            Try It Free <ChevronRight size={16} />
          </Link>
        </div>

        {/* Related Posts */}
        {related.length > 0 && (
          <div className="mt-12">
            <h3 className="text-lg font-bold mb-5 text-slate-200">Related Articles</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              {related.map((p) => (
                <Link
                  key={p.slug}
                  to={`/blog/${p.slug}`}
                  className="group bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-cyan-500/40 transition-all duration-200 card-hover"
                >
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${CATEGORY_COLORS?.[p.category] || "bg-slate-700 text-slate-400 border-slate-600"} mb-3 inline-block`}>
                    {p.category}
                  </span>
                  <h4 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors leading-snug mb-2">{p.title}</h4>
                  <p className="text-slate-500 text-xs flex items-center gap-1">{p.readTime} <ChevronRight size={11} className="group-hover:translate-x-0.5 transition-transform" /></p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </article>

      <Footer />
    </div>
  );
}
