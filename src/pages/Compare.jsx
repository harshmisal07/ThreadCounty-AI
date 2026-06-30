import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Upload,
  X,
  Cpu,
  ArrowLeftRight,
  Trophy,
  ChevronLeft,
  AlertCircle,
  CheckCircle,
  Layers,
  FlaskConical,
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { analyzeWithFallback, compressImage } from "../services/gemini";
import {
  analyzeImageCharacteristics,
  generateImageBasedAnalysis,
} from "../services/imageAnalysis";
import { useNotifications } from "../context/NotificationContext";

const FIELDS = [
  { key: "fabricType", label: "Fabric Type", icon: "🧵" },
  { key: "pattern", label: "Weave Pattern", icon: "🔲" },
  { key: "threadDensity", label: "Thread Density", icon: "📊" },
  { key: "estimatedGSM", label: "Estimated GSM", icon: "⚖️", unit: " g/m²" },
  { key: "warpCount", label: "Warp Count", icon: "↕", unit: " TPI" },
  { key: "weftCount", label: "Weft Count", icon: "↔", unit: " TPI" },
  { key: "qualityScore", label: "Quality Score", icon: "⭐", unit: "/100" },
  { key: "confidence", label: "AI Confidence", icon: "🤖", unit: "%" },
  { key: "grade", label: "Grade", icon: "🏅" },
  { key: "costEstimation", label: "Cost Estimation", icon: "💰" },
  { key: "sustainabilityScore", label: "Sustainability Score", icon: "🌱" },
  { key: "ecoFriendlyRating", label: "Eco-Friendly Rating", icon: "♻️" },
  { key: "defectDetection", label: "Defect Detection", icon: "🧪" },
  { key: "bestUseRecommendation", label: "Best Use", icon: "👕" },
  { key: "marketQualityPrediction", label: "Market Quality", icon: "📈" },
  { key: "fabricAuthenticity", label: "Authenticity", icon: "⭐" },
];

function DropZone({ label, image, file, onFile, onClear, disabled }) {
  const ref = useRef(null);
  const [drag, setDrag] = useState(false);

  const process = (f) => {
    if (!f || !f.type.startsWith("image/")) return;
    onFile(f);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDrag(true);
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        process(e.dataTransfer.files[0]);
      }}
      onClick={() => !image && !disabled && ref.current?.click()}
      className={`relative border-2 border-dashed rounded-2xl transition-all duration-300 ${
        drag
          ? "border-cyan-400 bg-cyan-400/10 scale-105"
          : image
            ? "border-green-400/60 bg-slate-900"
            : disabled
              ? "border-slate-700 bg-slate-900/40 cursor-not-allowed opacity-50"
              : "border-cyan-500/40 bg-slate-900 hover:border-cyan-400 hover:bg-slate-800/50 cursor-pointer"
      }`}
    >
      <input
        ref={ref}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => process(e.target.files[0])}
      />

      <div className="p-6 min-h-[200px] flex flex-col items-center justify-center">
        {!image ? (
          <div className="text-center">
            <div className="w-14 h-14 bg-slate-800 rounded-xl flex items-center justify-center mx-auto mb-3">
              <Upload size={24} className="text-cyan-400" />
            </div>
            <p className="text-sm font-semibold text-white mb-1">{label}</p>
            <p className="text-slate-500 text-xs">
              Drag & drop or click to upload
            </p>
          </div>
        ) : (
          <div className="relative w-full">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onClear();
              }}
              className="absolute -top-2 -right-2 z-10 w-7 h-7 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center"
            >
              <X size={13} />
            </button>
            <img
              src={image}
              alt={label}
              className="max-h-48 w-full object-contain rounded-xl border border-green-400/40"
            />
            {file && (
              <p className="text-slate-500 text-xs mt-2 text-center truncate">
                {file.name}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function ScoreBar({ value, max = 100, color = "bg-cyan-400" }) {
  const pct = max ? Math.min(100, (Number(value) / max) * 100) : 0;
  return (
    <div className="w-full bg-slate-700 rounded-full h-1.5 mt-1">
      <div
        className={`${color} h-1.5 rounded-full transition-all duration-700`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

function ComparisonTable({ a, b }) {
  const getGradeColor = (g) =>
    g === "A+"
      ? "text-green-400"
      : g === "A"
        ? "text-blue-400"
        : g === "B"
          ? "text-yellow-400"
          : "text-red-400";

  const scoreA =
    (Number(a?.qualityScore) || 0) * 0.45 +
    (Number(a?.sustainabilityScore) || 0) * 0.25 +
    (Number(a?.confidence) || 0) * 0.2 +
    (a?.fabricType?.toLowerCase().includes("cotton") ? 15 : 0) +
    (a?.ecoFriendlyRating === "High"
      ? 10
      : a?.ecoFriendlyRating === "Medium"
        ? 5
        : 0);

  const scoreB =
    (Number(b?.qualityScore) || 0) * 0.45 +
    (Number(b?.sustainabilityScore) || 0) * 0.25 +
    (Number(b?.confidence) || 0) * 0.2 +
    (b?.fabricType?.toLowerCase().includes("cotton") ? 15 : 0) +
    (b?.ecoFriendlyRating === "High"
      ? 10
      : b?.ecoFriendlyRating === "Medium"
        ? 5
        : 0);

  const winner = scoreA > scoreB ? "A" : scoreB > scoreA ? "B" : null;
  const winnerData = winner === "A" ? a : winner === "B" ? b : null;
  return (
    <div className="mt-8">
      {winnerData && (
        <div className="mb-6 bg-gradient-to-r from-green-900/30 to-cyan-900/30 border border-green-500/40 rounded-2xl p-6">
          <h2 className="text-2xl font-bold text-green-400 mb-4">
            🏆 AI Final Recommendation
          </h2>

          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-slate-400">Winner Fabric:</span>
              <p className="text-xl font-bold text-white">Fabric {winner}</p>
            </div>

            <div>
              <span className="text-slate-400">Quality Grade:</span>
              <p className="text-white">{winnerData.grade}</p>
            </div>

            <div>
              <span className="text-slate-400">Estimated Cost:</span>
              <p className="text-white">{winnerData.costEstimation}</p>
            </div>

            <div>
              <span className="text-slate-400">Eco Rating:</span>
              <p className="text-green-400">{winnerData.ecoFriendlyRating}</p>
            </div>

            <div>
              <span className="text-slate-400">Market Quality:</span>
              <p className="text-cyan-400">
                {winnerData.marketQualityPrediction}
              </p>
            </div>

            <div>
              <span className="text-slate-400">Authenticity:</span>
              <p className="text-yellow-400">{winnerData.fabricAuthenticity}</p>
            </div>
          </div>
        </div>
      )}

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        {/* Header */}
        <div className="grid grid-cols-3 bg-slate-800/60 text-xs font-semibold uppercase tracking-wider text-slate-400">
          <div className="p-4">Property</div>
          <div
            className={`p-4 text-center ${winner === "A" ? "text-yellow-400" : "text-white"}`}
          >
            Fabric A {winner === "A" && "🏆"}
          </div>
          <div
            className={`p-4 text-center ${winner === "B" ? "text-yellow-400" : "text-white"}`}
          >
            Fabric B {winner === "B" && "🏆"}
          </div>
        </div>

        {FIELDS.map((f, i) => {
          const va = a?.[f.key];
          const vb = b?.[f.key];
          const na = Array.isArray(va)
            ? va.join(", ")
            : va !== null && va !== undefined
              ? `${va}${f.unit || ""}`
              : "N/A";

          const nb = Array.isArray(vb)
            ? vb.join(", ")
            : vb !== null && vb !== undefined
              ? `${vb}${f.unit || ""}`
              : "N/A";
          const numA = Number(va);
          const numB = Number(vb);
          const isNum =
            !isNaN(numA) && !isNaN(numB) && va !== null && vb !== null;
          const aBetter = isNum && numA > numB;
          const bBetter = isNum && numB > numA;

          return (
            <div
              key={f.key}
              className={`grid grid-cols-3 border-t border-slate-800 ${i % 2 === 0 ? "" : "bg-slate-900/40"}`}
            >
              <div className="p-4 text-slate-400 text-sm flex items-center gap-2">
                <span>{f.icon}</span> {f.label}
              </div>
              <div
                className={`p-4 text-center ${aBetter ? "text-green-400 font-bold" : "text-slate-200"}`}
              >
                {f.key === "grade" ? (
                  <span
                    className={`font-bold text-lg ${getGradeColor(String(va))}`}
                  >
                    {na}
                  </span>
                ) : (
                  na
                )}

                {f.key === "qualityScore" && va !== null && (
                  <ScoreBar
                    value={va}
                    color={aBetter ? "bg-green-400" : "bg-cyan-400"}
                  />
                )}
              </div>
              <div
                className={`p-4 text-center ${bBetter ? "text-green-400 font-bold" : "text-slate-200"}`}
              >
                {f.key === "grade" ? (
                  <span
                    className={`font-bold text-lg ${getGradeColor(String(vb))}`}
                  >
                    {nb}
                  </span>
                ) : (
                  nb
                )}

                {f.key === "qualityScore" && vb !== null && (
                  <ScoreBar
                    value={vb}
                    color={bBetter ? "bg-green-400" : "bg-cyan-400"}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Summaries */}
      <div className="grid md:grid-cols-2 gap-4 mt-4">
        {[a, b].map(
          (r, idx) =>
            r?.summary && (
              <div
                key={idx}
                className="bg-slate-900 border border-slate-800 rounded-xl p-4"
              >
                <p className="text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-2">
                  Fabric {idx === 0 ? "A" : "B"} — AI Summary
                </p>
                <p className="text-slate-300 text-sm leading-relaxed">
                  {r.summary}
                </p>
              </div>
            ),
        )}
      </div>

      {/* Recommendations */}
      <div className="grid md:grid-cols-2 gap-4 mt-4">
        {[a, b].map(
          (r, idx) =>
            r?.recommendations?.length > 0 && (
              <div
                key={idx}
                className="bg-slate-900 border border-slate-800 rounded-xl p-4"
              >
                <p className="text-green-400 text-xs font-semibold uppercase tracking-wider mb-2">
                  Fabric {idx === 0 ? "A" : "B"} — Recommendations
                </p>
                <ul className="space-y-1.5">
                  {r.recommendations.map((rec, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-slate-300 text-sm"
                    >
                      <CheckCircle
                        size={13}
                        className="text-green-400 mt-0.5 shrink-0"
                      />
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            ),
        )}
      </div>
    </div>
  );
}

export default function Compare() {
  const { addNotification } = useNotifications() || {};
  const [fileA, setFileA] = useState(null);
  const [fileB, setFileB] = useState(null);
  const [imageA, setImageA] = useState(null);
  const [imageB, setImageB] = useState(null);
  const [resultA, setResultA] = useState(null);
  const [resultB, setResultB] = useState(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [isMock, setIsMock] = useState(false);

  const handleFile = (idx, file) => {
    const url = URL.createObjectURL(file);
    if (idx === 0) {
      setFileA(file);
      setImageA(url);
      setResultA(null);
    } else {
      setFileB(file);
      setImageB(url);
      setResultB(null);
    }
    setDone(false);
    setError("");
  };

  const clearFile = (idx) => {
    if (idx === 0) {
      setFileA(null);
      setImageA(null);
      setResultA(null);
    } else {
      setFileB(null);
      setImageB(null);
      setResultB(null);
    }
    setDone(false);
  };

  const analyze = async () => {
    if (!fileA || !fileB) {
      setError("Please upload both fabric images to compare.");
      return;
    }
    setLoading(true);
    setError("");
    setDone(false);
    setResultA(null);
    setResultB(null);
    setIsMock(false);

    try {
      // Step 1: Extract pixel-level characteristics from both images (browser canvas — always works)
      setProgress("Reading image characteristics…");
      const [charsA, charsB] = await Promise.all([
        analyzeImageCharacteristics(fileA),
        analyzeImageCharacteristics(fileB),
      ]);

      let finalA, finalB;
      const hasKey = Boolean(import.meta.env.VITE_GEMINI_API_KEY);

      if (hasKey) {
        // API key present — try Gemini Vision, fall back to image-based on any failure
        setProgress("Compressing images…");
        const [compA, compB] = await Promise.all([
          compressImage(fileA),
          compressImage(fileB),
        ]);

        setProgress("Analyzing fabrics with Gemini AI…");
        const [rA, rB] = await Promise.all([
          analyzeWithFallback(compA),
          analyzeWithFallback(compB),
        ]);

        // Only Gemini can definitively confirm an image is not fabric
        if (rA.isFabric === false) {
          setError(
            "Fabric A doesn't appear to be a textile image. Please upload a clear fabric photo.",
          );
          setLoading(false);
          return;
        }
        if (rB.isFabric === false) {
          setError(
            "Fabric B doesn't appear to be a textile image. Please upload a clear fabric photo.",
          );
          setLoading(false);
          return;
        }

        // Replace any random mock with deterministic image-based analysis
        finalA =
          rA.aiSource === "mock" ? generateImageBasedAnalysis(charsA) : rA;
        finalB =
          rB.aiSource === "mock" ? generateImageBasedAnalysis(charsB) : rB;
      } else {
        // No API key — skip Gemini entirely, go straight to image-based engine
        setProgress("Generating image-based analysis…");
        finalA = generateImageBasedAnalysis(charsA);
        finalB = generateImageBasedAnalysis(charsB);
      }

      setResultA(finalA);
      setResultB(finalB);
      setIsMock(
        finalA.aiSource !== "gemini-vision" ||
          finalB.aiSource !== "gemini-vision",
      );
      setDone(true);

      const scoreA =
        (Number(finalA.qualityScore) || 0) +
        (Number(finalA.sustainabilityScore) || 0) +
        (Number(finalA.confidence) || 0);
      const scoreB =
        (Number(finalB.qualityScore) || 0) +
        (Number(finalB.sustainabilityScore) || 0) +
        (Number(finalB.confidence) || 0);
      const winner =
        scoreA > scoreB
          ? `Fabric A (${finalA.fabricType})`
          : scoreB > scoreA
            ? `Fabric B (${finalB.fabricType})`
            : "Tie";
      addNotification?.(
        "Comparison Complete",
        `Winner: ${winner} — A: ${finalA.qualityScore}/100 vs B: ${finalB.qualityScore}/100`,
        "success",
      );
    } catch (err) {
      console.error("[Compare] Analysis error:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
      setProgress("");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="mb-8">
          <Link
            to="/"
            className="flex items-center gap-2 text-slate-400 hover:text-cyan-400 text-sm mb-4 transition-colors"
          >
            <ChevronLeft size={16} /> Back to Home
          </Link>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
              <ArrowLeftRight size={20} className="text-purple-400" />
            </div>
            <h1 className="text-3xl font-bold">Fabric Comparison</h1>
          </div>
          <p className="text-slate-400">
            Upload two fabric images and get a detailed side-by-side AI
            comparison.
          </p>
        </div>

        {/* Upload zone */}
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <p className="text-sm font-semibold text-cyan-400 mb-2 flex items-center gap-2">
              <span className="w-5 h-5 bg-cyan-500 rounded text-xs flex items-center justify-center font-bold text-white">
                A
              </span>
              Fabric A
            </p>
            <DropZone
              label="Upload Fabric A"
              image={imageA}
              file={fileA}
              onFile={(f) => handleFile(0, f)}
              onClear={() => clearFile(0)}
              disabled={loading}
            />
          </div>
          <div>
            <p className="text-sm font-semibold text-purple-400 mb-2 flex items-center gap-2">
              <span className="w-5 h-5 bg-purple-500 rounded text-xs flex items-center justify-center font-bold text-white">
                B
              </span>
              Fabric B
            </p>
            <DropZone
              label="Upload Fabric B"
              image={imageB}
              file={fileB}
              onFile={(f) => handleFile(1, f)}
              onClear={() => clearFile(1)}
              disabled={loading}
            />
          </div>
        </div>

        {error && (
          <div className="mt-4 flex items-start gap-3 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-4 text-sm">
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            {error}
          </div>
        )}

        {loading && (
          <div className="mt-4 bg-slate-900 border border-slate-800 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <Cpu size={16} className="text-cyan-400 animate-pulse" />
              <span className="text-cyan-400 text-sm font-medium">
                {progress}
              </span>
            </div>
            <div className="mt-3 bg-slate-800 rounded-full h-2">
              <div className="bg-gradient-to-r from-cyan-500 to-purple-500 h-2 rounded-full animate-pulse w-3/4" />
            </div>
          </div>
        )}

        <div className="mt-6 flex justify-center">
          <button
            onClick={analyze}
            disabled={loading || !fileA || !fileB}
            className="flex items-center gap-3 bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 disabled:opacity-40 disabled:cursor-not-allowed px-10 py-3.5 rounded-xl font-semibold transition-all hover:scale-105 disabled:scale-100 shadow-lg shadow-cyan-500/20"
          >
            <ArrowLeftRight size={18} />
            {loading ? "Analyzing…" : "Compare Fabrics with AI"}
          </button>
        </div>

        {done && resultA && resultB && (
          <>
            {isMock && (
              <div className="mt-6 flex items-center justify-center">
                <span className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold px-4 py-1.5 rounded-full">
                  <FlaskConical size={12} />
                  Mock AI Mode — image-based analysis (Gemini API not
                  configured)
                </span>
              </div>
            )}
            <ComparisonTable a={resultA} b={resultB} />
          </>
        )}

        {!fileA && !fileB && (
          <div className="mt-10 bg-slate-900/60 border border-slate-800 rounded-2xl p-8 text-center">
            <Layers size={40} className="mx-auto mb-4 text-slate-600" />
            <h3 className="text-slate-300 font-semibold mb-2">How it works</h3>
            <div className="grid grid-cols-3 gap-4 mt-6 max-w-lg mx-auto">
              {[
                { step: "1", label: "Upload Fabric A", icon: "📷" },
                { step: "2", label: "Upload Fabric B", icon: "📷" },
                { step: "3", label: "Get AI Comparison", icon: "🤖" },
              ].map((s) => (
                <div key={s.step} className="text-center">
                  <div className="text-2xl mb-2">{s.icon}</div>
                  <div className="w-6 h-6 bg-cyan-500 rounded-full text-xs font-bold flex items-center justify-center mx-auto mb-2">
                    {s.step}
                  </div>
                  <p className="text-slate-400 text-xs">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
