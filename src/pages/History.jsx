import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "../services/supabase";
import { useNavigate, Link } from "react-router-dom";
import { ConfirmModal, useConfirm } from "../components/ConfirmModal";
import { jsPDF } from "jspdf";
import {
  Search, Filter, Download, ArrowLeft, Clock, SortAsc, SortDesc,
  Eye, Trash2, FileText, Loader2, AlertCircle, ChevronDown
} from "lucide-react";
import { SkeletonCard } from "../components/SkeletonCard";

const PAGE_SIZE = 12;
const FABRIC_TYPES = ["All", "Cotton", "Silk", "Polyester", "Linen", "Wool", "Nylon", "Denim", "Rayon", "Blend"];

const GRADE_STYLE = {
  "A+": "text-green-400 bg-green-400/10 border-green-400/30",
  "A":  "text-blue-400 bg-blue-400/10 border-blue-400/30",
  "B":  "text-yellow-400 bg-yellow-400/10 border-yellow-400/30",
  "C":  "text-red-400 bg-red-400/10 border-red-400/30",
};

function getGrade(score) {
  const s = parseInt(score) || 0;
  return s >= 90 ? "A+" : s >= 80 ? "A" : s >= 70 ? "B" : "C";
}

function FabricCard({ item, onDelete, onDownload, navigate }) {
  const grade = getGrade(item.score);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);

  return (
    <div className="group bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden hover:border-cyan-500/40 transition-all duration-300 card-hover">
      {/* Image with lazy loading */}
      <div className="relative h-44 bg-slate-800 overflow-hidden">
        {!imgError ? (
          <>
            {!imgLoaded && (
              <div className="absolute inset-0 animate-shimmer" />
            )}
            <img
              src={item.image_url}
              alt={item.file_name}
              className={`w-full h-full object-cover transition-all duration-500 ${imgLoaded ? "opacity-100 scale-100" : "opacity-0 scale-105"} group-hover:scale-105`}
              loading="lazy"
              onLoad={() => setImgLoaded(true)}
              onError={() => setImgError(true)}
            />
          </>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <AlertCircle size={24} className="text-slate-600" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent" />
        <span className={`absolute top-3 right-3 text-xs font-bold px-2.5 py-1 rounded-lg border ${GRADE_STYLE[grade]}`}>
          Grade {grade}
        </span>
      </div>

      <div className="p-4">
        <h3 className="font-bold text-sm text-white truncate mb-0.5">{item.file_name}</h3>
        <p className="text-slate-500 text-xs mb-3 flex items-center gap-1">
          <Clock size={11} /> {new Date(item.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
        </p>

        <div className="grid grid-cols-2 gap-2 mb-4">
          {[
            { label: "Type", value: item.fabric_type || "—" },
            { label: "Score", value: item.score ? `${item.score}/100` : "—" },
            { label: "Density", value: item.density || "—" },
            { label: "Pattern", value: item.pattern || "—" },
          ].map((m) => (
            <div key={m.label} className="bg-slate-800/60 rounded-lg p-2">
              <p className="text-slate-500 text-[10px] uppercase tracking-wider">{m.label}</p>
              <p className="text-white text-xs font-medium truncate mt-0.5">{m.value}</p>
            </div>
          ))}
        </div>

        <div className="flex gap-1.5">
          <button
            onClick={() => window.open(item.image_url)}
            className="flex-1 bg-slate-800 hover:bg-slate-700 transition-colors py-2 rounded-lg text-xs flex items-center justify-center gap-1 cursor-pointer text-slate-300 hover:text-white"
            aria-label={`View image for ${item.file_name}`}
          >
            <Eye size={11} /> View
          </button>
          <button
            onClick={() => navigate("/results", { state: { imageUrl: item.image_url, result: { fabricType: item.fabric_type, density: item.density, pattern: item.pattern, score: item.score, status: item.status } } })}
            className="flex-1 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 hover:text-cyan-300 transition-colors py-2 rounded-lg text-xs flex items-center justify-center gap-1 cursor-pointer"
            aria-label={`View analysis for ${item.file_name}`}
          >
            🤖 Report
          </button>
          <button
            onClick={() => onDownload(item)}
            className="flex-1 bg-green-500/20 hover:bg-green-500/30 text-green-400 hover:text-green-300 transition-colors py-2 rounded-lg text-xs flex items-center justify-center gap-1 cursor-pointer"
            aria-label={`Download PDF for ${item.file_name}`}
          >
            <Download size={11} /> PDF
          </button>
          <button
            onClick={() => onDelete(item)}
            className="bg-red-500/20 hover:bg-red-500/30 text-red-400 hover:text-red-300 transition-colors py-2 px-2.5 rounded-lg text-xs flex items-center justify-center cursor-pointer"
            aria-label={`Delete ${item.file_name}`}
          >
            <Trash2 size={11} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function History() {
  const navigate = useNavigate();
  const { confirm, modalProps } = useConfirm();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("desc");
  const [filterType, setFilterType] = useState("All");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const loaderRef = useRef(null);

  const loadHistory = useCallback(async (reset = false) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { navigate("/login"); return; }

    if (reset) {
      setLoading(true);
      setPage(2);          // next page after reset will be page 2
    } else {
      setLoadingMore(true);
    }

    const currentPage = reset ? 1 : page;
    const from = (currentPage - 1) * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;

    let query = supabase
      .from("upload_history")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: sortOrder === "asc" })
      .range(from, to);

    if (filterType !== "All") query = query.eq("fabric_type", filterType);

    const { data, error } = await query;
    if (!error && data) {
      if (reset) {
        setHistory(data);
      } else {
        setHistory((prev) => [...prev, ...data]);
        setPage((p) => p + 1);   // advance only on non-reset loads
      }
      setHasMore(data.length === PAGE_SIZE);
    }

    if (reset) setLoading(false);
    setLoadingMore(false);
  }, [navigate, page, sortOrder, filterType]);

  useEffect(() => {
    loadHistory(true);
  }, [sortOrder, filterType]); // eslint-disable-line

  // Infinite scroll via IntersectionObserver
  useEffect(() => {
    if (!loaderRef.current || !hasMore) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !loadingMore && !loading) {
          loadHistory(false);
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(loaderRef.current);
    return () => observer.disconnect();
  }, [hasMore, loadingMore, loading, loadHistory]);

  const handleDelete = async (item) => {
    const ok = await confirm({ message: "This analysis report will be removed permanently.", confirmLabel: "Delete", danger: true });
    if (!ok) return;
    await supabase.from("upload_history").delete().eq("id", item.id);
    try {
      const fileName = item.image_url.split("/").pop();
      await supabase.storage.from("images").remove([fileName]);
    } catch {}
    setHistory((prev) => prev.filter((h) => h.id !== item.id));
  };

  const downloadReport = (item) => {
    const doc = new jsPDF();
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 210, 297, "F");
    doc.setFillColor(0, 188, 212);
    doc.rect(0, 0, 210, 8, "F");
    doc.setTextColor(0, 220, 255);
    doc.setFontSize(22);
    doc.setFont("helvetica", "bold");
    doc.text("ThreadCounty — Fabric Analysis Report", 20, 25);
    doc.setTextColor(160, 160, 180);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Generated: ${new Date().toLocaleString()}`, 20, 35);
    doc.setFillColor(30, 41, 59);
    doc.roundedRect(15, 45, 180, 120, 5, 5, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(13);
    doc.text(`Fabric Type: ${item.fabric_type || "N/A"}`, 25, 65);
    doc.text(`Thread Density: ${item.density || "N/A"}`, 25, 82);
    doc.text(`Pattern: ${item.pattern || "N/A"}`, 25, 99);
    doc.text(`Quality Score: ${item.score || "N/A"}/100`, 25, 116);
    doc.text(`Status: ${item.status || "N/A"}`, 25, 133);
    doc.text(`File: ${item.file_name || "N/A"}`, 25, 150);
    doc.setFillColor(0, 188, 212);
    doc.rect(0, 289, 210, 8, "F");
    doc.setFontSize(7);
    doc.setTextColor(255, 255, 255);
    doc.text("Generated by ThreadCounty AI  |  misalharsh07@gmail.com", 20, 294);
    doc.save(`threadcounty-${item.id}.pdf`);
  };

  // Client-side search filter (on already-loaded data)
  const filtered = search.trim()
    ? history.filter(
        (item) =>
          item.file_name?.toLowerCase().includes(search.toLowerCase()) ||
          item.fabric_type?.toLowerCase().includes(search.toLowerCase()) ||
          item.pattern?.toLowerCase().includes(search.toLowerCase())
      )
    : history;

  return (
    <>
    <div className="min-h-screen bg-slate-950 text-white px-4 py-10">
      <div className="max-w-7xl mx-auto">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-slate-400 hover:text-cyan-400 transition-colors mb-8 text-sm group"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          Back to Dashboard
        </Link>

        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/20 flex items-center justify-center">
                <Clock className="text-cyan-400" size={20} />
              </div>
              Analysis History
            </h1>
            <p className="text-slate-400 mt-1 ml-[52px]">{history.length} analyses loaded</p>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-slate-900/60 backdrop-blur-sm rounded-2xl p-4 border border-slate-800 mb-8 flex flex-wrap gap-3 items-center">
          <div className="flex-1 min-w-[200px] relative">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, fabric type, pattern…"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors text-sm"
              aria-label="Search history"
            />
          </div>

          <div className="relative">
            <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="pl-9 pr-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-cyan-500 transition-colors text-sm appearance-none cursor-pointer"
              aria-label="Filter by fabric type"
            >
              {FABRIC_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <button
            onClick={() => setSortOrder((s) => s === "desc" ? "asc" : "desc")}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 hover:border-cyan-500 hover:text-white transition-all text-sm"
            aria-label={`Sort ${sortOrder === "desc" ? "oldest first" : "newest first"}`}
          >
            {sortOrder === "desc" ? <SortDesc size={15} /> : <SortAsc size={15} />}
            <span className="hidden sm:inline">{sortOrder === "desc" ? "Newest First" : "Oldest First"}</span>
          </button>
        </div>

        {/* Content */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-slate-900 rounded-2xl p-16 border border-slate-800 text-center">
            <FileText size={48} className="mx-auto mb-4 text-slate-700" />
            <h3 className="text-xl font-bold mb-2">No results found</h3>
            <p className="text-slate-400 text-sm">
              {search || filterType !== "All"
                ? "Try adjusting your search or filter."
                : "Upload your first fabric image to get started."}
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filtered.map((item) => (
                <FabricCard
                  key={item.id}
                  item={item}
                  onDelete={handleDelete}
                  onDownload={downloadReport}
                  navigate={navigate}
                />
              ))}
            </div>

            {/* Infinite scroll trigger */}
            {!search && (
              <div ref={loaderRef} className="mt-8 flex items-center justify-center py-4">
                {loadingMore ? (
                  <div className="flex items-center gap-2 text-slate-400 text-sm">
                    <Loader2 size={16} className="animate-spin text-cyan-400" />
                    Loading more…
                  </div>
                ) : hasMore ? (
                  <div className="flex items-center gap-2 text-slate-600 text-xs">
                    <ChevronDown size={14} className="animate-bounce" /> Scroll for more
                  </div>
                ) : (
                  history.length > PAGE_SIZE && (
                    <p className="text-slate-600 text-xs">All {history.length} analyses loaded</p>
                  )
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
    <ConfirmModal {...modalProps} />
    </>
  );
}
