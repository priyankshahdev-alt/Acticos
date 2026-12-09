/**
 * Quick post-deploy smoke test.
 *
 *   node scripts/smoke.mjs https://api.example.com
 */
const base = (process.argv[2] || "http://localhost:8080").replace(/\/+$/, "");

const endpoints = [
  "/api/health",
  "/api/infotech/health",
  "/api/infotech/public/cms",
  "/api/international/health",
  "/api/international/products",
  "/api/sports/health",
  "/api/sports/tournaments",
];

let failed = 0;

for (const path of endpoints) {
  try {
    const response = await fetch(`${base}${path}`, { headers: { Accept: "application/json" } });
    const text = await response.text();
    const ok = response.ok && text.includes('"success":true');
    if (!ok) failed += 1;
    console.log(`${ok ? "ok  " : "FAIL"} ${response.status} ${path}`);
  } catch (error) {
    failed += 1;
    console.log(`FAIL --- ${path} :: ${error instanceof Error ? error.message : String(error)}`);
  }
}

if (failed > 0) {
  console.error(`\n${failed} endpoint(s) failed.`);
  process.exit(1);
}

console.log("\nAll smoke checks passed.");
