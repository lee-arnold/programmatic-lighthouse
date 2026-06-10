import fs from "fs";
import data from "./runs/2026-04-08-10-29-33/scores.json" with { type: "json" };

const OUTPUT_FILE = "./results.csv";

const columns = [
  "page",
  "run",
  "performance",
  "seo",
  "lcp",
  "cls",
  "tbtMs",
  "fcpMs",
  "mainthreadWorkMs",
  "bootupTimeMs",
  "totalPageWeight",
  "speedIndexMs",
];

const escapeCsv = (value: unknown) => {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

const rows = [columns.join(",")];

for (const [page, metrics] of Object.entries(data)) {
  const runCount = Math.max(
    ...columns
      .filter((c) => c !== "page" && c !== "run")
      .map((c) => (Array.isArray(metrics[c]) ? metrics[c].length : 0)),
  );

  for (let i = 0; i < runCount; i++) {
    const row = {
      page,
      run: i + 1,
      performance: metrics.performance?.[i] ?? "",
      seo: metrics.seo?.[i] ?? "",
      lcp: metrics.lcp?.[i] ?? "",
      cls: metrics.cls?.[i] ?? "",
      tbtMs: metrics.tbtMs?.[i] ?? "",
      fcpMs: metrics.fcpMs?.[i] ?? "",
      mainthreadWorkMs: metrics.mainthreadWorkMs?.[i] ?? "",
      bootupTimeMs: metrics.bootupTimeMs?.[i] ?? "",
      totalPageWeight: metrics.totalPageWeight?.[i] ?? "",
      speedIndexMs: metrics.speedIndexMs?.[i] ?? "",
    };

    rows.push(columns.map((col) => escapeCsv(row[col])).join(","));
  }
}

fs.rmSync(OUTPUT_FILE, { force: true });
fs.writeFileSync(OUTPUT_FILE, rows.join("\n"));

console.log(`Wrote ${OUTPUT_FILE}`);
