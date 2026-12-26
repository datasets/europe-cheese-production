#!/usr/bin/env node
// The numbers quoted on the page, recomputed from data/. Run after each refresh: node scripts/facts.mjs
import { readFileSync } from "node:fs";
const rows = readFileSync(new URL("../data/cheese-by-country.csv", import.meta.url), "utf8").trim().split("\n").slice(1).map((l) => {
  const [code, country, year, v, ...s] = l.split(",");
  return { code, country, year: +year, v: v === "" ? null : +v, status: s.join(",").replaceAll('"', "") };
});
const get = (c, y) => rows.find((r) => r.code === c && r.year === y)?.v ?? null;
const have = rows.filter((r) => r.v !== null), last = Math.max(...have.map((r) => r.year));
const rank = (y) => have.filter((r) => r.year === y).sort((a, b) => b.v - a.v);
const total = rank(last).reduce((s, r) => s + r.v, 0);
console.log(`latest year ${last}; ${rank(last).length} countries with a figure, together ${total.toFixed(0)}`);
console.log("top 12:", rank(last).slice(0, 12).map((r) => `${r.country} ${r.v} (${(100 * r.v / total).toFixed(1)}%)`).join("; "));
console.log("Germany / France:", (get("DE", last) / get("FR", last)).toFixed(3), " years France ahead:", have.filter((r) => r.code === "FR" && r.v > get("DE", r.year)).map((r) => r.year).join(" "));
console.log("biggest maker each year:", [...new Set(have.map((r) => r.year))].sort().map((y) => `${y} ${rank(y)[0].code}`).join(" "));
for (const c of ["DE", "FR", "IT", "PL", "NL", "DK", "IE", "TR", "ES", "GR", "GB"]) {
  const s = have.filter((r) => r.code === c), max = s.reduce((m, r) => (r.v > m.v ? r : m));
  console.log(`${c}: first ${s[0].year} ${s[0].v}; 20 years before ${get(c, last - 20)}; latest ${s.at(-1).year} ${s.at(-1).v}; ratio to 20y ${(s.at(-1).v / get(c, last - 20)).toFixed(2)}; peak ${max.year} ${max.v}`);
}
console.log("Poland v Netherlands:", have.filter((r) => r.code === "PL").map((r) => `${r.year} ${r.v > get("NL", r.year) ? "PL" : "NL"}`).join(" "));
console.log("growth over 20 years, places over 50:", have.filter((r) => r.year === last && get(r.code, last - 20) > 50).map((r) => [r.v / get(r.code, last - 20), r.country]).sort((a, b) => b[0] - a[0]).map(([k, c]) => `${c} ${k.toFixed(2)}`).join("; "));
console.log("\nfirst and last year, gaps:");
for (const c of [...new Set(rows.map((r) => r.code))]) {
  const y = have.filter((r) => r.code === c).map((r) => r.year), gaps = [];
  for (let k = y[0]; k < y.at(-1); k++) if (!y.includes(k)) gaps.push(k);
  console.log(`${c} ${y[0]}-${y.at(-1)}${gaps.length ? ` gaps ${gaps.join(" ")}` : ""}`);
}
console.log("\njumps of 25% or more, places over 20:");
for (const c of [...new Set(rows.map((r) => r.code))]) have.filter((r) => r.code === c).forEach((r, i, a) => { const p = a[i - 1]; if (p && Math.max(p.v, r.v) > 20 && (r.v / p.v > 1.25 || r.v / p.v < 0.8)) console.log(`${r.country} ${p.year} ${p.v} -> ${r.year} ${r.v}`); });
