import { jsPDF } from "jspdf";
import { useLocation } from "react-router-dom";
import {
  Download, Share2, BarChart2, Layers, Target, Lightbulb,
  CheckCircle, Cpu, AlertTriangle, Printer, Hash, Calendar, Gauge, FlaskConical
} from "lucide-react";
import { useState } from "react";

function Results({ result: propResult }) {
  const location = useLocation();
  const [shareMsg, setShareMsg] = useState("");

  const result = propResult || location.state?.result || null;

  if (!result) {
    return (
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-16 text-center">
            <div className="w-20 h-20 bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Layers size={36} className="text-slate-500" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-3">No Analysis Yet</h3>
            <p className="text-slate-400 max-w-md mx-auto">
              No fabric image uploaded yet. Upload a fabric image above to begin AI analysis and generate your report.
            </p>
          </div>
        </div>
      </section>
    );
  }

  const score = parseInt(result.score || result.qualityScore) || 0;
  const grade = result.grade || (score >= 90 ? "A+" : score >= 80 ? "A" : score >= 70 ? "B" : "C");
  const gradeColor = grade === "A+" ? "text-green-400" : grade === "A" ? "text-blue-400" : grade === "B" ? "text-yellow-400" : "text-red-400";
  const gradeBg = grade === "A+" ? "bg-green-500/20 border-green-500/40" : grade === "A" ? "bg-blue-500/20 border-blue-400/40" : grade === "B" ? "bg-yellow-500/20 border-yellow-400/40" : "bg-red-500/20 border-red-400/40";

  const confidence = result.confidence ?? null;
  const warpCount = result.warpCount ?? null;
  const weftCount = result.weftCount ?? null;
  const estimatedGSM = result.estimatedGSM ?? null;
  const recommendations = result.recommendations || [];
  const possibleDefects = result.possibleDefects || [];
  const summary = result.summary || "";
  const reportId = result.reportId || `TC-${Date.now()}`;
  const analyzedAt = result.analyzedAt ? new Date(result.analyzedAt) : new Date();
  const isRealAI = result.aiSource === "gemini-vision";
  const isMock   = result.aiSource === "mock";

  const downloadReport = () => {
    const doc = new jsPDF();

    doc.setFillColor(8, 14, 36);
    doc.rect(0, 0, 210, 297, "F");

    doc.setFillColor(0, 188, 212);
    doc.rect(0, 0, 210, 8, "F");

    doc.setTextColor(0, 220, 255);
    doc.setFontSize(24);
    doc.setFont("helvetica", "bold");
    doc.text("ThreadCounty", 20, 25);

    doc.setTextColor(160, 160, 180);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("AI Fabric Analysis Platform", 20, 33);

    doc.setTextColor(100, 100, 120);
    doc.setFontSize(9);
    doc.text(`Report ID: ${reportId}`, 20, 42);
    doc.text(`Generated: ${analyzedAt.toLocaleDateString()} ${analyzedAt.toLocaleTimeString()}`, 20, 50);
    doc.text(`Founder: Harshwardhan Misal`, 20, 58);

    doc.setFillColor(20, 30, 60);
    doc.roundedRect(15, 65, 180, 110, 5, 5, "F");

    doc.setTextColor(0, 220, 255);
    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.text("FABRIC ANALYSIS RESULTS", 25, 80);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(230, 230, 255);

    const fields = [
      [`Fabric Type`, result.fabricType || "N/A"],
      [`Thread Density`, result.density || result.threadDensity || "N/A"],
      [`Weave Pattern`, result.pattern || "N/A"],
      [`Warp Count`, `${warpCount} threads/cm`],
      [`Weft Count`, `${weftCount} threads/cm`],
      [`Estimated GSM`, `${estimatedGSM} g/m²`],
      [`Quality Score`, `${score}/100`],
      [`AI Confidence`, `${confidence}%`],
    ];

    fields.forEach(([label, value], i) => {
      const x = i % 2 === 0 ? 25 : 115;
      const y = 92 + Math.floor(i / 2) * 16;
      doc.setTextColor(130, 140, 170);
      doc.setFontSize(8);
      doc.text(label.toUpperCase(), x, y);
      doc.setTextColor(230, 230, 255);
      doc.setFontSize(10);
      doc.text(value, x, y + 7);
    });

    doc.setFillColor(grade === "A+" ? 34 : grade === "A" ? 37 : 120, grade === "A+" ? 197 : grade === "A" ? 99 : 110, grade === "A+" ? 94 : grade === "A" ? 235 : 50);
    doc.roundedRect(152, 132, 35, 30, 4, 4, "F");
    doc.setFontSize(20);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(255, 255, 255);
    doc.text(`${grade}`, 162, 152);

    doc.setFillColor(20, 30, 60);
    doc.roundedRect(15, 182, 180, 70, 5, 5, "F");
    doc.setTextColor(0, 200, 150);
    doc.setFontSize(11);
    doc.text("AI RECOMMENDATIONS", 25, 196);
    doc.setTextColor(200, 200, 220);
    doc.setFontSize(8.5);
    doc.setFont("helvetica", "normal");
    recommendations.forEach((rec, i) => {
      const lines = doc.splitTextToSize(`• ${rec}`, 165);
      doc.text(lines, 25, 206 + i * 14);
    });

    if (summary) {
      doc.setFillColor(20, 30, 60);
      doc.roundedRect(15, 258, 180, 25, 5, 5, "F");
      doc.setTextColor(180, 180, 200);
      doc.setFontSize(8);
      const lines = doc.splitTextToSize(summary, 165);
      doc.text(lines, 25, 267);
    }

    doc.setFillColor(0, 188, 212);
    doc.rect(0, 289, 210, 8, "F");
    doc.setFontSize(7);
    doc.setTextColor(255, 255, 255);
    doc.text("Generated by ThreadCounty AI  |  Founder: Harshwardhan Misal  |  misalharsh07@gmail.com", 20, 294);

    doc.save(`threadcounty-report-${reportId}.pdf`);
  };

  const handleShare = async () => {
    const text = `🧵 Fabric Analysis by ThreadCounty AI\n\nReport ID: ${reportId}\nFabric: ${result.fabricType}\nPattern: ${result.pattern}\nThread Density: ${result.density || result.threadDensity}\nWarp: ${warpCount} th/cm | Weft: ${weftCount} th/cm\nGSM: ${estimatedGSM} g/m²\nQuality Score: ${score}/100 (Grade ${grade})\nAI Confidence: ${confidence}%\n\nAnalyzed with ThreadCounty AI\nBuilt by Harshwardhan Misal`;
    if (navigator.share) {
      try { await navigator.share({ title: "ThreadCounty Fabric Report", text }); return; } catch {}
    }
    navigator.clipboard.writeText(text).then(() => {
      setShareMsg("Report copied to clipboard!");
      setTimeout(() => setShareMsg(""), 3000);
    });
  };

  const handlePrint = () => window.print();

  return (
    <section className="py-20 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-4xl font-bold mb-2">Analysis Results</h2>
          <div className="flex items-center justify-center gap-2 flex-wrap">
            <p className="text-slate-400 text-sm">
              {isRealAI ? "✨ Analyzed by Gemini Vision AI" : "🤖 AI-powered fabric analysis"}
            </p>
            {isMock && (
              <span className="inline-flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold px-3 py-1 rounded-full">
                <FlaskConical size={11} />
                Demo AI Results
              </span>
            )}
          </div>
        </div>

        <div className="bg-slate-900 rounded-2xl p-8 border border-slate-800 shadow-2xl">
          {/* Header */}
          <div className="flex items-start justify-between flex-wrap gap-4 mb-6">
            <div>
              <h3 className="text-2xl font-bold text-cyan-400">Fabric Analysis Report</h3>
              <div className="flex items-center gap-3 mt-2 flex-wrap">
                <span className="flex items-center gap-1.5 text-slate-400 text-xs">
                  <Hash size={12} /> {reportId}
                </span>
                <span className="flex items-center gap-1.5 text-slate-400 text-xs">
                  <Calendar size={12} />
                  {analyzedAt.toLocaleDateString()} {analyzedAt.toLocaleTimeString()}
                </span>
                <span className="flex items-center gap-1.5 text-xs">
                  <Cpu size={12} className="text-cyan-400" />
                  <span className="text-cyan-400">{isMock ? "Demo AI Mode" : "Gemini Vision AI"}</span>
                </span>
                {isMock && (
                  <span className="flex items-center gap-1 bg-amber-500/10 border border-amber-500/25 text-amber-400 text-xs font-semibold px-2 py-0.5 rounded-full">
                    <FlaskConical size={10} />
                    Demo AI Results
                  </span>
                )}
              </div>
            </div>
            <div className={`w-18 h-18 rounded-2xl border-2 flex flex-col items-center justify-center px-5 py-3 ${gradeBg}`}>
              <span className={`text-3xl font-bold ${gradeColor}`}>{grade}</span>
              <span className="text-slate-400 text-xs mt-0.5">Grade</span>
            </div>
          </div>

          {/* Image Preview */}
          {result.imagePreview && (
            <div className="mb-6">
              <img
                src={result.imagePreview}
                alt="Analyzed fabric"
                className="w-full max-h-64 object-cover rounded-xl border border-slate-700 shadow"
              />
            </div>
          )}

          {/* AI Summary */}
          {summary && (
            <div className="bg-slate-800/60 border border-cyan-500/20 rounded-xl p-4 mb-6">
              <div className="flex items-center gap-2 mb-2">
                <Cpu size={14} className="text-cyan-400" />
                <span className="text-cyan-400 text-sm font-semibold">Gemini AI Summary</span>
              </div>
              <p className="text-slate-300 text-sm leading-relaxed">{summary}</p>
            </div>
          )}

          {/* Metrics Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {[
              { label: "Fabric Type", value: result.fabricType || "N/A", icon: <Layers size={16} className="text-cyan-400" /> },
              { label: "Thread Density", value: result.density || result.threadDensity || "N/A", icon: <BarChart2 size={16} className="text-green-400" /> },
              { label: "Weave Pattern", value: result.pattern || "N/A", icon: <Target size={16} className="text-purple-400" /> },
              { label: "Est. GSM", value: estimatedGSM !== null ? `${estimatedGSM} g/m²` : "N/A", icon: <Gauge size={16} className="text-orange-400" /> },
            ].map((m) => (
              <div key={m.label} className="bg-slate-800 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">{m.icon}<span className="text-slate-400 text-xs uppercase tracking-wider">{m.label}</span></div>
                <p className="text-white font-bold text-base">{m.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {[
              { label: "Warp Count", value: warpCount !== null ? warpCount : "N/A", unit: warpCount !== null ? " th/cm" : "", color: "text-yellow-400" },
              { label: "Weft Count", value: weftCount !== null ? weftCount : "N/A", unit: weftCount !== null ? " th/cm" : "", color: "text-pink-400" },
              { label: "AI Confidence", value: confidence !== null ? confidence : "N/A", unit: confidence !== null ? "%" : "", color: "text-blue-400" },
              { label: "Quality Score", value: score || "N/A", unit: score ? "/100" : "", color: gradeColor },
            ].map((m) => (
              <div key={m.label} className="bg-slate-800 rounded-xl p-4">
                <span className="text-slate-400 text-xs uppercase tracking-wider block mb-2">{m.label}</span>
                <p className={`font-bold text-xl ${m.color}`}>
                  {m.value}<span className="text-slate-400 text-sm font-normal">{m.unit}</span>
                </p>
              </div>
            ))}
          </div>

          {/* Score Bar */}
          <div className="bg-slate-800 rounded-xl p-5 mb-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-slate-400 text-sm font-medium">Overall Quality Score</span>
              <span className={`font-bold text-xl ${gradeColor}`}>{score}/100 — {grade}</span>
            </div>
            <div className="bg-slate-700 rounded-full h-3 overflow-hidden">
              <div
                className={`h-3 rounded-full transition-all duration-1000 ${
                  grade === "A+" ? "bg-gradient-to-r from-green-400 to-emerald-500" :
                  grade === "A" ? "bg-gradient-to-r from-blue-400 to-cyan-500" :
                  grade === "B" ? "bg-gradient-to-r from-yellow-400 to-orange-400" :
                  "bg-gradient-to-r from-red-400 to-red-600"
                }`}
                style={{ width: `${score}%` }}
              />
            </div>
            <p className="text-slate-300 text-sm mt-2 font-medium">
              Status: <span className={gradeColor}>{result.status || "Analyzed"}</span>
            </p>
          </div>

          {/* Recommendations */}
          {recommendations.length > 0 && (
            <div className="bg-slate-800 rounded-xl p-5 mb-6">
              <h4 className="flex items-center gap-2 font-bold mb-3">
                <Lightbulb size={16} className="text-yellow-400" />
                AI Recommendations
              </h4>
              <ul className="space-y-2">
                {recommendations.map((rec, i) => (
                  <li key={i} className="flex items-start gap-2 text-slate-300 text-sm">
                    <CheckCircle size={14} className="text-green-400 mt-0.5 shrink-0" />
                    {rec}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Possible Defects */}
          {possibleDefects.length > 0 && (
            <div className="bg-yellow-500/5 border border-yellow-500/20 rounded-xl p-5 mb-6">
              <h4 className="flex items-center gap-2 font-bold mb-3 text-yellow-400">
                <AlertTriangle size={16} />
                Possible Defects Detected
              </h4>
              <ul className="space-y-2">
                {possibleDefects.map((d, i) => (
                  <li key={i} className="flex items-start gap-2 text-slate-300 text-sm">
                    <span className="text-yellow-400 mt-0.5 shrink-0">⚠</span>
                    {d}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap gap-3">
            <button
              onClick={downloadReport}
              className="flex items-center gap-2 bg-green-500 hover:bg-green-600 transition-all duration-300 px-6 py-3 rounded-xl font-semibold hover:scale-105 cursor-pointer shadow-lg shadow-green-500/20"
            >
              <Download size={16} />
              Download PDF
            </button>
            <button
              onClick={handleShare}
              className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 transition-all duration-300 px-6 py-3 rounded-xl font-semibold cursor-pointer"
            >
              <Share2 size={16} />
              Share Report
            </button>
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 transition-all duration-300 px-6 py-3 rounded-xl font-semibold cursor-pointer"
            >
              <Printer size={16} />
              Print
            </button>
          </div>

          {shareMsg && (
            <div className="mt-3 flex items-center gap-2 text-green-400 text-sm">
              <CheckCircle size={14} />
              {shareMsg}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default Results;
