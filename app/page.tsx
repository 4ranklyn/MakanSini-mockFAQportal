"use client";

import React, { useState, useRef, useEffect } from "react";
import { 
  Send, 
  Download, 
  Bot, 
  User, 
  UtensilsCrossed, 
  Terminal, 
  Database, 
  Cpu, 
  Compass, 
  Sparkles, 
  HelpCircle,
  Hash,
  ArrowRight,
  ShieldAlert,
  Search,
  Copy,
  Check,
  ThumbsUp,
  ThumbsDown,
  Clock,
  Layers,
  Activity,
  ChevronDown,
  X,
  AlertTriangle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface Message {
  id: string;
  role: "user" | "model";
  content: string;
  isError?: boolean;
}

export default function Page() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "initial-welcome",
      role: "model",
      content: `Yo, selamat datang di support desk MakanSini v2. Gua **MakanSini AI Guide**. Nggak usah basa-basi formal yang membosankan, langsung aja ke titik masalahnya. Lu pusing soal sistem geolokasi, Tinder Tinderan Swipe Arena, cara setting Room bareng grup, urusan Gemini Pipeline, atau mau tau kegunaan Desperation Card?

Tanyakan apa saja seputar spesifikasi teknis MakanSini v2, gua kupas tuntas langsung tanpa ampun.`
    }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"chat" | "database">("chat");
  const [mounted, setMounted] = useState(false);

  // Custom enhanced states for extreme pixel-polish:
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [feedbackState, setFeedbackState] = useState<Record<string, "up" | "down">>({});
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [systemLatency, setSystemLatency] = useState(112);
  const [uptime, setUptime] = useState(0);
  const [expandedFaqId, setExpandedFaqId] = useState<string | null>("tech-matrix");

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Set mounted is true on client side
  useEffect(() => {
    setMounted(true);
  }, []);

  // Live Simulated Telemetry ticker for hyper visual precision
  useEffect(() => {
    if (!mounted) return;
    const interval = setInterval(() => {
      setUptime((prev) => prev + 1);
      setSystemLatency((prev) => {
        const bounce = Math.sin(Date.now() / 1500) * 15 + 115;
        return Math.round(bounce);
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [mounted]);

  const formatUptime = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600).toString().padStart(2, "0");
    const mins = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, "0");
    const secs = (totalSeconds % 60).toString().padStart(2, "0");
    return `${hrs}h:${mins}m:${secs}s`;
  };

  // Auto scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessageText = input.trim();
    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      content: userMessageText,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg].map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Gagal mengambil tanggapan AI.");
      }

      const data = await response.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          role: "model",
          content: data.reply,
        },
      ]);
    } catch (err: any) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "model",
          content: `Oops, error terjadi: ${err.message || "Koneksi terputus atau batas kuota tercapai."}`,
          isError: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickQuestion = (question: string) => {
    if (isLoading) return;
    setInput(question);
  };

  // Standalone HTML files download handler
  const handleDownloadStandalone = async () => {
    try {
      const res = await fetch("/makansini-support.html");
      const text = await res.text();
      
      const blob = new Blob([text], { type: "text/html" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "makansini-support-chatbot.html";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      alert("Gagal mengunduh file HTML secara otomatis. Anda bisa menyalinnya secara langsung dari file tree (/public/makansini-support.html).");
    }
  };

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => {
      setCopiedId(null);
    }, 1500);
  };

  const handleFeedback = (id: string, type: "up" | "down") => {
    setFeedbackState((prev) => ({
      ...prev,
      [id]: prev[id] === type ? undefined : (type as any),
    }));
  };

  // Formatting message texts with code styles
  const formatMessageText = (text: string) => {
    // Regex matches inline `code` and bold **text**
    const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\n)/g);
    return parts.map((part, index) => {
      if (part.startsWith("`") && part.endsWith("`")) {
        return (
          <code key={index} className="bg-[#111318]/90 border border-white/10 text-[#f97316] font-mono px-1.5 py-0.5 rounded text-xs">
            {part.slice(1, -1)}
          </code>
        );
      }
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={index} className="text-[#f97316] font-bold">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part === "\n") {
        return <br key={index} />;
      }
      return <span key={index}>{part}</span>;
    });
  };

  return (
    <div className="h-screen bg-[#0a0a0c] text-[#f1f5f9] font-sans antialiased relative selection:bg-orange-600 selection:text-white flex flex-col md:flex-row overflow-hidden">
      
      {/* Mesh Gradient Background Blobs */}
      <div className="blob-1 absolute -top-24 -left-20 w-[450px] h-[450px] bg-[#f97316] rounded-full blur-[130px] opacity-[0.14] pointer-events-none"></div>
      <div className="blob-2 absolute -bottom-20 -right-20 w-[550px] h-[550px] bg-[#14b8a6] rounded-full blur-[140px] opacity-[0.15] pointer-events-none"></div>
      <div className="blob-3 absolute top-[30%] left-[25%] w-[350px] h-[350px] bg-[#6366f1] rounded-full blur-[110px] opacity-[0.1] pointer-events-none"></div>

      {/* Left Panel: Sidebar Specs info (Database & Boundaries visualization) with Glass Aesthetic */}
      <aside className="w-full md:w-[360px] bg-white/[0.03] backdrop-blur-[24px] border-b md:border-r md:border-b-0 border-white/10 flex flex-col h-[40vh] md:h-screen shrink-0 relative z-20">
        
        {/* App Identity */}
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#f97316] to-amber-500 flex items-center justify-center shadow-lg shadow-black/40">
              <UtensilsCrossed className="w-4.5 h-4.5 text-white" />
            </div>
            <div>
              <h2 className="text-sm font-bold tracking-tight text-white flex items-center gap-1.5">
                MakanSini Support
              </h2>
              <p className="text-[10px] text-[#f97316] font-mono tracking-wider font-semibold uppercase">
                VERSION 2.0 PROTOCOL
              </p>
            </div>
          </div>
          <span className="flex h-2.5 w-2.5 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#14b8a6] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#14b8a6]"></span>
          </span>
        </div>

        {/* Section Navigation inside sidebar with Frosted glass style */}
        <div className="flex bg-black/30 p-1 border-b border-white/10 text-xs font-mono">
          <button 
            onClick={() => setActiveTab("chat")}
            className={`flex-1 py-2 text-center rounded-lg transition-all ${activeTab === "chat" ? "bg-white/[0.08] text-[#f97316] border border-white/10 font-bold" : "text-[#94a3b8] hover:text-white"}`}
          >
            SUPPORT DESK
          </button>
          <button 
            onClick={() => setActiveTab("database")}
            className={`flex-1 py-1.5 text-center rounded-lg transition-all flex items-center justify-center gap-1 ${activeTab === "database" ? "bg-white/[0.08] text-[#f97316] border border-white/10 font-bold" : "text-[#94a3b8] hover:text-white"}`}
          >
            <Database className="w-3.5 h-3.5" />
            KNOWLEDGE BASE
          </button>
        </div>

        {/* Live Search Bar for Knowledge/FAQ entries */}
        {activeTab === "database" && (
          <div className="px-4 pt-4 shrink-0">
            <div className="relative">
              <input 
                type="text" 
                placeholder="Cari referensi teknis..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl py-2 px-3 pl-9 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#f97316] transition-all"
              />
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
              {searchQuery && (
                <button onClick={() => setSearchQuery("")} className="absolute right-3 top-2.5 hover:text-[#f97316] text-slate-400">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 custom-scroll flex flex-col">
          
          {activeTab === "database" ? (
            <div className="space-y-4 text-xs flex-1 flex flex-col justify-between min-h-full">
              <div className="space-y-3">
                
                {/* Dynamically searchable tech specs stack definition */}
                {[
                  {
                    id: "tech-stack",
                    title: "TECH_STACK_MATRIX",
                    icon: <Cpu className="w-4 h-4 text-[#f97316]" />,
                    items: [
                      { label: "API Backend", val: "Go REST API (Golang v1.21)" },
                      { label: "Frontend UI", val: "React.js + Motion Engine" },
                      { label: "Mobile Wrapper", val: "Capacitor JS adapter" },
                      { label: "Database Core", val: "SQLite (makansini.db)" },
                      { label: "Reasoning AI", val: "Cloud Vertex AI / Gemini API" }
                    ]
                  },
                  {
                    id: "geo-logic",
                    title: "GEOLOCATION_LOGIC",
                    icon: <Compass className="w-4 h-4 text-[#f97316]" />,
                    items: [
                      { label: "Formula Jarak", val: "Formula Haversine (Spherical distance)" },
                      { label: "Integration", val: "Google Places API Client Integration" },
                      { label: "Files", val: "haversine.js & geo.go backend" }
                    ]
                  },
                  {
                    id: "swipe-arena",
                    title: "SWIPE_ARENA_SPECS",
                    icon: <Sparkles className="w-4 h-4 text-[#f97316]" />,
                    items: [
                      { label: "Gamifikasi", val: "Tinder card motion triggers" },
                      { label: "Skor Affinity", val: "Swipe Kanan (+1.5), Swipe Kiri (-1.0)" },
                      { label: "Handler File", val: "handlers/swipe.go" }
                    ]
                  },
                  {
                    id: "rooms-system",
                    title: "ROOMS_SUPPORT_LOGIC",
                    icon: <Layers className="w-4 h-4 text-[#f97316]" />,
                    items: [
                      { label: "Voting Room", val: "Multi-user group aggregator via handlers/rooms.go" },
                      { label: "Konsensus", val: "Weighted average match calculation" }
                    ]
                  }
                ]
                .filter(sec => {
                  if (!searchQuery) return true;
                  const query = searchQuery.toLowerCase();
                  return (
                    sec.title.toLowerCase().includes(query) ||
                    sec.items.some(it => it.label.toLowerCase().includes(query) || it.val.toLowerCase().includes(query))
                  );
                })
                .map((section) => {
                  const isOpen = expandedFaqId === section.id;
                  return (
                    <div 
                      key={section.id} 
                      className="border border-white/10 rounded-xl overflow-hidden bg-white/[0.01] transition-all hover:border-[#f97316]/20"
                    >
                      <button
                        onClick={() => setExpandedFaqId(isOpen ? null : section.id)}
                        className="w-full text-left p-3 flex items-center justify-between text-[11px] font-mono text-slate-200 hover:bg-white/[0.02]"
                      >
                        <span className="flex items-center gap-1.5 font-bold tracking-wider uppercase text-[#f97316]">
                          {section.icon}
                          {section.title}
                        </span>
                        <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isOpen ? "transform rotate-180" : ""}`} />
                      </button>
                      
                      {isOpen && (
                        <div className="border-t border-white/10 p-3 bg-black/20 text-[11px]">
                          <ul className="space-y-1.5 font-mono text-slate-400">
                            {section.items.map((item, idx) => (
                              <li key={idx} className="flex justify-between py-0.5 border-b border-white/[0.02] last:border-0 pl-1">
                                <span className="text-white font-medium">{item.label}:</span>
                                <span className="text-slate-400 text-right">{item.val}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* If nothing matches the search */}
                {searchQuery && (
                  <div className="p-4 text-center text-slate-500 font-mono text-[11px]">
                    Tidak ada referensi yang cocok dengan &quot;{searchQuery}&quot;
                    <button 
                      onClick={() => setSearchQuery("")} 
                      className="block mx-auto mt-2 text-[#f97316] hover:underline"
                    >
                      Reset Pencarian
                    </button>
                  </div>
                )}

              </div>

              {/* Warnings / boundaries stays glued to bottom */}
              <div className="p-4 bg-white/[0.02] border border-white/10 rounded-xl mt-auto">
                <h4 className="font-mono text-[#f97316] font-bold mb-1 uppercase tracking-wider flex items-center gap-1.5 text-[10px]">
                  <ShieldAlert className="w-3.5 h-3.5 text-[#f97316]" /> WARNING_BOUNDARIES
                </h4>
                <p className="text-slate-400 leading-relaxed mt-1 text-[11px]">
                  AI Guide memiliki batasan pengetahuan ketat. Jika ditanya di luar basis data MakanSini v2 (resep memasak, cuaca, tips harian dll), AI Guide wajib merespon mutlak:
                </p>
                <div className="mt-2.5 p-2.5 bg-black/40 border border-[#f97316]/20 rounded-lg text-amber-300 font-mono text-[11px] text-center italic">
                  &quot;Maaf, saya tidak memiliki informasi tersebut.&quot;
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-between min-h-full">
              <div className="space-y-4">
                
                {/* Brand overview card */}
                <div className="p-4 bg-white/[0.02] border border-white/10 rounded-xl relative overflow-hidden group">
                  <div className="absolute right-2 top-2 text-[#f97316]/5 group-hover:scale-110 transition duration-300">
                    <UtensilsCrossed className="w-16 h-16" />
                  </div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-1.5 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-[#f97316] animate-pulse" /> MakanSini AI Guide
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Persona unorthodox, tajam, kasual-profesional yang memberikan solusi cepat untuk masalah konsensus kuliner grup dengan data akurat.
                  </p>
                </div>

                {/* Simulated live control diagnostics telemetry */}
                <div className="p-4 border border-white/5 bg-white/[0.01] rounded-xl backdrop-blur-md">
                  <div className="flex items-center justify-between text-[10px] font-mono mb-2.5 text-[#f97316]">
                    <span className="flex items-center gap-1.5 font-bold">
                      <Activity className="w-3.5 h-3.5 text-[#f97316] animate-pulse" /> SYSTEM_DIAGNOSTICS
                    </span>
                    <span className="text-emerald-500 tracking-wider flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> ONLINE
                    </span>
                  </div>
                  <div className="space-y-2 font-mono text-[10px] text-slate-400">
                    <div className="flex justify-between border-b border-white/[0.03] pb-1.5">
                      <span>SECURE_SESSION:</span>
                      <span className="text-slate-100">Uptime: {formatUptime(uptime)}</span>
                    </div>
                    <div className="flex justify-between border-b border-white/[0.03] pb-1.5">
                      <span>API_LATENCY:</span>
                      <span className="text-slate-100">{systemLatency}ms</span>
                    </div>
                    <div className="flex justify-between border-b border-white/[0.03] pb-1.5">
                      <span>DATABASE_STATUS:</span>
                      <span className="text-amber-400 font-semibold">SQLite Active</span>
                    </div>
                    <div className="flex justify-between">
                      <span>REASONING_ENGINE:</span>
                      <span className="text-indigo-400">gemini-3.5-flash</span>
                    </div>
                  </div>
                </div>

                {/* Technical Specifications Overview */}
                <div className="border border-white/10 rounded-xl overflow-hidden text-xs">
                  <div className="bg-black/35 p-2.5 border-b border-white/10 flex items-center justify-between text-[10px] font-mono">
                    <span className="text-slate-500">SYSTEM FEATURES</span>
                    <span className="text-[#f97316]">MKN_FAQS</span>
                  </div>
                  <div className="divide-y divide-white/10 p-2 space-y-2 bg-black/10 max-h-56 overflow-y-auto">
                    <div className="pt-2 first:pt-0">
                      <p className="font-bold text-slate-300 text-[11px]">Swipe Arena</p>
                      <p className="text-slate-500 text-[10px]">Tinder-style swipes with preference adjustment in handlers/swipe.go.</p>
                    </div>
                    <div className="pt-2">
                      <p className="font-bold text-slate-300 text-[11px]">Rooms System</p>
                      <p className="text-slate-500 text-[10px]">Consensus aggregator logic across group swipes via handlers/rooms.go</p>
                    </div>
                    <div className="pt-2">
                      <p className="font-bold text-slate-300 text-[11px]">Desperation Card</p>
                      <p className="text-slate-500 text-[10px]">Smart-random emergency backup algorithm in DesperationCard.jsx</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Download CTA container pushed to the bottom */}
              <div className="p-4 mt-auto bg-gradient-to-br from-[#f97316]/10 to-transparent border border-[#f97316]/20 rounded-xl flex flex-col justify-between space-y-3">
                <div>
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Download className="w-3.5 h-3.5 text-[#f97316]" /> Standalone HTML Chatbot
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                    Unduh file tunggal HTML chatbot yang responsif untuk berjalan secara offline langsung dari browser lokal Anda.
                  </p>
                </div>
                <button 
                  onClick={handleDownloadStandalone}
                  className="w-full bg-white/[0.05] hover:bg-white/[0.1] text-white hover:text-white border border-white/10 rounded-lg py-2 text-xs font-mono flex items-center justify-center gap-1.5 transition-all duration-200"
                >
                  <Download className="w-3.5 h-3.5 text-[#f97316]" />
                  UNDUH HTML SEKARANG
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="p-3 border-t border-white/10 bg-black/50 text-center font-mono text-[9px] text-[#94a3b8]">
          MakanSini AI Guide Support System © 2026
        </div>
      </aside>

      {/* Right Panel: Active Chat Bot Interface with Frosted Glass look */}
      <section className="flex-1 flex flex-col justify-between h-0 md:h-screen relative z-10 bg-white/[0.01] backdrop-blur-[12px]">
        
        {/* Chat Area Panel Header */}
        <header className="bg-white/[0.04] backdrop-blur-[24px] border-b border-white/10 p-4 shrink-0 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-2.5 h-2.5 bg-[#14b8a6] rounded-full animate-pulse"></div>
            <h3 className="text-sm font-mono text-white tracking-wide">
              TERMINAL_CHANNEL://SUPPORT_BOT
            </h3>
          </div>
          <div className="hidden sm:flex items-center space-x-2 text-[10px] text-slate-400 font-mono">
            <span className="bg-[#14b8a6]/15 text-[#14b8a6] border border-[#14b8a6]/30 rounded-full px-2.5 py-0.5 font-semibold text-[9px] tracking-wider uppercase">
              Backend Active
            </span>
            <span className="bg-white/5 px-2 py-0.5 rounded text-[#f97316] border border-white/10">
              gemini-3.5-flash
            </span>
          </div>
        </header>
        {/* Messages Container */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6" id="chat-scroller">
          <div className="min-h-full flex flex-col justify-end space-y-4">
            <AnimatePresence initial={false}>
              {messages.map((m) => {
                const isUser = m.role === "user";
                return (
                  <motion.div
                    key={m.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18 }}
                    className={`flex items-start space-x-3 max-w-[85%] relative group ${
                      isUser ? "self-end ml-auto flex-row-reverse space-x-reverse" : "self-start"
                    }`}
                  >
                    {/* Avatar */}
                    <div className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center font-bold font-mono text-xs shadow-md ${
                      isUser 
                        ? "bg-slate-800 border border-slate-700 text-slate-300" 
                        : "bg-[#f97316]/10 border border-[#f97316]/30 text-[#f97316]"
                    }`}>
                      {isUser ? "ME" : "MG"}
                    </div>

                    {/* Bubble */}
                    <div className={`p-4 rounded-xl shadow-sm text-sm relative group/bubble transition-all duration-150 ${
                      isUser 
                        ? "bg-[#f97316] text-[#f1f5f9] rounded-tr-none border border-[#ea580c] shadow-lg shadow-[#f97316]/10" 
                        : m.isError 
                          ? "bg-transparent border border-red-500/30 text-amber-200 rounded-tl-none font-mono" 
                          : "bg-white/[0.04] border border-white/10 text-slate-100 rounded-tl-none backdrop-blur-md hover:bg-white/[0.06]"
                    }`}>
                      {!isUser && (
                        <div className="flex items-center justify-between mb-2 mr-16">
                          <div className="flex items-center space-x-1.5 bg-[#1c2230] w-max px-2 py-0.5 rounded border border-white/10">
                            <span className="w-1.5 h-1.5 bg-[#f97316] rounded-full"></span>
                            <span className="text-[9px] font-bold text-[#f97316] font-mono tracking-wider uppercase">
                              AI GUIDE
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Interactive Copy & Feedback voters on bot bubble */}
                      {!isUser && !m.isError && (
                        <div className="absolute right-3 top-3 opacity-0 group-hover/bubble:opacity-100 transition-opacity flex items-center bg-black/40 border border-white/10 rounded-lg p-0.5 space-x-0.5 duration-200 shadow-lg">
                          <button
                            type="button"
                            onClick={() => handleCopyText(m.content, m.id)}
                            className="p-1 rounded text-slate-400 hover:text-[#f97316] hover:bg-white/[0.05] transition"
                            title="Salin konten"
                          >
                            {copiedId === m.id ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleFeedback(m.id, "up")}
                            className={`p-1 rounded transition ${
                              feedbackState[m.id] === "up" ? "text-emerald-400 bg-[#10b981]/15" : "text-slate-400 hover:text-white hover:bg-white/[0.05]"
                            }`}
                            title="Membantu"
                          >
                            <ThumbsUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleFeedback(m.id, "down")}
                            className={`p-1 rounded transition ${
                              feedbackState[m.id] === "down" ? "text-rose-400 bg-[#f43f5e]/15" : "text-slate-400 hover:text-white hover:bg-white/[0.05]"
                            }`}
                            title="Kurang membantu"
                          >
                            <ThumbsDown className="w-3 h-3" />
                          </button>
                        </div>
                      )}

                      <span className="block leading-relaxed whitespace-pre-wrap select-text selection:bg-rose-600">
                        {formatMessageText(m.content)}
                      </span>
                      <span className="text-[9px] text-slate-500 font-mono block mt-2 text-left">
                        {mounted ? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "--:--"}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {isLoading && (
              <div className="flex items-start space-x-3 max-w-[80%]">
                <div className="w-8 h-8 rounded-lg shrink-0 flex items-center justify-center font-bold bg-[#f97316]/10 border border-[#f97316]/30 text-[#f97316] font-mono text-xs">
                  MG
                </div>
                <div className="bg-white/[0.04] p-4 rounded-xl rounded-tl-none border border-white/10 flex items-center space-x-1.5">
                  <span className="w-2 h-2 bg-[#f97316] rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></span>
                  <span className="w-2 h-2 bg-[#f97316] rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></span>
                  <span className="w-2 h-2 bg-[#f97316] rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></span>
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>
        </main>

        {/* Input Area / Form */}
        <footer className="p-4 md:p-6 border-t border-white/10 bg-[#0a0a0c]/80 backdrop-blur-md shrink-0">
          
          {/* Constantly available and collapsible prompt helper desk */}
          <div className="max-w-5xl mx-auto mb-3">
            <button 
              type="button"
              onClick={() => setShowSuggestions(!showSuggestions)}
              className="flex items-center gap-1.5 text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400 hover:text-[#f97316] transition-all bg-white/[0.03] hover:bg-white/[0.06] py-1.5 px-3 rounded-lg border border-white/10"
            >
              <Sparkles className="w-3 h-3 text-[#f97316] animate-pulse" />
              <span>{showSuggestions ? "Sembunyikan Pintasan" : "Tampilkan Contoh Pertanyaan"}</span>
              <ChevronDown className={`w-3 h-3 transition-transform ${showSuggestions ? "transform rotate-180" : ""}`} />
            </button>
            
            <AnimatePresence>
              {showSuggestions && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden mt-2"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 bg-black/40 p-2.5 border border-white/5 rounded-xl">
                    {[
                      { short: "Desperation Card", text: "Bagaimana cara kerja Desperation Card?" },
                      { short: "Stack Teknis", text: "Apa saja stack teknologi MakanSini v2?" },
                      { short: "Geolokasi", text: "Bagaimana sistem geolokal mencari jarak?" },
                      { short: "Batas Pengetahuan", text: "Rekomendasikan kafe terdekat di luar basis data Anda" }
                    ].map((item, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleQuickQuestion(item.text)}
                        className="text-left bg-white/[0.01] hover:bg-[#f97316]/10 border border-white/10 hover:border-[#f97316]/40 rounded-xl p-2.5 transition duration-200 group flex flex-col justify-between"
                      >
                        <span className="text-[9px] font-mono font-bold text-[#f97316] uppercase tracking-wider block mb-1">
                          {item.short}
                        </span>
                        <span className="text-xs text-slate-300 group-hover:text-white line-clamp-1">
                          {item.text}
                        </span>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <form onSubmit={handleSubmit} className="flex items-center space-x-2 max-w-5xl mx-auto">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tanya apa saja soal MakanSini v2..."
              className="flex-1 bg-black/30 border border-white/10 focus:border-[#f97316] hover:border-white/20 transition focus:outline-none rounded-xl px-4 py-3.5 text-sm text-white placeholder-slate-500"
              autoComplete="off"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="bg-[#f1f5f9] text-[#0a0a0c] hover:bg-white font-mono text-xs font-bold px-5 py-3.5 rounded-xl flex items-center gap-1.5 transition disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
            >
              <span>KIRIM</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
          <div className="flex items-center justify-between max-w-5xl mx-auto mt-2 text-[9px] text-[#94a3b8] font-mono">
            <span>KEAMANAN API TERJAGA SERVER-SIDE</span>
            <span>MKN_PROTOCOL_OK</span>
          </div>
        </footer>

      </section>

    </div>
  );
}
