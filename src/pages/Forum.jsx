import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import {
  MessageSquare, ThumbsUp, Eye, Search, Filter,
  TrendingUp, Clock, Pin, ChevronRight, Tag, Users, Plus, X
} from "lucide-react";

const INITIAL_POSTS = [
  {
    id: 1,
    title: "How accurate is the GSM estimation from ThreadCounty AI?",
    body: "I've been using the fabric analysis tool for a few weeks now and comparing the AI-estimated GSM to physical measurements. Has anyone else done this comparison?",
    author: "TextilePro_Riya",
    avatar: "T",
    avatarColor: "from-purple-500 to-pink-600",
    category: "Q&A",
    date: "2026-06-28",
    likes: 24,
    replies: [
      { id: 1, author: "FabricExpert_Raj", avatarColor: "from-cyan-500 to-blue-600", avatar: "F", body: "In my testing, the AI estimates are within ±15% of physical measurements for standard woven fabrics. For knits and blends it can vary more.", date: "2026-06-28", likes: 12 },
      { id: 2, author: "Harshwardhan_Misal", avatarColor: "from-green-500 to-emerald-600", avatar: "H", body: "Great question! The AI uses visual thread density and fiber thickness estimation. We're continuously improving accuracy — latest model is within ±10% for most cotton fabrics.", date: "2026-06-29", likes: 18, isAdmin: true },
    ],
    views: 156,
    pinned: true,
    tags: ["AI", "GSM", "Accuracy"],
    liked: false,
  },
  {
    id: 2,
    title: "Comparing silk vs satin weave — anyone analyzed both?",
    body: "Working on a luxury bedding line and trying to decide between true silk and high-quality sateen. Would love to see comparison results from the tool.",
    author: "LuxuryTextiles_Meera",
    avatar: "L",
    avatarColor: "from-yellow-500 to-orange-600",
    category: "Discussion",
    date: "2026-06-27",
    likes: 19,
    replies: [
      { id: 1, author: "WeaveMaster_Arjun", avatarColor: "from-indigo-500 to-purple-600", avatar: "W", body: "I ran both through ThreadCounty last week. The AI correctly identified the structural differences — silk showed natural fiber irregularities that the sateen (polyester-based) didn't have.", date: "2026-06-27", likes: 8 },
    ],
    views: 89,
    pinned: false,
    tags: ["Silk", "Satin", "Comparison"],
    liked: false,
  },
  {
    id: 3,
    title: "Feature request: Export comparison as PDF",
    body: "It would be incredibly useful to download the fabric comparison results as a formatted PDF report for client presentations. Is this on the roadmap?",
    author: "DesignStudio_Priya",
    avatar: "D",
    avatarColor: "from-rose-500 to-pink-600",
    category: "Feature Request",
    date: "2026-06-25",
    likes: 47,
    replies: [
      { id: 1, author: "Harshwardhan_Misal", avatarColor: "from-green-500 to-emerald-600", avatar: "H", body: "This is a great suggestion and it's on our roadmap for Q3 2026! We'll notify you when it's ready.", date: "2026-06-25", likes: 22, isAdmin: true },
    ],
    views: 203,
    pinned: false,
    tags: ["Feature Request", "PDF", "Export"],
    liked: false,
  },
  {
    id: 4,
    title: "OCR label extraction — tips for best results",
    body: "I've been using the OCR feature to extract text from fabric labels. The results are best when the label is flat and well-lit. Has anyone found other tricks?",
    author: "QualityControl_Vikram",
    avatar: "Q",
    avatarColor: "from-teal-500 to-cyan-600",
    category: "Tips & Tricks",
    date: "2026-06-22",
    likes: 31,
    replies: [
      { id: 1, author: "ImgProc_Nisha", avatarColor: "from-amber-500 to-yellow-600", avatar: "I", body: "Macro photography mode on your phone helps a lot! Also, avoid flash — natural light works best for OCR accuracy.", date: "2026-06-23", likes: 14 },
      { id: 2, author: "LabelsExpert_Dev", avatarColor: "from-blue-500 to-indigo-600", avatar: "L", body: "I also recommend using a plain white background behind the label. Contrast helps the OCR model significantly.", date: "2026-06-24", likes: 9 },
    ],
    views: 178,
    pinned: false,
    tags: ["OCR", "Labels", "Tips"],
    liked: false,
  },
  {
    id: 5,
    title: "Denim GSM standards for different grades",
    body: "Does anyone have a reference chart for denim GSM standards? I'm trying to classify our inventory. The ThreadCounty AI gives good estimates but I want to cross-reference.",
    author: "DenimFactory_Kiran",
    avatar: "D",
    avatarColor: "from-blue-600 to-slate-700",
    category: "Q&A",
    date: "2026-06-18",
    likes: 22,
    replies: [
      { id: 1, author: "DenimExpert_Raj", avatarColor: "from-slate-500 to-blue-600", avatar: "D", body: "Standard reference: Light (< 280 GSM) — summer/fashion denim; Medium (280–340 GSM) — standard jeans; Heavy (340+ GSM) — workwear/selvedge. ThreadCounty's AI usually nails these ranges.", date: "2026-06-19", likes: 16 },
    ],
    views: 134,
    pinned: false,
    tags: ["Denim", "GSM", "Standards"],
    liked: false,
  },
];

const CATEGORIES = ["All", "Q&A", "Discussion", "Feature Request", "Tips & Tricks"];
const CATEGORY_COLORS = {
  "Q&A": "bg-blue-500/20 text-blue-400 border-blue-500/30",
  "Discussion": "bg-purple-500/20 text-purple-400 border-purple-500/30",
  "Feature Request": "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  "Tips & Tricks": "bg-green-500/20 text-green-400 border-green-500/30",
};

function Avatar({ letter, color, size = "w-8 h-8", text = "text-sm" }) {
  return (
    <div className={`${size} rounded-full bg-gradient-to-br ${color} flex items-center justify-center ${text} font-bold text-white shrink-0`}>
      {letter}
    </div>
  );
}

function ReplyCard({ reply }) {
  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(reply.likes);

  return (
    <div className={`flex gap-3 p-4 rounded-xl ${reply.isAdmin ? "bg-cyan-500/5 border border-cyan-500/20" : "bg-slate-800/40"}`}>
      <Avatar letter={reply.avatar} color={reply.avatarColor} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <span className="text-white text-sm font-semibold">{reply.author}</span>
          {reply.isAdmin && (
            <span className="text-xs bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 px-2 py-0.5 rounded-full">Team</span>
          )}
          <span className="text-slate-600 text-xs">{new Date(reply.date).toLocaleDateString()}</span>
        </div>
        <p className="text-slate-300 text-sm leading-relaxed">{reply.body}</p>
        <button
          onClick={() => { setLiked((v) => !v); setLikes((v) => v + (liked ? -1 : 1)); }}
          className={`flex items-center gap-1.5 mt-2 text-xs transition-colors ${liked ? "text-cyan-400" : "text-slate-600 hover:text-slate-400"}`}
        >
          <ThumbsUp size={12} /> {likes}
        </button>
      </div>
    </div>
  );
}

function PostCard({ post, onLike, onClick }) {
  return (
    <div
      className={`bg-slate-900 border rounded-2xl p-5 transition-all duration-200 cursor-pointer card-hover ${
        post.pinned ? "border-cyan-500/30 bg-cyan-500/5" : "border-slate-800 hover:border-slate-700"
      }`}
      onClick={() => onClick(post)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onClick(post)}
      aria-label={`Open discussion: ${post.title}`}
    >
      <div className="flex items-start gap-3">
        <Avatar letter={post.avatar} color={post.avatarColor} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            {post.pinned && <Pin size={12} className="text-cyan-400 shrink-0" />}
            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${CATEGORY_COLORS[post.category] || "bg-slate-700 text-slate-400 border-slate-600"}`}>
              {post.category}
            </span>
          </div>
          <h3 className="text-white font-bold text-base leading-snug mb-1 group-hover:text-cyan-300 transition-colors">
            {post.title}
          </h3>
          <p className="text-slate-400 text-sm line-clamp-2 mb-3 leading-relaxed">{post.body}</p>
          <div className="flex items-center gap-4 text-slate-500 text-xs flex-wrap">
            <span className="font-medium text-slate-400">{post.author}</span>
            <span className="flex items-center gap-1"><Clock size={11} /> {new Date(post.date).toLocaleDateString()}</span>
            <span className="flex items-center gap-1"><Eye size={11} /> {post.views}</span>
            <span className="flex items-center gap-1"><MessageSquare size={11} /> {post.replies.length}</span>
            <button
              onClick={(e) => { e.stopPropagation(); onLike(post.id); }}
              className={`flex items-center gap-1 transition-colors hover:text-cyan-400 ${post.liked ? "text-cyan-400" : ""}`}
              aria-label={`Like post: ${post.title}`}
            >
              <ThumbsUp size={11} /> {post.likes}
            </button>
          </div>
        </div>
      </div>
      {post.tags.length > 0 && (
        <div className="flex gap-1.5 flex-wrap mt-3 ml-11">
          {post.tags.map((tag) => (
            <span key={tag} className="flex items-center gap-1 text-xs text-slate-600 bg-slate-800 px-2 py-0.5 rounded-md">
              <Tag size={9} /> {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function PostDetail({ post, onClose, onLike }) {
  const [replyText, setReplyText] = useState("");
  const [replies, setReplies] = useState(post.replies);
  const [submitted, setSubmitted] = useState(false);

  const handleReply = () => {
    if (!replyText.trim()) return;
    const newReply = {
      id: Date.now(),
      author: "You",
      avatar: "Y",
      avatarColor: "from-cyan-500 to-blue-600",
      body: replyText.trim(),
      date: new Date().toISOString(),
      likes: 0,
    };
    setReplies((prev) => [...prev, newReply]);
    setReplyText("");
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center overflow-y-auto p-4" role="dialog" aria-modal="true" aria-label={post.title}>
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full my-8 shadow-2xl">
        <div className="p-6 border-b border-slate-800 flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              {post.pinned && <Pin size={12} className="text-cyan-400" />}
              <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${CATEGORY_COLORS[post.category] || "bg-slate-700 text-slate-400 border-slate-600"}`}>
                {post.category}
              </span>
            </div>
            <h2 className="text-xl font-bold text-white leading-snug">{post.title}</h2>
            <div className="flex items-center gap-3 mt-2 text-slate-500 text-xs flex-wrap">
              <span className="text-slate-400 font-medium">{post.author}</span>
              <span><Clock size={11} className="inline mr-1" />{new Date(post.date).toLocaleDateString()}</span>
              <span><Eye size={11} className="inline mr-1" />{post.views} views</span>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors p-1 shrink-0" aria-label="Close discussion">
            <X size={20} />
          </button>
        </div>

        <div className="p-6">
          <p className="text-slate-300 leading-relaxed mb-6 text-base">{post.body}</p>

          {post.tags.length > 0 && (
            <div className="flex gap-2 flex-wrap mb-6">
              {post.tags.map((tag) => (
                <span key={tag} className="flex items-center gap-1 text-xs text-slate-500 bg-slate-800 px-2.5 py-1 rounded-lg">
                  <Tag size={9} /> {tag}
                </span>
              ))}
            </div>
          )}

          {/* Replies */}
          {replies.length > 0 && (
            <div className="space-y-3 mb-6">
              <h4 className="text-sm font-semibold text-slate-400 mb-3 flex items-center gap-2">
                <MessageSquare size={14} /> {replies.length} {replies.length === 1 ? "Reply" : "Replies"}
              </h4>
              {replies.map((r) => <ReplyCard key={r.id} reply={r} />)}
            </div>
          )}

          {/* Add reply */}
          <div className="border-t border-slate-800 pt-5">
            <h4 className="text-sm font-semibold text-slate-300 mb-3">Add a Reply</h4>
            {submitted && (
              <div className="mb-3 text-green-400 text-sm flex items-center gap-2">
                ✓ Reply posted!
              </div>
            )}
            <textarea
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Share your thoughts, experience, or advice…"
              rows={3}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors resize-none"
              aria-label="Write your reply"
            />
            <div className="flex justify-end mt-3">
              <button
                onClick={handleReply}
                disabled={!replyText.trim()}
                className="bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold px-5 py-2 rounded-xl text-sm transition-all"
              >
                Post Reply
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Forum() {
  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("latest");
  const [selectedPost, setSelectedPost] = useState(null);
  const [showNewPost, setShowNewPost] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newBody, setNewBody] = useState("");
  const [newCat, setNewCat] = useState("Discussion");

  const handleLike = (id) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, liked: !p.liked, likes: p.likes + (p.liked ? -1 : 1) } : p
      )
    );
  };

  const handleNewPost = () => {
    if (!newTitle.trim() || !newBody.trim()) return;
    const post = {
      id: Date.now(),
      title: newTitle.trim(),
      body: newBody.trim(),
      author: "You",
      avatar: "Y",
      avatarColor: "from-cyan-500 to-blue-600",
      category: newCat,
      date: new Date().toISOString(),
      likes: 0,
      replies: [],
      views: 1,
      pinned: false,
      tags: [],
      liked: false,
    };
    setPosts((prev) => [post, ...prev]);
    setNewTitle("");
    setNewBody("");
    setShowNewPost(false);
  };

  const filtered = useMemo(() => {
    let data = [...posts];
    if (category !== "All") data = data.filter((p) => p.category === category);
    if (search.trim()) {
      const q = search.toLowerCase();
      data = data.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.body.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    if (sort === "popular") data.sort((a, b) => b.likes - a.likes);
    else if (sort === "replies") data.sort((a, b) => b.replies.length - a.replies.length);
    else data.sort((a, b) => new Date(b.date) - new Date(a.date));
    // Pinned always on top
    data.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
    return data;
  }, [posts, search, category, sort]);

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      {/* Hero */}
      <div className="relative overflow-hidden border-b border-slate-800">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 via-transparent to-cyan-500/5" aria-hidden="true" />
        <div className="max-w-4xl mx-auto px-4 py-14 text-center">
          <div className="inline-flex items-center gap-2 bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-semibold px-4 py-1.5 rounded-full mb-4">
            <Users size={12} /> ThreadCounty Community
          </div>
          <h1 className="text-4xl sm:text-5xl font-black mb-4">
            Community <span className="gradient-text">Forum</span>
          </h1>
          <p className="text-slate-400 text-lg max-w-xl mx-auto">
            Ask questions, share results, discuss fabrics, and connect with textile professionals worldwide.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-10">
        {/* Stats bar */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: "Discussions", value: posts.length, icon: <MessageSquare size={16} className="text-purple-400" /> },
            { label: "Total Replies", value: posts.reduce((a, p) => a + p.replies.length, 0), icon: <TrendingUp size={16} className="text-cyan-400" /> },
            { label: "Members", value: "1.2K+", icon: <Users size={16} className="text-green-400" /> },
          ].map((s) => (
            <div key={s.label} className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-center">
              <div className="flex items-center justify-center mb-1">{s.icon}</div>
              <p className="text-xl font-bold text-white">{s.value}</p>
              <p className="text-slate-500 text-xs">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search discussions…"
              className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors text-sm"
              aria-label="Search forum discussions"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-slate-300 text-sm focus:outline-none focus:border-cyan-500 cursor-pointer"
            aria-label="Sort discussions"
          >
            <option value="latest">Latest</option>
            <option value="popular">Most Liked</option>
            <option value="replies">Most Replies</option>
          </select>
          <button
            onClick={() => setShowNewPost(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-all hover:scale-105 shadow-lg shadow-cyan-500/20 shrink-0"
          >
            <Plus size={16} /> New Post
          </button>
        </div>

        {/* Category tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1 mb-6">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                category === c ? "bg-cyan-500 text-white shadow-lg shadow-cyan-500/20" : "bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Posts list */}
        {filtered.length === 0 ? (
          <div className="text-center py-20">
            <MessageSquare size={48} className="mx-auto mb-4 text-slate-700" />
            <h3 className="text-xl font-bold text-slate-400 mb-2">No discussions found</h3>
            <p className="text-slate-600 text-sm mb-6">Be the first to start one!</p>
            <button onClick={() => setShowNewPost(true)} className="bg-cyan-500 hover:bg-cyan-400 text-white font-semibold px-6 py-3 rounded-xl transition-all text-sm">
              Start Discussion
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onLike={handleLike}
                onClick={setSelectedPost}
              />
            ))}
          </div>
        )}
      </div>

      {/* New Post Modal */}
      {showNewPost && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="New discussion">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full shadow-2xl animate-[slideUp_0.2s_ease]">
            <div className="p-5 border-b border-slate-800 flex items-center justify-between">
              <h3 className="font-bold text-white flex items-center gap-2"><Plus size={16} className="text-cyan-400" /> New Discussion</h3>
              <button onClick={() => setShowNewPost(false)} className="text-slate-500 hover:text-white transition-colors" aria-label="Close new post form">
                <X size={18} />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-1.5 block">Category</label>
                <select
                  value={newCat}
                  onChange={(e) => setNewCat(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-cyan-500"
                >
                  {CATEGORIES.filter((c) => c !== "All").map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-1.5 block">Title</label>
                <input
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="What's your question or topic?"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-cyan-500 transition-colors"
                  aria-label="Discussion title"
                />
              </div>
              <div>
                <label className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-1.5 block">Description</label>
                <textarea
                  value={newBody}
                  onChange={(e) => setNewBody(e.target.value)}
                  placeholder="Provide more context, share your experience, or ask your question in detail…"
                  rows={4}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-cyan-500 transition-colors resize-none"
                  aria-label="Discussion body"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button onClick={() => setShowNewPost(false)} className="px-4 py-2 rounded-xl text-slate-400 hover:text-white text-sm transition-colors">
                  Cancel
                </button>
                <button
                  onClick={handleNewPost}
                  disabled={!newTitle.trim() || !newBody.trim()}
                  className="bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold px-5 py-2 rounded-xl text-sm transition-all"
                >
                  Post Discussion
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Post detail modal */}
      {selectedPost && (
        <PostDetail
          post={selectedPost}
          onClose={() => setSelectedPost(null)}
          onLike={handleLike}
        />
      )}

      <Footer />
    </div>
  );
}
