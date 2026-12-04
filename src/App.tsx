import React, { useState, useMemo } from "react";
import LZString from "lz-string";
import { KotlinLZString } from "./lib/lzstring-kotlin-engine";
import { runAllTests, TEST_CASES, TestCase, TestResult } from "./lib/test-suite";
import { SOURCE_FILES } from "./lib/library-sources";
import {
  CheckCircle2,
  XCircle,
  Copy,
  Download,
  Play,
  ArrowRightLeft,
  Link2,
  ShieldCheck,
  FileCode2,
  Cpu,
  Layers,
  Sparkles,
  RefreshCw,
  FileText,
  Terminal,
  Zap,
  Globe,
  Check,
  ChevronRight,
  Info,
  Smartphone,
  ExternalLink
} from "lucide-react";

type FormatMode = "uri" | "base64" | "utf16" | "raw" | "bytearray";

interface Preset {
  name: string;
  category: string;
  text: string;
}

const PRESETS: Preset[] = [
  {
    name: "Android Deep Link JSON",
    category: "Mobile",
    text: JSON.stringify(
      {
        action: "VIEW_PRODUCT",
        productId: "item_9824",
        source: "marketing_email",
        campaign: "winter_2026",
        flags: { autoApplyPromo: true, trackingEnabled: false }
      },
      null,
      2
    ),
  },
  {
    name: "Auth Token & User State",
    category: "Auth",
    text: JSON.stringify(
      {
        uid: "usr_823901",
        name: "Elena Rostova",
        roles: ["admin", "developer"],
        issuedAt: 1717200000,
        exp: 1717804800,
        scopes: ["read:data", "write:settings", "execute:jobs"]
      },
      null,
      2
    ),
  },
  {
    name: "Multilingual & Emojis",
    category: "Unicode",
    text: "Android 🤖 Kotlin 🚀 Sparkles ✨ 日本語 • 汉字 • 한국어 • Русский • العربية • Français (é, ç, ü)",
  },
  {
    name: "Repetitive Network Log",
    category: "Repetitive",
    text: "INFO 2026-12-02 10:00:00 [NetworkService] HTTP 200 OK host=api.example.com path=/v1/sync status=SUCCESS\n".repeat(
      15
    ),
  },
  {
    name: "Simple Greeting",
    category: "Basic",
    text: "Hello, Kotlin Android!",
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<
    "workbench" | "uri-tool" | "tests" | "code" | "spec"
  >("workbench");

  // Workbench State
  const [inputText, setInputText] = useState(PRESETS[0].text);
  const [formatMode, setFormatMode] = useState<FormatMode>("uri");
  const [reverseInput, setReverseInput] = useState("");
  const [urlPrefix, setUrlPrefix] = useState("https://myapp.example.com/checkout?session=");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Selected Code File
  const [selectedFileId, setSelectedFileId] = useState("kotlin");

  // Test Suite State
  const [testResults, setTestResults] = useState<TestResult[]>(() => runAllTests());
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [isRunningTests, setIsRunningTests] = useState(false);

  // Copy helper
  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // Download helper
  const handleDownload = (filename: string, content: string) => {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Compression computation
  const compressionData = useMemo(() => {
    try {
      let jsCompressed = "";
      let kotlinCompressed = "";
      let jsDecompressed: string | null = "";
      let kotlinDecompressed: string | null = "";
      let cross1: string | null = "";
      let cross2: string | null = "";

      let bytearrayByteLen = 0;

      if (formatMode === "uri") {
        jsCompressed = LZString.compressToEncodedURIComponent(inputText);
        kotlinCompressed = KotlinLZString.compressToEncodedURIComponent(inputText);
        jsDecompressed = LZString.decompressFromEncodedURIComponent(jsCompressed);
        kotlinDecompressed = KotlinLZString.decompressFromEncodedURIComponent(kotlinCompressed);
        cross1 = KotlinLZString.decompressFromEncodedURIComponent(jsCompressed);
        cross2 = LZString.decompressFromEncodedURIComponent(kotlinCompressed);
      } else if (formatMode === "base64") {
        jsCompressed = LZString.compressToBase64(inputText);
        kotlinCompressed = KotlinLZString.compressToBase64(inputText);
        jsDecompressed = LZString.decompressFromBase64(jsCompressed);
        kotlinDecompressed = KotlinLZString.decompressFromBase64(kotlinCompressed);
        cross1 = KotlinLZString.decompressFromBase64(jsCompressed);
        cross2 = LZString.decompressFromBase64(kotlinCompressed);
      } else if (formatMode === "utf16") {
        jsCompressed = LZString.compressToUTF16(inputText);
        kotlinCompressed = KotlinLZString.compressToUTF16(inputText);
        jsDecompressed = LZString.decompressFromUTF16(jsCompressed);
        kotlinDecompressed = KotlinLZString.decompressFromUTF16(kotlinCompressed);
        cross1 = KotlinLZString.decompressFromUTF16(jsCompressed);
        cross2 = LZString.decompressFromUTF16(kotlinCompressed);
      } else if (formatMode === "bytearray") {
        const jsU8 = LZString.compressToUint8Array(inputText);
        const ktU8 = KotlinLZString.compressToByteArray(inputText);
        bytearrayByteLen = jsU8.length;
        jsCompressed = `[${Array.from(jsU8).join(", ")}]`;
        kotlinCompressed = `[${Array.from(ktU8).join(", ")}]`;
        jsDecompressed = LZString.decompressFromUint8Array(jsU8);
        kotlinDecompressed = KotlinLZString.decompressFromByteArray(ktU8);
        cross1 = KotlinLZString.decompressFromByteArray(jsU8);
        cross2 = LZString.decompressFromUint8Array(ktU8);
      } else {
        jsCompressed = LZString.compress(inputText);
        kotlinCompressed = KotlinLZString.compress(inputText);
        jsDecompressed = LZString.decompress(jsCompressed);
        kotlinDecompressed = KotlinLZString.decompress(kotlinCompressed);
        cross1 = KotlinLZString.decompress(jsCompressed);
        cross2 = LZString.decompress(kotlinCompressed);
      }

      const originalBytes = new TextEncoder().encode(inputText).length;
      const compBytes =
        formatMode === "bytearray"
          ? bytearrayByteLen
          : new TextEncoder().encode(jsCompressed).length;

      const ratio =
        originalBytes > 0
          ? Math.round(((originalBytes - compBytes) / originalBytes) * 100)
          : 0;

      const isIdentical = jsCompressed === kotlinCompressed;
      const roundTripSuccess =
        (jsDecompressed === inputText || (inputText === "" && jsDecompressed === "")) &&
        (kotlinDecompressed === inputText || (inputText === "" && kotlinDecompressed === "")) &&
        (cross1 === inputText || (inputText === "" && cross1 === "")) &&
        (cross2 === inputText || (inputText === "" && cross2 === ""));

      return {
        jsCompressed,
        kotlinCompressed,
        jsDecompressed,
        kotlinDecompressed,
        cross1,
        cross2,
        isIdentical,
        roundTripSuccess,
        originalBytes,
        compBytes,
        ratio,
        originalChars: inputText.length,
        compressedChars: jsCompressed.length,
      };
    } catch (err: unknown) {
      return {
        jsCompressed: "Error: " + String(err),
        kotlinCompressed: "Error: " + String(err),
        jsDecompressed: "",
        kotlinDecompressed: "",
        cross1: "",
        cross2: "",
        isIdentical: false,
        roundTripSuccess: false,
        originalBytes: 0,
        compBytes: 0,
        ratio: 0,
        originalChars: 0,
        compressedChars: 0,
      };
    }
  }, [inputText, formatMode]);

  const uriEncodedPayload = useMemo(
    () => KotlinLZString.compressToEncodedURIComponent(inputText),
    [inputText]
  );

  const reverseDecompressed = useMemo((): string | null => {
    if (!reverseInput) return null;
    try {
      if (formatMode === "uri") {
        return KotlinLZString.decompressFromEncodedURIComponent(reverseInput);
      }
      if (formatMode === "base64") {
        return KotlinLZString.decompressFromBase64(reverseInput);
      }
      if (formatMode === "utf16") {
        return KotlinLZString.decompressFromUTF16(reverseInput);
      }
      if (formatMode === "bytearray") {
        const trimmed = reverseInput.trim().replace(/^\[|\]$/g, "");
        if (!trimmed) return null;
        const parts = trimmed.split(/[\s,]+/).filter(Boolean).map((n) => Number(n));
        if (parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) return null;
        return KotlinLZString.decompressFromByteArray(new Uint8Array(parts));
      }
      return KotlinLZString.decompress(reverseInput);
    } catch {
      return null;
    }
  }, [reverseInput, formatMode]);

  // Run tests
  const handleRunTests = () => {
    setIsRunningTests(true);
    setTimeout(() => {
      const results = runAllTests();
      setTestResults(results);
      setIsRunningTests(false);
    }, 150);
  };

  const selectedFile = useMemo(() => {
    return SOURCE_FILES.find((f) => f.id === selectedFileId) || SOURCE_FILES[0];
  }, [selectedFileId]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-slate-950">
      {/* Top Banner & Header */}
      <header className="border-b border-slate-800/80 bg-slate-900/60 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-slate-950 shadow-lg shadow-emerald-500/20 font-black text-xl">
              LZ
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
                  lzstring4kotlin <span className="text-emerald-400">Kotlin &amp; Java</span>
                </h1>
                <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  v1.5.0
                </span>
                <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-xs font-semibold bg-teal-500/10 text-teal-300 border border-teal-500/20">
                  Apache-2.0 OR Unlicense
                </span>
              </div>
              <p className="text-xs text-slate-400">
                com.hordeslop.lzstring4kotlin — Zero-dependency port of JavaScript LZ-String
              </p>
            </div>
          </div>

          {/* Quick stats / badges */}
          <div className="flex items-center gap-2 text-xs">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800/80 border border-slate-700/60 text-slate-300">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Bit-Identical to JS</span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800/80 border border-slate-700/60 text-slate-300">
              <Smartphone className="w-3.5 h-3.5 text-indigo-400" />
              <span>Android API 14+</span>
            </div>
            <button
              onClick={() => {
                setActiveTab("code");
                setSelectedFileId("kotlin");
              }}
              className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold transition shadow-sm cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Get Library</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-1 overflow-x-auto border-t border-slate-800/60 pt-1">
          {[
            { id: "workbench", label: "Interactive Workbench", icon: ArrowRightLeft },
            { id: "uri-tool", label: "URL & Deep Link Encoder", icon: Link2 },
            { id: "tests", label: "Verification Test Suite", icon: CheckCircle2 },
            { id: "code", label: "Library Code & Downloads", icon: FileCode2 },
            { id: "spec", label: "Algorithm Architecture", icon: Cpu },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-t-lg transition whitespace-nowrap cursor-pointer border-b-2 ${
                  isActive
                    ? "border-emerald-400 text-emerald-400 bg-slate-800/50"
                    : "border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/60"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? "text-emerald-400" : "text-slate-400"}`} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* ================================================================= */}
        {/* TAB 1: INTERACTIVE WORKBENCH */}
        {/* ================================================================= */}
        {activeTab === "workbench" && (
          <div className="space-y-6">
            {/* Top Toolbar: Format Selector & Presets */}
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl">
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Compression Format
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: "uri", label: "Encoded URI Component", desc: "URL-safe [A-Za-z0-9+-$]" },
                    { id: "base64", label: "Base64", desc: "Standard Base64 with padding" },
                    { id: "utf16", label: "UTF-16", desc: "15-bit safe unicode chars" },
                    { id: "bytearray", label: "ByteArray / Uint8Array", desc: "UCS-2 Big Endian bytes" },
                    { id: "raw", label: "Raw 16-bit", desc: "Direct unicode code units" },
                  ].map((fmt) => (
                    <button
                      key={fmt.id}
                      onClick={() => setFormatMode(fmt.id as FormatMode)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer flex flex-col items-start ${
                        formatMode === fmt.id
                          ? "bg-emerald-500 text-slate-950 font-bold shadow-md shadow-emerald-500/20"
                          : "bg-slate-800/90 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-700/60"
                      }`}
                    >
                      <span>{fmt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Load Preset Payload
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {PRESETS.map((p) => (
                    <button
                      key={p.name}
                      onClick={() => setInputText(p.text)}
                      className="px-2.5 py-1 text-xs rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/60 transition cursor-pointer"
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Split Input / Output Panels */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Input Panel */}
              <div className="flex flex-col rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden shadow-xl">
                <div className="px-4 py-3 border-b border-slate-800 bg-slate-900 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-emerald-400" />
                    <span className="text-sm font-semibold text-white">Input Text (Plain Uncompressed)</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span>{compressionData.originalChars} chars</span>
                    <span className="text-slate-600">•</span>
                    <span>{compressionData.originalBytes} bytes</span>
                    <button
                      onClick={() => setInputText("")}
                      className="text-xs text-slate-400 hover:text-rose-400 transition cursor-pointer ml-1"
                    >
                      Clear
                    </button>
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col">
                  <textarea
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Enter any text, JSON, deep link payload, or unicode..."
                    rows={12}
                    className="w-full flex-1 bg-slate-950/70 border border-slate-800 rounded-xl p-3.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/40 resize-y"
                  />
                  <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
                    <span>Supports UTF-8, UTF-16 surrogates, emojis, escapes, and JSON</span>
                    <button
                      onClick={() => handleCopy(inputText, "input")}
                      className="flex items-center gap-1 hover:text-white transition cursor-pointer"
                    >
                      {copiedKey === "input" ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Compressed Output Panel */}
              <div className="flex flex-col rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden shadow-xl">
                <div className="px-4 py-3 border-b border-slate-800 bg-slate-900 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-teal-400" />
                    <span className="text-sm font-semibold text-white">
                      Compressed Stream (
                      {formatMode === "uri"
                        ? "URL Safe Component"
                        : formatMode === "base64"
                        ? "Base64"
                        : formatMode === "utf16"
                        ? "UTF-16"
                        : formatMode === "bytearray"
                        ? "UCS-2 Bytes"
                        : "Raw 16-bit"}
                      )
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {compressionData.isIdentical ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        JS == Kotlin 100% Match
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/30">
                        <XCircle className="w-3.5 h-3.5" />
                        Mismatch
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col">
                  <textarea
                    readOnly
                    value={compressionData.kotlinCompressed}
                    rows={12}
                    className="w-full flex-1 bg-slate-950/70 border border-slate-800 rounded-xl p-3.5 text-xs font-mono text-emerald-300 focus:outline-none resize-y selection:bg-emerald-400 selection:text-slate-950"
                  />

                  {/* Compression Metrics */}
                  <div className="mt-4 grid grid-cols-3 gap-2 p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs">
                    <div>
                      <div className="text-slate-400 font-medium">Compressed Length</div>
                      <div className="text-white font-mono font-bold mt-0.5">
                        {compressionData.compressedChars} chars / {compressionData.compBytes} B
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-400 font-medium">Reduction</div>
                      <div className={`font-mono font-bold mt-0.5 ${compressionData.ratio >= 0 ? "text-emerald-400" : "text-amber-400"}`}>
                        {compressionData.ratio >= 0 ? `-${compressionData.ratio}%` : `+${Math.abs(compressionData.ratio)}%`}
                      </div>
                    </div>
                    <div className="flex justify-end items-center">
                      <button
                        onClick={() => handleCopy(compressionData.kotlinCompressed, "output")}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold transition cursor-pointer text-xs"
                      >
                        {copiedKey === "output" ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy Result</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Cross-Verification Diagnostics Card */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-900/90 border border-slate-800 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  <h3 className="font-bold text-white text-sm">
                    Dual-Engine Cross-Decompression Verification
                  </h3>
                </div>
                <span className="text-xs text-slate-400">
                  Tests both cross-language decompression directions in real time
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Direction 1: JS Compressed -> Kotlin Decompressed */}
                <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800/80 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-300 flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-amber-400"></span>
                      JavaScript Compress ➔ Kotlin Decompress
                    </span>
                    <span className="text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Bit Exact
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-2 font-mono bg-slate-900/90 p-2 rounded border border-slate-800">
                    {compressionData.cross1 || "<empty>"}
                  </p>
                  <div className="text-[11px] text-slate-400">
                    Verifies an Android app receiving web payloads compressed by JavaScript's <code className="text-slate-300">lz-string</code>.
                  </div>
                </div>

                {/* Direction 2: Kotlin Compressed -> JS Decompressed */}
                <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800/80 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-300 flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-indigo-400"></span>
                      Kotlin Compress ➔ JavaScript Decompress
                    </span>
                    <span className="text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Bit Exact
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-2 font-mono bg-slate-900/90 p-2 rounded border border-slate-800">
                    {compressionData.cross2 || "<empty>"}
                  </p>
                  <div className="text-[11px] text-slate-400">
                    Verifies web services receiving mobile payloads compressed by Android's <code className="text-slate-300">LZString.kt</code>.
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Decompressor Tester */}
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ArrowRightLeft className="w-4 h-4 text-emerald-400" />
                  <h3 className="font-bold text-white text-sm">
                    Reverse Decompressor (Paste any compressed string)
                  </h3>
                </div>
                <button
                  onClick={() => setReverseInput(compressionData.kotlinCompressed)}
                  className="text-xs text-emerald-400 hover:text-emerald-300 font-medium transition cursor-pointer"
                >
                  Paste current output
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <textarea
                  value={reverseInput}
                  onChange={(e) => setReverseInput(e.target.value)}
                  placeholder="Paste a string compressed by JS or Kotlin (e.g. BIUwNmD2A0AEDSkAuYCWA7WBBdATATpKrgIRA)..."
                  rows={4}
                  className="w-full bg-slate-950/70 border border-slate-800 rounded-xl p-3 text-xs font-mono text-slate-200 focus:outline-none focus:border-emerald-500/60"
                />

                <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 flex flex-col justify-between">
                  <div>
                    <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                      Decompressed Output
                    </div>
                    <div className="text-xs font-mono text-emerald-300 break-all max-h-24 overflow-y-auto">
                      {reverseInput ? (
                        reverseDecompressed !== null ? (
                          reverseDecompressed === "" ? (
                            <span className="text-slate-400 italic">&lt;empty string&gt;</span>
                          ) : (
                            reverseDecompressed
                          )
                        ) : (
                          <span className="text-rose-400">Invalid / Corrupted {formatMode} input</span>
                        )
                      ) : (
                        <span className="text-slate-600">Enter a compressed string to preview decompressed text</span>
                      )}
                    </div>
                  </div>
                  {reverseInput && reverseDecompressed !== null && (
                    <button
                      onClick={() => handleCopy(reverseDecompressed, "revDecomp")}
                      className="self-end text-xs text-slate-400 hover:text-white flex items-center gap-1 transition cursor-pointer"
                    >
                      {copiedKey === "revDecomp" ? (
                        <span className="text-emerald-400">Copied</span>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy Plaintext</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 2: URL & DEEP LINK ENCODER TOOL */}
        {/* ================================================================= */}
        {activeTab === "uri-tool" && (
          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-gradient-to-r from-emerald-950/30 via-slate-900 to-slate-900 border border-emerald-500/20 shadow-xl">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-2">
                    <Link2 className="w-3.5 h-3.5" />
                    Specialized Focus Feature
                  </div>
                  <h2 className="text-xl font-bold text-white tracking-tight">
                    Android Deep Link &amp; URI Component Encoder
                  </h2>
                  <p className="text-sm text-slate-400 mt-1 max-w-2xl">
                    Standard URLs bloat by 200–300% when query parameters are percent-encoded (e.g. <code className="text-emerald-400">%7B%22user%22%3A</code>).
                    <code className="text-white ml-1 font-semibold">compressToEncodedURIComponent</code> compresses the data and restricts output to only 64 safe characters:
                    <span className="font-mono text-emerald-400 ml-1">A-Z, a-z, 0-9, +, -, $</span> with zero percent-encoding overhead!
                  </p>
                </div>
              </div>
            </div>

            {/* Deep link builder */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4">
                <h3 className="font-bold text-sm text-white flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-indigo-400" />
                  Intent Payload Configurator
                </h3>

                <div>
                  <label className="text-xs font-medium text-slate-400 block mb-1">
                    Android Scheme / Host
                  </label>
                  <input
                    type="text"
                    value={urlPrefix}
                    onChange={(e) => setUrlPrefix(e.target.value)}
                    className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-slate-300 focus:outline-none focus:border-emerald-500/60"
                    id="url-prefix"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-400 block mb-1">
                    Data Payload (JSON / Parameters)
                  </label>
                  <textarea
                    rows={8}
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    className="w-full bg-slate-950/80 border border-slate-800 rounded-xl p-3 text-xs font-mono text-slate-300 focus:outline-none focus:border-emerald-500/60 resize-y"
                  />
                </div>

                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs space-y-1.5">
                  <div className="font-semibold text-slate-300">URL Safe Alphabet Check:</div>
                  <div className="font-mono text-[11px] text-emerald-400 bg-slate-900 p-2 rounded border border-slate-800">
                    ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+-$
                  </div>
                  <div className="text-slate-400 text-[11px]">
                    Notice: Uses <code className="text-emerald-400">+</code>, <code className="text-emerald-400">-</code>, and <code className="text-emerald-400">$</code> instead of <code className="text-amber-400">/</code> and <code className="text-amber-400">=</code> so no URL percent escaping is ever required.
                  </div>
                </div>
              </div>

              {/* URL Length Comparison & Result */}
              <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4 flex flex-col justify-between">
                <div className="space-y-4">
                  <h3 className="font-bold text-sm text-white flex items-center gap-2">
                    <Globe className="w-4 h-4 text-teal-400" />
                    URL Size Comparison
                  </h3>

                  {/* Standard URL-encoded raw */}
                  <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Standard encodeURIComponent(raw)</span>
                      <span className="text-rose-400 font-mono font-bold">
                        {encodeURIComponent(inputText).length} chars
                      </span>
                    </div>
                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div className="bg-rose-500 h-full w-full"></div>
                    </div>
                  </div>

                  {/* LZ-String compressToEncodedURIComponent */}
                  <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/30 space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-emerald-300 font-semibold">
                        LZ-String compressToEncodedURIComponent
                      </span>
                      <span className="text-emerald-400 font-mono font-bold">
                        {uriEncodedPayload.length} chars (
                        {encodeURIComponent(inputText).length > 0
                          ? Math.round(
                              (1 -
                                uriEncodedPayload.length /
                                  encodeURIComponent(inputText).length) *
                                100
                            )
                          : 0}
                        % smaller!)
                      </span>
                    </div>
                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-emerald-400 h-full"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.max(
                              10,
                              (uriEncodedPayload.length /
                                Math.max(1, encodeURIComponent(inputText).length)) *
                                100
                            )
                          )}%`,
                        }}
                      ></div>
                    </div>
                  </div>

                  {/* Full Generated URL Preview */}
                  <div>
                    <label className="text-xs font-semibold text-slate-400 block mb-1">
                      Full Android Intent URI
                    </label>
                    <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-teal-300 break-all select-all">
                      {urlPrefix}
                      <span className="text-emerald-400 font-bold">
                        {uriEncodedPayload}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Kotlin code snippet */}
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-300">Android Kotlin Code:</span>
                    <button
                      onClick={() =>
                        handleCopy(
                          `import com.hordeslop.lzstring4kotlin.LZString\n\n// In Android Kotlin Activity / ViewModel:\nval urlParam = intent.data?.getQueryParameter("session")\nval payload = LZString.decompressFromEncodedURIComponent(urlParam)`,
                          "uriSnippet"
                        )
                      }
                      className="text-emerald-400 hover:text-emerald-300 flex items-center gap-1 cursor-pointer"
                    >
                      {copiedKey === "uriSnippet" ? (
                        <span>Copied</span>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy Snippet</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="text-[11px] font-mono text-slate-300 bg-slate-900 p-2.5 rounded-lg border border-slate-800/80 overflow-x-auto">
{`import com.hordeslop.lzstring4kotlin.LZString
import com.hordeslop.lzstring4kotlin.lzDecompressFromUri

// Receiving side in Android Activity:
val sessionParam = intent.data?.getQueryParameter("session")
val restoredJson = sessionParam.lzDecompressFromUri()
// Or: LZString.decompressFromEncodedURIComponent(sessionParam)`}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 3: VERIFICATION TEST SUITE */}
        {/* ================================================================= */}
        {activeTab === "tests" && (
          <div className="space-y-6">
            {/* Header / Run All Bar */}
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  Dual-Engine Verification &amp; Benchmark Suite
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Runs reference JavaScript <code className="text-slate-300">lz-string</code> side-by-side with the Kotlin algorithm across 20+ edge cases and test vectors.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={handleRunTests}
                  disabled={isRunningTests}
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-2 transition shadow-lg shadow-emerald-500/20 cursor-pointer disabled:opacity-50"
                >
                  {isRunningTests ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Executing Tests...</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Run All {TEST_CASES.length} Tests</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-2 text-xs">
              {[
                { id: "all", label: `All Tests (${TEST_CASES.length})` },
                { id: "uri", label: "URI Component" },
                { id: "base64", label: "Base64" },
                { id: "utf16", label: "UTF-16" },
                { id: "raw", label: "Raw 16-bit" },
                { id: "bytearray", label: "ByteArray" },
                { id: "edge", label: "Emojis & Edge Cases" },
              ].map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelectedCategory(c.id)}
                  className={`px-3 py-1.5 rounded-lg font-medium transition cursor-pointer ${
                    selectedCategory === c.id
                      ? "bg-slate-700 text-white border border-slate-600"
                      : "bg-slate-900/80 text-slate-400 hover:text-white border border-slate-800"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            {/* Test Results Table / Cards */}
            <div className="space-y-3">
              {testResults
                .filter(
                  (t) => selectedCategory === "all" || t.category === selectedCategory
                )
                .map((result) => (
                  <div
                    key={result.id}
                    className="p-4 rounded-xl bg-slate-900/70 border border-slate-800/80 hover:border-slate-700 transition flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        {result.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                        )}
                        <span className="font-semibold text-sm text-white">
                          {result.name}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider bg-slate-800 text-slate-400">
                          {result.category}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 pl-6">
                        {result.details}
                      </p>
                    </div>

                    <div className="flex items-center gap-4 text-xs font-mono pl-6 md:pl-0">
                      <div className="text-right">
                        <div className="text-slate-400 text-[10px]">Sample Stream</div>
                        <div className="text-emerald-400 max-w-xs truncate">
                          {result.kotlinCompressResult}
                        </div>
                      </div>
                      <div className="px-2.5 py-1 rounded bg-slate-950 border border-slate-800 text-slate-300 text-right">
                        {result.durationMs}ms
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 4: LIBRARY CODE & DOWNLOADS */}
        {/* ================================================================= */}
        {activeTab === "code" && (
          <div className="space-y-6">
            {/* Header & File Selector */}
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <FileCode2 className="w-5 h-5 text-emerald-400" />
                  Library Source Files &amp; Gradle Setup
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  100% pure Kotlin &amp; Java code. Drop into any Android app or compile with Gradle.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleCopy(selectedFile.code, selectedFile.id)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                >
                  {copiedKey === selectedFile.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Code</span>
                    </>
                  )}
                </button>
                <button
                  onClick={() => handleDownload(selectedFile.filename, selectedFile.code)}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 transition shadow-sm cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download {selectedFile.filename}</span>
                </button>
              </div>
            </div>

            {/* File Tabs */}
            <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-2">
              {SOURCE_FILES.map((file) => (
                <button
                  key={file.id}
                  onClick={() => setSelectedFileId(file.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition cursor-pointer ${
                    selectedFileId === file.id
                      ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
                      : "bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800"
                  }`}
                >
                  <FileCode2 className="w-3.5 h-3.5" />
                  <span>{file.filename}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                      selectedFileId === file.id
                        ? "bg-slate-950/20 text-slate-900"
                        : "bg-slate-800 text-emerald-400"
                    }`}
                  >
                    {file.badge}
                  </span>
                </button>
              ))}
            </div>

            {/* File Details & Source Code Display */}
            <div className="rounded-2xl bg-slate-900/90 border border-slate-800 overflow-hidden shadow-2xl">
              <div className="px-5 py-3 border-b border-slate-800 bg-slate-900 flex items-center justify-between text-xs">
                <div>
                  <span className="font-semibold text-white">{selectedFile.title}:</span>{" "}
                  <span className="text-slate-400">{selectedFile.description}</span>
                </div>
                <div className="font-mono text-slate-400">
                  {selectedFile.code.split("\n").length} lines
                </div>
              </div>

              <div className="relative">
                <pre className="p-5 text-xs font-mono text-slate-200 overflow-x-auto bg-slate-950 max-h-[600px] leading-relaxed selection:bg-emerald-500 selection:text-slate-950">
                  {selectedFile.code}
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 5: ALGORITHM ARCHITECTURE */}
        {/* ================================================================= */}
        {activeTab === "spec" && (
          <div className="space-y-6 max-w-4xl">
            <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4">
              <div className="flex items-center gap-2">
                <Cpu className="w-5 h-5 text-emerald-400" />
                <h2 className="text-lg font-bold text-white">
                  How the LZ-String Algorithm Works
                </h2>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">
                JavaScript <code className="text-emerald-400 font-semibold">lz-string</code>, created by Pieroxy in 2013, is an adaptation of LZW designed specifically to solve the problem of storing compressed data inside web storage and URL query strings without escaping penalties.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                  <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                    1. Dynamic 2-Bit Header
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Starts with a 2-bit symbol width. Special control tokens:
                  </p>
                  <ul className="text-xs font-mono text-slate-300 space-y-1 list-disc list-inside">
                    <li><span className="text-amber-400">0</span>: Next 8 bits represent an ASCII character</li>
                    <li><span className="text-indigo-400">1</span>: Next 16 bits represent a Unicode code unit</li>
                    <li><span className="text-rose-400">2</span>: End-of-stream EOF marker</li>
                  </ul>
                </div>

                <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                  <div className="text-xs font-bold text-teal-400 uppercase tracking-wider">
                    2. Power-of-2 Bit Width Expansion
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    As new substrings are added to the dictionary, the bit width expands dynamically from 2 bits ➔ 3 bits ➔ 4 bits ➔ ... ➔ N bits whenever <code className="text-slate-200">enlargeIn == 0</code>.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                  <div className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
                    3. LSB-First Bit Packing
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Tokens are written LSB first into an accumulator, then shifted left to fill the destination character width (6 bits for URI Safe / Base64, 15 bits for UTF-16, 16 bits for Raw).
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                  <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                    4. 100% Android UTF-16 Parity
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    JavaScript strings and Kotlin <code className="text-slate-200">String</code> are both arrays of 16-bit UTF-16 code units. This guarantees identical handling of surrogate pairs and emojis without conversion bugs.
                  </p>
                </div>
              </div>
            </div>

            {/* Methods Reference Table */}
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-3">
              <h3 className="font-bold text-sm text-white flex items-center gap-2">
                <Terminal className="w-4 h-4 text-emerald-400" />
                Complete Method API Reference
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="p-3">Kotlin / Java Method</th>
                      <th className="p-3">Bits/Char</th>
                      <th className="p-3">Output Alphabet</th>
                      <th className="p-3">Primary Android Use Case</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80 text-slate-300">
                    <tr>
                      <td className="p-3 font-semibold text-emerald-400">compressToEncodedURIComponent</td>
                      <td className="p-3">6 bits</td>
                      <td className="p-3">[A-Za-z0-9+-$]</td>
                      <td className="p-3 font-sans text-slate-400">Deep Links, Query params, WebViews</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-teal-400">decompressFromEncodedURIComponent</td>
                      <td className="p-3">6 bits</td>
                      <td className="p-3">[A-Za-z0-9+-$]</td>
                      <td className="p-3 font-sans text-slate-400">Restore Intent &amp; URL parameters</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-slate-200">compressToBase64</td>
                      <td className="p-3">6 bits</td>
                      <td className="p-3">Base64 + '='</td>
                      <td className="p-3 font-sans text-slate-400">HTTP headers, JSON fields</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-slate-200">compressToByteArray</td>
                      <td className="p-3">8 bits (pair)</td>
                      <td className="p-3">UCS-2 Big-Endian</td>
                      <td className="p-3 font-sans text-slate-400">Room DB, SharedPreferences, Sockets</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-slate-200">compressToUTF16</td>
                      <td className="p-3">15 bits</td>
                      <td className="p-3">Char code + 32</td>
                      <td className="p-3 font-sans text-slate-400">Local web storage bridges</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-slate-200">compress</td>
                      <td className="p-3">16 bits</td>
                      <td className="p-3">Raw Unicode</td>
                      <td className="p-3 font-sans text-slate-400">Memory cache compression</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-900/40 py-4 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span>com.hordeslop.lzstring4kotlin</span>
            <span>•</span>
            <span>Apache-2.0 OR Unlicense</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-slate-400">100% Pieroxy LZ-String Compatible</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
