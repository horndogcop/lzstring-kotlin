import LZString from "lz-string";
import { KotlinLZString } from "./src/lib/lzstring-kotlin-engine";
import { runAllTests } from "./src/lib/test-suite";

console.log("=== Running LZString Kotlin / JS Cross-Verification Tests ===");
const results = runAllTests();
let failed = 0;

for (const r of results) {
  if (r.passed) {
    console.log(`✓ [PASS] [${r.category.toUpperCase()}] ${r.name} (${r.durationMs}ms)`);
  } else {
    failed++;
    console.error(`✗ [FAIL] [${r.category.toUpperCase()}] ${r.name}`);
    console.error(`  Details: ${r.details}`);
  }
}

const invalidCases: Array<[string, () => string | null, () => string | null]> = [
  ["Invalid Base64", () => LZString.decompressFromBase64("invalid!@#$"), () => KotlinLZString.decompressFromBase64("invalid!@#$")],
  ["Invalid URI ???", () => LZString.decompressFromEncodedURIComponent("???"), () => KotlinLZString.decompressFromEncodedURIComponent("???")],
  ["Invalid Raw space", () => LZString.decompress(" "), () => KotlinLZString.decompress(" ")],
  ["Invalid UTF16 space", () => LZString.decompressFromUTF16(" "), () => KotlinLZString.decompressFromUTF16(" ")],
  ["Truncated URI BIU", () => LZString.decompressFromEncodedURIComponent("BIU"), () => KotlinLZString.decompressFromEncodedURIComponent("BIU")],
  ["Truncated Base64 BIU", () => LZString.decompressFromBase64("BIU"), () => KotlinLZString.decompressFromBase64("BIU")],
  ["Truncated Raw a", () => LZString.decompress("a"), () => KotlinLZString.decompress("a")],
];

for (const [name, jsFn, ktFn] of invalidCases) {
  const jsOut = jsFn();
  const ktOut = ktFn();
  if (jsOut === ktOut) {
    console.log(`✓ [PASS] [INVALID] ${name} -> ${JSON.stringify(ktOut)}`);
  } else {
    failed++;
    console.error(`✗ [FAIL] [INVALID] ${name}: expected ${JSON.stringify(jsOut)}, got ${JSON.stringify(ktOut)}`);
  }
}

const total = results.length + invalidCases.length;
console.log(`\nResults: ${total - failed}/${total} passed.`);
if (failed > 0) {
  process.exit(1);
} else {
  console.log("All tests passed successfully!");
}

