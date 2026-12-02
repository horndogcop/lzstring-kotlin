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

console.log(`\nResults: ${results.length - failed}/${results.length} passed.`);
if (failed > 0) {
  process.exit(1);
} else {
  console.log("All tests passed successfully!");
}
