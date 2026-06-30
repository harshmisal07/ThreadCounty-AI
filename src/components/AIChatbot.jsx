import { useState, useRef, useEffect, useCallback } from "react";
import {
  MessageCircle, X, Send, Trash2, Copy, Check,
  Mic, MicOff, Bot, User, Loader, ChevronDown, FlaskConical
} from "lucide-react";
import { chatWithGemini } from "../services/gemini";
import { getMockChatResponse } from "../services/mockChatbot";

const WELCOME = {
  role: "assistant",
  content: "👋 Hi! I'm **ThreadCounty AI** — your textile expert.\n\nAsk me anything about:\n- Fabric types & materials\n- Thread count, GSM, weave patterns\n- Fabric care & washing\n- Garment production & quality\n- Fabric comparison & recommendations",
  id: Date.now(),
};

// How many user messages to wait before auto-retrying Gemini in demo mode
const GEMINI_RETRY_INTERVAL = 5;

function renderMarkdown(text) {
  const lines = text.split("\n");
  const result = [];
  let key = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.startsWith("### ")) {
      result.push(<h3 key={key++} className="font-bold text-cyan-300 text-sm mt-2 mb-1">{line.slice(4)}</h3>);
    } else if (line.startsWith("## ")) {
      result.push(<h2 key={key++} className="font-bold text-cyan-300 text-base mt-2 mb-1">{line.slice(3)}</h2>);
    } else if (line.match(/^[-*•] /)) {
      result.push(
        <div key={key++} className="flex gap-2 items-start my-0.5">
          <span className="text-cyan-400 shrink-0 mt-0.5">•</span>
          <span>{renderInline(line.replace(/^[-*•] /, ""))}</span>
        </div>
      );
    } else if (line.trim() === "") {
      result.push(<div key={key++} className="h-1" />);
    } else {
      result.push(<p key={key++} className="my-0.5 leading-relaxed">{renderInline(line)}</p>);
    }
  }
  return result;
}

function renderInline(text) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i} className="font-bold text-white">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return <code key={i} className="bg-slate-700 text-cyan-300 px-1 py-0.5 rounded text-xs font-mono">{part.slice(1, -1)}</code>;
    }
    return part;
  });
}

function ChatMessage({ msg, onCopy }) {
  const [copied, setCopied] = useState(false);
  const isBot = msg.role === "assistant";

  const handleCopy = () => {
    navigator.clipboard.writeText(msg.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    onCopy?.();
  };

  return (
    <div className={`flex gap-2 items-start ${isBot ? "" : "flex-row-reverse"}`}>
      <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-1 ${isBot ? "bg-cyan-500/20 border border-cyan-500/40" : "bg-slate-700"}`}>
        {isBot ? <Bot size={14} className="text-cyan-400" /> : <User size={14} className="text-slate-300" />}
      </div>
      <div className={`group max-w-[82%] ${isBot ? "" : "items-end flex flex-col"}`}>
        <div className={`rounded-2xl px-3 py-2 text-sm ${isBot ? "bg-slate-800 text-slate-200 rounded-tl-sm" : "bg-cyan-500 text-white rounded-tr-sm"}`}>
          {isBot ? (
            <div className="space-y-0.5">{renderMarkdown(msg.content)}</div>
          ) : (
            <p className="leading-relaxed">{msg.content}</p>
          )}
          {msg.typing && (
            <span className="inline-flex gap-1 ml-1">
              <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
              <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
              <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
            </span>
          )}
        </div>
        {isBot && !msg.typing && (
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 mt-1 text-slate-600 hover:text-slate-400 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
          >
            {copied ? <Check size={11} className="text-green-400" /> : <Copy size={11} />}
            {copied ? "Copied" : "Copy"}
          </button>
        )}
      </div>
    </div>
  );
}

export default function AIChatbot() {
  const [open, setOpen]         = useState(false);
  const [messages, setMessages] = useState([WELCOME]);
  const [input, setInput]       = useState("");
  const [loading, setLoading]   = useState(false);
  const [listening, setListening] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const bottomRef       = useRef(null);
  const inputRef        = useRef(null);
  const recognitionRef  = useRef(null);
  const msgCountRef     = useRef(0); // messages sent since last Gemini attempt

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 100);
  }, [open]);

  const simulateTyping = useCallback(async (fullText) => {
    const id = Date.now();
    setMessages((prev) => [...prev, { role: "assistant", content: "", typing: true, id }]);

    const chunkSize = 6;
    let i = 0;
    while (i < fullText.length) {
      await new Promise((r) => setTimeout(r, 18));
      const chunk = fullText.slice(0, i + chunkSize);
      i += chunkSize;
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, content: chunk, typing: i < fullText.length } : m))
      );
    }
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, content: fullText, typing: false } : m))
    );
  }, []);

  const send = useCallback(async (text) => {
    const trimmed = (text || input).trim();
    if (!trimmed || loading) return;

    setInput("");
    const userMsg = { role: "user", content: trimmed, id: Date.now() };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);
    msgCountRef.current += 1;

    try {
      const history = [...messages.filter((m) => !m.typing), userMsg]
        .filter((m) => m.id !== WELCOME.id)
        .map((m) => ({ role: m.role, content: m.content }));

      // Decide whether to attempt Gemini:
      // - Always try if NOT in demo mode
      // - In demo mode, auto-retry every GEMINI_RETRY_INTERVAL messages
      const shouldTryGemini =
        !isDemoMode || (msgCountRef.current % GEMINI_RETRY_INTERVAL === 0);

      let reply;

      if (shouldTryGemini) {
        try {
          reply = await chatWithGemini(history);
          // Success — switch back to (or stay in) real mode
          if (isDemoMode) {
            setIsDemoMode(false);
            msgCountRef.current = 0;
          }
        } catch {
          // Gemini failed — use knowledge base silently
          reply = getMockChatResponse(trimmed);
          if (!isDemoMode) setIsDemoMode(true);
          msgCountRef.current = 0;
        }
      } else {
        // Staying in demo mode for this message
        reply = getMockChatResponse(trimmed);
      }

      await simulateTyping(reply);
    } catch {
      // Ultimate safety net — should never reach here
      await simulateTyping(
        "I'm having a moment — could you try rephrasing your question? I'm ready to help with any textile topic!"
      );
    } finally {
      setLoading(false);
    }
  }, [input, loading, messages, simulateTyping, isDemoMode]);

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  };

  const clearChat = () => {
    setMessages([WELCOME]);
    setIsDemoMode(false);
    msgCountRef.current = 0;
  };

  const toggleVoice = () => {
    if (!("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) {
      return;
    }

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SpeechRecognition();
    rec.continuous = false;
    rec.interimResults = false;
    rec.lang = "en-US";

    rec.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setInput(transcript);
      setListening(false);
    };
    rec.onerror  = () => setListening(false);
    rec.onend    = () => setListening(false);

    recognitionRef.current = rec;
    rec.start();
    setListening(true);
  };

  const QUICK = [
    "What is GSM in fabric?",
    "Difference between warp and weft?",
    "Best fabric for summer wear?",
    "How to care for silk fabric?",
  ];

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full flex items-center justify-center shadow-2xl shadow-cyan-500/30 hover:scale-110 transition-all duration-300 group"
        title="AI Textile Assistant"
        aria-label="Open AI chatbot"
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
        {!open && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-slate-950" />
        )}
      </button>

      {/* Chat panel */}
      {open && (
        <div
          className="fixed bottom-24 right-6 z-50 w-[360px] max-h-[580px] bg-slate-950 border border-slate-700 rounded-2xl shadow-2xl shadow-black/50 flex flex-col overflow-hidden"
          style={{ animation: "slideUp 0.2s ease-out" }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-slate-900 to-slate-900 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center">
                <Bot size={16} className="text-cyan-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-bold text-sm text-white">ThreadCounty AI</p>
                  {isDemoMode && (
                    <span className="inline-flex items-center gap-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[10px] font-semibold px-2 py-0.5 rounded-full leading-none">
                      <FlaskConical size={9} />
                      Demo Chat
                    </span>
                  )}
                </div>
                <p className="text-xs text-green-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-green-400 rounded-full inline-block" />
                  Textile Expert
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={clearChat}
                title="Clear chat"
                className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-red-400 transition-colors"
              >
                <Trash2 size={15} />
              </button>
              <button onClick={() => setOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 transition-colors">
                <ChevronDown size={15} />
              </button>
            </div>
          </div>

          {/* Demo mode info bar */}
          {isDemoMode && (
            <div className="flex items-center gap-2 px-4 py-2 bg-amber-500/5 border-b border-amber-500/15 text-amber-400 text-xs">
              <FlaskConical size={11} />
              <span>Using built-in textile knowledge — answers are always available.</span>
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0" style={{ maxHeight: "380px" }}>
            {messages.map((msg) => (
              <ChatMessage key={msg.id} msg={msg} />
            ))}
            {loading && !messages.some((m) => m.typing) && (
              <div className="flex gap-2 items-center">
                <div className="w-7 h-7 rounded-full bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center">
                  <Bot size={14} className="text-cyan-400" />
                </div>
                <Loader size={14} className="text-cyan-400 animate-spin" />
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick prompts */}
          {messages.length === 1 && (
            <div className="px-4 pb-2 flex flex-wrap gap-1.5">
              {QUICK.map((q) => (
                <button
                  key={q}
                  onClick={() => send(q)}
                  className="text-xs bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-400 px-2.5 py-1 rounded-full transition-all"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="border-t border-slate-800 p-3">
            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder="Ask about fabrics, GSM, weaves…"
                rows={1}
                className="flex-1 bg-slate-800 border border-slate-700 focus:border-cyan-500/60 rounded-xl px-3 py-2.5 text-sm text-white placeholder-slate-500 outline-none resize-none transition-colors"
                style={{ maxHeight: "100px" }}
                onInput={(e) => {
                  e.target.style.height = "auto";
                  e.target.style.height = Math.min(e.target.scrollHeight, 100) + "px";
                }}
              />
              <button
                onClick={toggleVoice}
                className={`p-2.5 rounded-xl transition-all ${listening ? "bg-red-500 text-white animate-pulse" : "bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-cyan-400"}`}
                title={listening ? "Stop listening" : "Voice input"}
              >
                {listening ? <MicOff size={16} /> : <Mic size={16} />}
              </button>
              <button
                onClick={() => send()}
                disabled={loading || !input.trim()}
                className="p-2.5 bg-cyan-500 hover:bg-cyan-600 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl transition-all text-white"
              >
                <Send size={16} />
              </button>
            </div>
            <p className="text-slate-600 text-xs mt-1.5 text-center">
              {isDemoMode ? "Demo Mode · Built-in Textile Knowledge" : "Powered by Gemini AI · Textile Expert"}
            </p>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(16px) scale(0.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
    </>
  );
}
