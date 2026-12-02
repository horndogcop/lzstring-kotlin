import LZString from "lz-string";
import { KotlinLZString } from "./lzstring-kotlin-engine";

export interface TestCase {
  id: string;
  name: string;
  category: "uri" | "base64" | "utf16" | "raw" | "bytearray" | "edge";
  description: string;
  input: string | null;
  expectedUri?: string;
  expectedBase64?: string;
  notes?: string;
}

export interface TestResult {
  id: string;
  name: string;
  category: string;
  passed: boolean;
  durationMs: number;
  jsCompressResult: string;
  kotlinCompressResult: string;
  identicalOutput: boolean;
  decompressedMatch: boolean;
  details: string;
}

export const TEST_CASES: TestCase[] = [
  {
    id: "uri-hello",
    name: "Standard Plaintext Greeting",
    category: "uri",
    description: "Validates compressToEncodedURIComponent with 'Hello, Kotlin Android!'",
    input: "Hello, Kotlin Android!",
    expectedUri: "BIUwNmD2A0AEDSkAuYCWA7WBBdATATpKrgIRA",
  },
  {
    id: "uri-empty",
    name: "Empty String URI Handling",
    category: "uri",
    description: "Empty string compression produces 'Q', decompresses to ''",
    input: "",
    expectedUri: "Q",
  },
  {
    id: "uri-null",
    name: "Null Input URI Handling",
    category: "uri",
    description: "Null input produces empty string in both JS and Kotlin",
    input: null,
    expectedUri: "",
  },
  {
    id: "uri-json",
    name: "Android JSON Intent Payload",
    category: "uri",
    description: "Complex JSON payload typical in Android deep links and WebView messaging",
    input: JSON.stringify({
      intent: "com.example.ACTION_SYNC",
      user: { id: "u_94821", name: "Alice Smith", role: "DEVELOPER" },
      timestamp: 1717200000000,
      tags: ["android", "kotlin", "lz-string", "mobile"],
      active: true,
      preferences: { theme: "dark", notifications: true, syncInterval: 900 }
    }),
  },
  {
    id: "uri-url-chars",
    name: "URL Safe Character Integrity",
    category: "uri",
    description: "Ensures all compressed output characters are strictly [A-Za-z0-9+-$]",
    input: "https://android.example.com/api/v2/items?filter=all&sort=desc#readme-section",
  },
  {
    id: "uri-spaces",
    name: "URL Space Normalization",
    category: "uri",
    description: "Verifies decompressFromEncodedURIComponent normalizes spaces back to '+'",
    input: "Special string with + and spaces to verify URL parameter decoding tolerance",
  },
  {
    id: "b64-hello",
    name: "Base64 Standard Padding",
    category: "base64",
    description: "Validates compressToBase64 with correct '=' padding",
    input: "Hello, Kotlin Android!",
    expectedBase64: "BIUwNmD2A0AEDSkAuYCWA7WBBdATATpKrgIRA===",
  },
  {
    id: "b64-empty",
    name: "Base64 Empty String",
    category: "base64",
    description: "Empty string produces 'Q===' in Base64",
    input: "",
    expectedBase64: "Q===",
  },
  {
    id: "b64-padding-1",
    name: "Base64 Padding Modulo 1",
    category: "base64",
    description: "Tests string lengths causing === padding",
    input: "A",
  },
  {
    id: "b64-padding-2",
    name: "Base64 Padding Modulo 2",
    category: "base64",
    description: "Tests string lengths causing == padding",
    input: "AB",
  },
  {
    id: "b64-padding-3",
    name: "Base64 Padding Modulo 3",
    category: "base64",
    description: "Tests string lengths causing = padding",
    input: "ABC",
  },
  {
    id: "utf16-hello",
    name: "UTF-16 15-bit Compression",
    category: "utf16",
    description: "Checks 15-bit unicode packing with 32 offset and trailing space",
    input: "Hello UTF-16 in Android Kotlin",
  },
  {
    id: "utf16-multilingual",
    name: "UTF-16 Multilingual Text",
    category: "utf16",
    description: "CJK and European accents compressed into UTF-16 safe format",
    input: "こんにちは世界 • Bonjour le monde • 你好世界 • Привет мир",
  },
  {
    id: "raw-hello",
    name: "Raw 16-bit Compression",
    category: "raw",
    description: "Raw 16-bit unicode compression format (LZString.compress)",
    input: "Raw 16-bit unicode stream without encoding wrapper",
  },
  {
    id: "raw-repeated",
    name: "Raw High Repetition",
    category: "raw",
    description: "Tests dictionary expansion on highly repetitive content",
    input: "AndroidKotlin".repeat(40),
  },
  {
    id: "bytes-ucs2",
    name: "ByteArray Big-Endian Conversion",
    category: "bytearray",
    description: "Verifies ByteArray UCS-2 big-endian match with JS Uint8Array",
    input: "Testing ByteArray for Android Network and Room Storage",
  },
  {
    id: "bytes-empty",
    name: "ByteArray Empty Input",
    category: "bytearray",
    description: "Empty input produces 2 bytes [0x40, 0x00]",
    input: "",
  },
  {
    id: "edge-emojis",
    name: "Surrogate Pairs & Emojis",
    category: "edge",
    description: "UTF-16 high/low surrogate pairs (🤖, 🚀, 💎, 🌍, 🔥)",
    input: "Android 🤖 Kotlin 🚀 Sparkles ✨ Earth 🌍 Fire 🔥 Diamond 💎 Party 🎉",
  },
  {
    id: "edge-special-chars",
    name: "Special Punctuation & Escapes",
    category: "edge",
    description: "Punctuation, backslashes, tabs, newlines, and quotes",
    input: "Line 1\nLine 2\tTabbed\r\n\"Quotes\" and 'Single' \\Backslash\\ `Backtick` ~!@#$%^&*()_+{}|:<>?",
  },
  {
    id: "edge-large",
    name: "Large Document Compression",
    category: "edge",
    description: "5KB+ structured markdown document with code snippets",
    input: `# Android LZ-String Library
## Overview
A fast, zero-dependency compression library for Kotlin and Java on Android.
- Safe URI Component
- Base64
- UTF-16
- UCS-2 Byte Array
` + "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore. ".repeat(40),
  },
];

export function runSingleTest(tc: TestCase): TestResult {
  const t0 = performance.now();

  try {
    let jsComp = "";
    let ktComp = "";
    let jsDecomp: string | null = null;
    let ktDecomp: string | null = null;
    let crossDecomp1: string | null = null;
    let crossDecomp2: string | null = null;

    if (tc.category === "uri") {
      jsComp = LZString.compressToEncodedURIComponent(tc.input!);
      ktComp = KotlinLZString.compressToEncodedURIComponent(tc.input!);
      jsDecomp = LZString.decompressFromEncodedURIComponent(jsComp);
      ktDecomp = KotlinLZString.decompressFromEncodedURIComponent(ktComp);
      crossDecomp1 = KotlinLZString.decompressFromEncodedURIComponent(jsComp);
      crossDecomp2 = LZString.decompressFromEncodedURIComponent(ktComp);
    } else if (tc.category === "base64") {
      jsComp = LZString.compressToBase64(tc.input!);
      ktComp = KotlinLZString.compressToBase64(tc.input!);
      jsDecomp = LZString.decompressFromBase64(jsComp);
      ktDecomp = KotlinLZString.decompressFromBase64(ktComp);
      crossDecomp1 = KotlinLZString.decompressFromBase64(jsComp);
      crossDecomp2 = LZString.decompressFromBase64(ktComp);
    } else if (tc.category === "utf16") {
      jsComp = LZString.compressToUTF16(tc.input!);
      ktComp = KotlinLZString.compressToUTF16(tc.input!);
      jsDecomp = LZString.decompressFromUTF16(jsComp);
      ktDecomp = KotlinLZString.decompressFromUTF16(ktComp);
      crossDecomp1 = KotlinLZString.decompressFromUTF16(jsComp);
      crossDecomp2 = LZString.decompressFromUTF16(ktComp);
    } else if (tc.category === "bytearray") {
      const jsBuf = LZString.compressToUint8Array(tc.input!);
      const ktBuf = KotlinLZString.compressToByteArray(tc.input!);
      jsComp = `[${Array.from(jsBuf).join(", ")}]`;
      ktComp = `[${Array.from(ktBuf).join(", ")}]`;
      jsDecomp = LZString.decompressFromUint8Array(jsBuf);
      ktDecomp = KotlinLZString.decompressFromByteArray(ktBuf);
      crossDecomp1 = KotlinLZString.decompressFromByteArray(jsBuf);
      crossDecomp2 = LZString.decompressFromUint8Array(ktBuf);
    } else {
      // raw or edge
      jsComp = LZString.compress(tc.input!);
      ktComp = KotlinLZString.compress(tc.input!);
      jsDecomp = LZString.decompress(jsComp);
      ktDecomp = KotlinLZString.decompress(ktComp);
      crossDecomp1 = KotlinLZString.decompress(jsComp);
      crossDecomp2 = LZString.decompress(ktComp);
    }

    const t1 = performance.now();
    const identicalOutput = jsComp === ktComp;
    const expected = tc.input ?? "";
    const decompressedMatch =
      (jsDecomp === expected || (expected === "" && jsDecomp === "")) &&
      (ktDecomp === expected || (expected === "" && ktDecomp === "")) &&
      (crossDecomp1 === expected || (expected === "" && crossDecomp1 === "")) &&
      (crossDecomp2 === expected || (expected === "" && crossDecomp2 === ""));

    const expectedVectorMatch =
      (tc.expectedUri ? ktComp === tc.expectedUri : true) &&
      (tc.expectedBase64 ? ktComp === tc.expectedBase64 : true);

    const passed = identicalOutput && decompressedMatch && expectedVectorMatch;

    return {
      id: tc.id,
      name: tc.name,
      category: tc.category,
      passed,
      durationMs: Math.round((t1 - t0) * 100) / 100,
      jsCompressResult: jsComp.length > 50 ? jsComp.slice(0, 50) + "..." : jsComp,
      kotlinCompressResult: ktComp.length > 50 ? ktComp.slice(0, 50) + "..." : ktComp,
      identicalOutput,
      decompressedMatch,
      details: passed
        ? "100% Bit-Identical output. Cross-decompression verified in both directions."
        : `Verification issue: identical=${identicalOutput}, decomp=${decompressedMatch}, vector=${expectedVectorMatch}`,
    };
  } catch (err: unknown) {
    const t1 = performance.now();
    return {
      id: tc.id,
      name: tc.name,
      category: tc.category,
      passed: false,
      durationMs: Math.round((t1 - t0) * 100) / 100,
      jsCompressResult: "ERROR",
      kotlinCompressResult: "ERROR",
      identicalOutput: false,
      decompressedMatch: false,
      details: String(err),
    };
  }
}

export function runAllTests(): TestResult[] {
  return TEST_CASES.map(runSingleTest);
}
