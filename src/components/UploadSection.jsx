import { useState, useRef, useCallback } from "react";
import { Upload, X, CheckCircle, AlertCircle, Cpu, Scan, Layers, FileDown, ArrowDown, Tags } from "lucide-react";
import { analyzeWithFallback, compressImage } from "../services/gemini";
import { extractLabelText } from "../services/ocr";
import { useToast } from "../context/ToastContext";
import { useLanguage } from "../context/LanguageContext";
import { useNotifications } from "../context/NotificationContext";

const MAX_SIZE_MB    = 10;
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;
const ACCEPTED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

const STEPS = [
  { label: "Uploading image…",             threshold: 10  },
  { label: "Compressing image…",           threshold: 20  },
  { label: "Pre-processing pixels…",       threshold: 35  },
  { label: "Scanning thread structure…",   threshold: 55  },
  { label: "Running Gemini Vision AI…",    threshold: 72  },
  { label: "Calculating density & GSM…",   threshold: 87  },
  { label: "Generating quality score…",    threshold: 95  },
  { label: "Finalising report…",           threshold: 100 },
];

function getStepLabel(p) {
  for (let i = STEPS.length - 1; i >= 0; i--) {
    if (p >= STEPS[i].threshold - 15) return STEPS[i].label;
  }
  return STEPS[0].label;
}

function CompressionBadge({ original, compressed }) {
  if (!original || !compressed) return null;
  const ratio  = Math.round((1 - compressed / original) * 100);
  const origMB = (original / 1024 / 1024).toFixed(2);
  const compStr = compressed > 1024 * 1024
    ? `${(compressed / 1024 / 1024).toFixed(2)} MB`
    : `${Math.round(compressed / 1024)} KB`;
  return (
    <div className="mt-2 flex items-center justify-center gap-2 flex-wrap">
      <span className="text-xs text-slate-500">{origMB} MB</span>
      <ArrowDown size={12} className="text-green-400 -rotate-90" />
      <span className="text-xs text-green-400 font-semibold">{compStr}</span>
      {ratio > 0 && (
        <span className="bg-green-500/20 border border-green-500/30 text-green-400 text-xs px-2 py-0.5 rounded-full flex items-center gap-1">
          <FileDown size={10} /> {ratio}% smaller
        </span>
      )}
    </div>
  );
}

function OCRResult({ data, onClose }) {
  if (!data) return null;
  const { hasText, rawText, fabricComposition, careInstructions, brandName, countryOfOrigin, size } = data;

  if (!hasText) {
    return (
      <div className="mt-4 bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 text-sm text-yellow-400 flex items-center gap-2">
        <AlertCircle size={14} className="shrink-0" />
        No readable text found on the label. Ensure the label is flat, well-lit, and in focus.
        <button onClick={onClose} className="ml-auto text-yellow-500 hover:text-yellow-300"><X size={13} /></button>
      </div>
    );
  }

  return (
    <div className="mt-4 bg-slate-800/60 border border-purple-500/30 rounded-xl p-4 relative animate-[slideUp_0.3s_ease]">
      <button onClick={onClose} className="absolute top-3 right-3 text-slate-500 hover:text-slate-300 transition-colors" aria-label="Close OCR results">
        <X size={14} />
      </button>
      <div className="flex items-center gap-2 mb-3">
        <Tags size={14} className="text-purple-400" />
        <span className="text-purple-400 text-sm font-semibold">Label OCR Results</span>
      </div>
      <div className="space-y-2 text-sm">
        {fabricComposition && (
          <div className="flex items-start gap-2">
            <span className="text-slate-500 text-xs w-28 shrink-0 pt-0.5">Composition</span>
            <span className="text-white font-medium">{fabricComposition}</span>
          </div>
        )}
        {brandName && (
          <div className="flex items-start gap-2">
            <span className="text-slate-500 text-xs w-28 shrink-0 pt-0.5">Brand</span>
            <span className="text-white">{brandName}</span>
          </div>
        )}
        {countryOfOrigin && (
          <div className="flex items-start gap-2">
            <span className="text-slate-500 text-xs w-28 shrink-0 pt-0.5">Made in</span>
            <span className="text-white">{countryOfOrigin}</span>
          </div>
        )}
        {size && (
          <div className="flex items-start gap-2">
            <span className="text-slate-500 text-xs w-28 shrink-0 pt-0.5">Size</span>
            <span className="text-white">{size}</span>
          </div>
        )}
        {careInstructions && careInstructions.length > 0 && (
          <div className="flex items-start gap-2">
            <span className="text-slate-500 text-xs w-28 shrink-0 pt-0.5">Care</span>
            <ul className="space-y-0.5">
              {careInstructions.map((c, i) => <li key={i} className="text-slate-300">• {c}</li>)}
            </ul>
          </div>
        )}
        {rawText && (
          <details className="mt-2">
            <summary className="text-slate-500 text-xs cursor-pointer hover:text-slate-300 transition-colors select-none">Show raw text</summary>
            <p className="text-slate-400 text-xs mt-1 leading-relaxed whitespace-pre-wrap">{rawText}</p>
          </details>
        )}
      </div>
    </div>
  );
}

function UploadSection({ setResult, resultsRef, dashboardUpload }) {
  const toast = useToast();
  const { t } = useLanguage();
  const { addNotification } = useNotifications() || {};

  const [image, setImage]           = useState(null);
  const [imageFile, setImageFile]   = useState(null);
  const [loading, setLoading]       = useState(false);
  const [progress, setProgress]     = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError]           = useState("");
  const [done, setDone]             = useState(false);
  const [compressionInfo, setCompressionInfo] = useState(null);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrData, setOcrData]       = useState(null);
  const inputRef   = useRef(null);
  const progressRef = useRef(0);

  const validateFile = (file) => {
    if (!file) return "No file selected.";
    if (!ACCEPTED_TYPES.includes(file.type))
      return "Invalid file type. Please upload JPG, PNG, or WebP images.";
    if (file.size > MAX_SIZE_BYTES)
      return `File too large. Max ${MAX_SIZE_MB}MB. Yours: ${(file.size / 1024 / 1024).toFixed(1)}MB.`;
    return null;
  };

  const processFile = (file) => {
    setError(""); setDone(false); setResult(null); setCompressionInfo(null); setOcrData(null);
    const err = validateFile(file);
    if (err) { setError(err); toast?.error(err); return; }
    setImageFile(file);
    setImage(URL.createObjectURL(file));
    toast?.success("Image loaded — ready for AI analysis!");
  };

  const handleFileChange   = (e) => { if (e.target.files[0]) processFile(e.target.files[0]); };
  const handleDragOver     = useCallback((e) => { e.preventDefault(); setIsDragging(true); }, []);
  const handleDragLeave    = useCallback((e) => { e.preventDefault(); setIsDragging(false); }, []);
  const handleDrop         = useCallback((e) => {
    e.preventDefault(); setIsDragging(false);
    if (e.dataTransfer.files[0]) processFile(e.dataTransfer.files[0]);
  }, []); // eslint-disable-line

  const clearImage = () => {
    setImage(null); setImageFile(null); setError(""); setDone(false);
    setProgress(0); setResult(null); setCompressionInfo(null); setOcrData(null);
    progressRef.current = 0;
    if (inputRef.current) inputRef.current.value = "";
  };

  const animateProgress = (target, duration = 800) =>
    new Promise((resolve) => {
      const start    = Date.now();
      const startVal = progressRef.current;
      const tick = () => {
        const elapsed = Date.now() - start;
        const pct     = Math.min(elapsed / duration, 1);
        const current = Math.round(startVal + (target - startVal) * pct);
        progressRef.current = current;
        setProgress(current);
        if (pct < 1) requestAnimationFrame(tick); else resolve();
      };
      requestAnimationFrame(tick);
    });

  const handleAnalyze = async () => {
    if (!imageFile) {
      const msg = "Please select a fabric image first.";
      setError(msg); toast?.warning(msg); return;
    }
    setLoading(true); progressRef.current = 0; setProgress(0);
    setError(""); setResult(null); setCompressionInfo(null);

    try {
      toast?.info("Starting Gemini AI fabric analysis…");
      await animateProgress(10, 400);

      const originalSize  = imageFile.size;
      const compressed    = await compressImage(imageFile, 1200, 0.85);
      const compressedSize = compressed.size;
      setCompressionInfo({ original: originalSize, compressed: compressedSize });
      const compressionPct = Math.round((1 - compressedSize / originalSize) * 100);

      await animateProgress(25, 500);
      await animateProgress(45, 600);
      const geminiPromise = analyzeWithFallback(compressed);
      await animateProgress(65, 800);
      await animateProgress(80, 700);
      const aiResult = await geminiPromise;
      await animateProgress(93, 400);
      await animateProgress(100, 300);

      if (aiResult.isFabric === false) {
        const msg = aiResult.errorMessage || "This image doesn't appear to contain textile fabric.";
        setError(msg); toast?.warning(msg); setLoading(false);
        progressRef.current = 0; setProgress(0); return;
      }

      const finalResult = {
        fabricType:             aiResult.fabricType,
        material:               aiResult.material,
        density:                aiResult.threadDensity,
        threadDensity:          aiResult.threadDensity,
        pattern:                aiResult.pattern,
        score:                  String(aiResult.qualityScore),
        qualityScore:           aiResult.qualityScore,
        status:                 aiResult.grade === "A+" ? "Premium Quality"
                              : aiResult.grade === "A"  ? "High Quality"
                              : aiResult.grade === "B"  ? "Standard Quality" : "Low Quality",
        warpCount:              aiResult.warpCount,
        weftCount:              aiResult.weftCount,
        estimatedGSM:           aiResult.estimatedGSM,
        confidence:             aiResult.confidence,
        grade:                  aiResult.grade,
        recommendations:        aiResult.recommendations,
        possibleDefects:        aiResult.possibleDefects,
        summary:                aiResult.summary,
        aiSource:               aiResult.aiSource,
        costEstimation:         aiResult.costEstimation,
        sustainabilityScore:    aiResult.sustainabilityScore,
        ecoFriendlyRating:      aiResult.ecoFriendlyRating,
        defectDetection:        aiResult.defectDetection,
        bestUseRecommendation:  aiResult.bestUseRecommendation,
        marketQualityPrediction:aiResult.marketQualityPrediction,
        fabricAuthenticity:     aiResult.fabricAuthenticity,
        imagePreview:           image,
        reportId:               `TC-${Date.now()}`,
        analyzedAt:             new Date().toISOString(),
      };

      if (dashboardUpload && imageFile) {
        try { await dashboardUpload(imageFile, finalResult); } catch {}
      }

      setResult(finalResult);
      setDone(true);
      toast?.success("Analysis complete! Fabric report ready.");

      // ── Persistent notification ───────────────────────────────────────────
      addNotification?.(
        `Fabric Analysed: ${finalResult.fabricType || "Unknown"}`,
        `Grade ${finalResult.grade || "—"} · Score ${finalResult.score}/100 · ${finalResult.pattern || ""} pattern${compressionPct > 0 ? ` · Image compressed ${compressionPct}%` : ""}`,
        "upload"
      );

      setTimeout(() => {
        if (resultsRef?.current) resultsRef.current.scrollIntoView({ behavior: "smooth" });
      }, 200);
    } catch (err) {
      const msg = err.message?.includes("quota") || err.message?.includes("429")
        ? "API quota exceeded. Please check your Gemini API key billing."
        : "Analysis failed. Please try again with a clear fabric image.";
      setError(msg); toast?.error(msg);
      addNotification?.("Analysis Failed", msg, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleOCR = async () => {
    if (!imageFile) { toast?.warning("Please upload an image first."); return; }
    setOcrLoading(true); setOcrData(null);
    toast?.info("Extracting label text with Tesseract.js OCR…");
    try {
      const result = await extractLabelText(imageFile);
      setOcrData(result);
      if (result.hasText) {
        toast?.success("Label text extracted successfully!");
        addNotification?.("OCR Complete", `Label text extracted: ${result.fabricComposition || result.brandName || "text found"}`, "success");
      } else {
        toast?.warning("No readable text found on the label.");
      }
    } catch {
      toast?.error("OCR extraction failed. Please try again.");
    } finally {
      setOcrLoading(false);
    }
  };

  return (
    <section className="py-20 px-4" id="upload">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <span className="inline-block bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-semibold px-4 py-1.5 rounded-full mb-4">
            Powered by Gemini Vision AI
          </span>
          <h2 className="text-4xl font-bold mb-3">{t("upload_title")}</h2>
          <p className="text-slate-400">{t("upload_subtitle")}</p>
        </div>

        {/* Drop Zone */}
        <div
          onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}
          onClick={() => !image && inputRef.current?.click()}
          role={image ? undefined : "button"}
          tabIndex={image ? undefined : 0}
          onKeyDown={(e) => !image && e.key === "Enter" && inputRef.current?.click()}
          aria-label={image ? undefined : "Upload fabric image"}
          className={`relative border-2 border-dashed rounded-2xl p-10 text-center transition-all duration-300 ${
            isDragging
              ? "border-cyan-400 bg-cyan-400/10 scale-[1.02]"
              : image
              ? "border-green-400/60 bg-slate-900"
              : "border-cyan-500/40 bg-slate-900 hover:border-cyan-400 hover:bg-slate-800/50 cursor-pointer"
          }`}
        >
          <input ref={inputRef} type="file" accept="image/jpeg,image/jpg,image/png,image/webp"
            onChange={handleFileChange} className="hidden" aria-hidden="true" />

          {!image ? (
            <div className="flex flex-col items-center gap-4">
              <div className={`w-20 h-20 rounded-2xl flex items-center justify-center transition-all duration-300 ${isDragging ? "bg-cyan-400/20" : "bg-slate-800"}`}>
                <Upload size={36} className={isDragging ? "text-cyan-300" : "text-cyan-400"} />
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-1">{isDragging ? "Drop it here!" : t("upload_drag")}</h3>
                <p className="text-slate-400 text-sm">{t("upload_or")}</p>
              </div>
              <div className="flex gap-2 flex-wrap justify-center">
                {["JPG", "PNG", "WebP"].map((fmt) => (
                  <span key={fmt} className="bg-slate-800 border border-slate-700 text-slate-400 text-xs px-3 py-1 rounded-full">{fmt}</span>
                ))}
              </div>
              <p className="text-slate-500 text-xs">{t("upload_max")}</p>
            </div>
          ) : (
            <div className="relative">
              <button
                onClick={(e) => { e.stopPropagation(); clearImage(); }}
                aria-label="Remove image"
                className="absolute -top-4 -right-4 z-10 w-8 h-8 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center transition-colors cursor-pointer shadow-lg"
              >
                <X size={14} />
              </button>
              <img src={image} alt="Fabric preview"
                className="max-h-64 mx-auto rounded-xl border-2 border-green-400/60 shadow-lg object-contain" />
              <div className="mt-3 flex items-center justify-center gap-2 text-green-400 text-sm font-semibold">
                <CheckCircle size={16} /> Image ready for Gemini analysis
              </div>
              {imageFile && (
                <p className="text-slate-500 text-xs mt-1">
                  {imageFile.name} — {(imageFile.size / 1024 / 1024).toFixed(2)}MB
                </p>
              )}
              {compressionInfo && (
                <CompressionBadge original={compressionInfo.original} compressed={compressionInfo.compressed} />
              )}
            </div>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="mt-4 flex items-start gap-3 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-4 text-sm" role="alert">
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            {error}
          </div>
        )}

        {/* OCR result */}
        {ocrData && <OCRResult data={ocrData} onClose={() => setOcrData(null)} />}

        {/* Progress */}
        {loading && (
          <div className="mt-6" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Analysis progress">
            <div className="flex items-center gap-2 mb-2">
              <Cpu size={14} className="text-cyan-400 animate-pulse" />
              <span className="text-cyan-400 font-medium text-sm">{getStepLabel(progress)}</span>
              <span className="text-slate-400 text-sm ml-auto">{progress}%</span>
            </div>
            <div className="bg-slate-800 rounded-full h-3 overflow-hidden">
              <div
                className="bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 h-3 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="flex items-center gap-2 mt-2">
              <Scan size={12} className="text-purple-400 animate-pulse" />
              <p className="text-slate-500 text-xs">Gemini Vision AI is analysing your fabric image…</p>
            </div>
          </div>
        )}

        {/* Done */}
        {done && !loading && (
          <div className="mt-4 flex items-center gap-2 text-green-400 text-sm font-semibold bg-green-500/10 border border-green-500/20 rounded-xl px-4 py-3" role="status">
            <CheckCircle size={16} />
            AI analysis complete! Scroll down to view your full fabric report.
          </div>
        )}

        {/* Empty state tips */}
        {!image && !loading && !done && (
          <div className="mt-8">
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 text-center">
              <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Layers size={28} className="text-slate-500" />
              </div>
              <h3 className="text-slate-300 font-semibold mb-2">No fabric image uploaded yet</h3>
              <p className="text-slate-500 text-sm">Upload a fabric image above to begin AI analysis.</p>
            </div>
            <div className="grid grid-cols-3 gap-4 mt-4">
              {[
                { icon: "📷", label: "Clear photos", desc: "Flat, well-lit fabric" },
                { icon: "🔍", label: "High resolution", desc: "Min 800×800 pixels" },
                { icon: "📐", label: "Flat surface", desc: "No wrinkles or folds" },
              ].map((tip) => (
                <div key={tip.label} className="bg-slate-900 rounded-xl p-4 border border-slate-800 text-center card-hover">
                  <div className="text-2xl mb-2">{tip.icon}</div>
                  <p className="text-white text-xs font-semibold">{tip.label}</p>
                  <p className="text-slate-500 text-xs mt-0.5">{tip.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action buttons */}
        <div className="mt-6 flex gap-3 justify-center flex-wrap">
          {image && !loading && (
            <>
              <button onClick={clearImage}
                className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 transition-all duration-300 px-5 py-3 rounded-xl font-semibold cursor-pointer text-sm">
                <X size={16} /> Clear
              </button>
              <button onClick={handleOCR} disabled={ocrLoading}
                className="flex items-center gap-2 bg-purple-500/20 hover:bg-purple-500/30 text-purple-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 px-5 py-3 rounded-xl font-semibold cursor-pointer text-sm"
                aria-label="Extract text from fabric label using OCR">
                {ocrLoading
                  ? <><Scan size={16} className="animate-pulse" /> {t("ocr_processing")}</>
                  : <><Tags size={16} /> {t("ocr_extract")}</>}
              </button>
            </>
          )}
          <button
            onClick={handleAnalyze} disabled={loading || !image}
            aria-label={t("analyze_btn")}
            className="flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 px-8 py-3 rounded-xl font-semibold cursor-pointer hover:scale-105 disabled:scale-100 shadow-lg shadow-cyan-500/20"
          >
            <Cpu size={16} />
            {loading ? t("analyzing") : t("analyze_btn")}
          </button>
        </div>
      </div>
    </section>
  );
}

export default UploadSection;
