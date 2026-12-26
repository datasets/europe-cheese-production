#!/usr/bin/env node
// Cows' milk cheese made in each European country, every year since 1968.
//   node scripts/build.mjs             fetch the table from Eurostat into archive/, then write data/
//   node scripts/build.mjs --offline   build from the copy already in archive/
//
// Source: https://ec.europa.eu/eurostat/databrowser/view/apro_mk_cola/default/table
//         (product D7121 "Cheese from cows'milk (pure)", item PRD "Product obtained", unit THS_T thousand tonnes)
// Retrieved: first on 2026-12-26, then by the monthly job
// Terms: "Reuse of statistical data, metadata, publications, and other dissemination tools published on this
//         website for commercial or non-commercial purposes is authorised provided the source is acknowledged."
//         with exceptions: https://ec.europa.eu/eurostat/help/copyright-notice (copy in archive/)
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const RAW = join(ROOT, "archive", "apro_mk_cola-D7121.tsv");
const SERIES = "A,PRD,D7121,THS_T";
const URL_ = "https://ec.europa.eu/eurostat/api/dissemination/sdmx/2.1/data/apro_mk_cola/A.PRD.D7121.THS_T.?format=TSV&compressed=false";
const fail = (m) => { throw new Error(m); };

// Eurostat's code: [ISO 3166 code, name]. Eurostat writes Greece EL and the United Kingdom UK.
const COUNTRIES = {
  AL: ["AL", "Albania"], AT: ["AT", "Austria"], BA: ["BA", "Bosnia and Herzegovina"], BE: ["BE", "Belgium"], BG: ["BG", "Bulgaria"],
  CH: ["CH", "Switzerland"], CY: ["CY", "Cyprus"], CZ: ["CZ", "Czechia"], DE: ["DE", "Germany"], DK: ["DK", "Denmark"], EE: ["EE", "Estonia"],
  EL: ["GR", "Greece"], ES: ["ES", "Spain"], FI: ["FI", "Finland"], FR: ["FR", "France"], HR: ["HR", "Croatia"], HU: ["HU", "Hungary"],
  IE: ["IE", "Ireland"], IS: ["IS", "Iceland"], IT: ["IT", "Italy"], LT: ["LT", "Lithuania"], LU: ["LU", "Luxembourg"], LV: ["LV", "Latvia"],
  ME: ["ME", "Montenegro"], MK: ["MK", "North Macedonia"], MT: ["MT", "Malta"], NL: ["NL", "Netherlands"], NO: ["NO", "Norway"],
  PL: ["PL", "Poland"], PT: ["PT", "Portugal"], RO: ["RO", "Romania"], RS: ["RS", "Serbia"], SE: ["SE", "Sweden"], SI: ["SI", "Slovenia"],
  SK: ["SK", "Slovakia"], TR: ["TR", "Turkey"], UK: ["GB", "United Kingdom"],
};
// Not in the table yet, but may join it (EU candidates and EFTA, so under the same terms).
const MAY_JOIN = { GE: ["GE", "Georgia"], LI: ["LI", "Liechtenstein"], MD: ["MD", "Moldova"], UA: ["UA", "Ukraine"] };
// Totals for groups of countries: nearly all withheld or empty, so left out.
const GROUPS = /^(EU|EU\d\d(_\d{4})?|EEA|EFTA|EA|EA\d\d)$/;
const FLAGS = {
  b: "break in series", d: "definition differs", e: "estimated", f: "forecast", i: "imputed", n: "not significant",
  p: "provisional", u: "low reliability", "@C": "confidential",
};
const flagWords = (f, at) => {
  if (!f) return "";
  if (FLAGS[f]) return FLAGS[f];
  return [...f].map((c) => FLAGS[c] ?? fail(`${at}: unknown Eurostat flag "${f}"`)).join(", ");
};

async function download() {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(URL_, { headers: { "user-agent": "DataHub (datahub.io)" }, signal: AbortSignal.timeout(60_000) });
      if (!res.ok) fail(`Eurostat answered HTTP ${res.status}`);
      return await res.text();
    } catch (e) {
      if (i === 4) throw e;
      console.log(`try ${i} failed (${e.message}); waiting`);
      await new Promise((r) => setTimeout(r, i * 15_000));
    }
  }
}

function parse(text) {
  if (!text.endsWith("\n")) fail("the file does not end with a line end: cut off?");
  const [head, ...lines] = text.trimEnd().split(/\r?\n/).map((l) => l.split("\t").map((c) => c.trim()));
  if (head[0] !== "freq,milkitem,dairyprod,unit,geo\\TIME_PERIOD") fail(`unexpected first column "${head[0]}"`);
  const years = head.slice(1).map(Number);
  if (years[0] !== 1968 || years.some((y, i) => y !== 1968 + i)) fail("the years are not 1968, 1969, ... in a row");
  const rows = [], seen = new Set();
  for (const cells of lines) {
    const at = cells[0].lastIndexOf(","), series = cells[0].slice(0, at), geo = cells[0].slice(at + 1);
    if (series !== SERIES) fail(`unexpected series "${series}"`);
    if (cells.length !== head.length) fail(`${geo}: ${cells.length} cells, expected ${head.length}`);
    if (GROUPS.test(geo)) continue;
    const [code, country] = COUNTRIES[geo] ?? MAY_JOIN[geo] ?? fail(`unknown country code "${geo}"`);
    if (seen.has(geo)) fail(`${geo} appears twice`);
    seen.add(geo);
    years.forEach((year, i) => {
      const m = /^(:|-?\d+(?:\.\d+)?)(?: (\S+))?$/.exec(cells[i + 1]) ?? fail(`${geo} ${year}: can't read "${cells[i + 1]}"`);
      const status = flagWords(m[2], `${geo} ${year}`);
      if (m[1] === ":" && !status) return; // nothing reported
      // Italy 1972 and Luxembourg 1996 are "0 n" between years of steady output: no figure, not zero cheese.
      const value = m[1] === ":" || (Number(m[1]) === 0 && /not significant/.test(status)) ? "" : m[1];
      if (Number(value) < 0) fail(`${geo} ${year}: negative`);
      rows.push({ code, country, year, value, status });
    });
  }
  const gone = Object.keys(COUNTRIES).filter((c) => !seen.has(c));
  if (gone.length) fail(`countries missing from the file: ${gone.join(", ")}`);
  return rows.sort((a, b) => a.country.localeCompare(b.country, "en") || a.year - b.year);
}

const withValue = (rows, year) => rows.filter((r) => r.year === year && r.value !== "").sort((a, b) => b.value - a.value || a.country.localeCompare(b.country, "en"));

/** The newest year in which every one of the ten biggest makers of the year before has a figure. */
function lastFullYear(rows) {
  const newest = Math.max(...rows.filter((r) => r.value !== "").map((r) => r.year));
  for (let y = newest; y > newest - 2; y--) {
    const have = new Set(withValue(rows, y).map((r) => r.code)), before = withValue(rows, y - 1).slice(0, 10);
    const missing = before.filter((r) => !have.has(r.code));
    if (before.length === 10 && !missing.length) return y;
    console.log(`${y} left out: no figure yet for ${missing.map((r) => r.country).join(", ") || "enough countries"}`);
  }
  fail("no full year among the newest two: has a big maker stopped reporting?");
}

function sanity(rows, last) {
  for (const [code, lo, hi] of [["DE", 1500, 5000], ["FR", 1000, 3500]]) {
    const v = Number(rows.find((r) => r.code === code && r.year === last)?.value);
    if (!(v >= lo && v <= hi)) fail(`${code} ${last}: ${v} thousand tonnes is not plausible (expected ${lo} to ${hi}); has the unit changed?`);
  }
  let prev = null;
  for (const r of rows.filter((x) => x.value !== "")) {
    if (prev?.code === r.code && Math.max(+prev.value, +r.value) > 20) {
      const k = r.value / prev.value;
      if (k > 4 || k < 0.25) fail(`${r.country}: ${prev.value} in ${prev.year}, then ${r.value} in ${r.year}: check the source`);
    }
    prev = r;
  }
}

const csv = (head, rows) => [head, ...rows].map((r) => r.map((c) => (/[",\n]/.test(c) ? `"${String(c).replaceAll('"', '""')}"` : c)).join(",")).join("\n") + "\n";

let text;
if (process.argv.includes("--offline")) text = readFileSync(RAW, "utf8");
else text = await download();

const all = parse(text), last = lastFullYear(all);
sanity(all, last);
const rows = all.filter((r) => r.year <= last);
if (!process.argv.includes("--offline")) { mkdirSync(dirname(RAW), { recursive: true }); writeFileSync(RAW, text); }

const EARLIER = 20;
const top = withValue(rows, last).slice(0, 10).map((r) => {
  const then = rows.find((x) => x.code === r.code && x.year === last - EARLIER)?.value;
  return [r.country, last, Math.round(r.value), then ? Math.round(then) : ""];
});
mkdirSync(join(ROOT, "data"), { recursive: true });
writeFileSync(join(ROOT, "data", "top-ten.csv"), csv(["country", "year", "cheese_thousand_tonnes", "cheese_thousand_tonnes_20_years_earlier"], top));
writeFileSync(join(ROOT, "data", "cheese-by-country.csv"), csv(["country_code", "country", "year", "cheese_thousand_tonnes", "status"], rows.map((r) => [r.code, r.country, r.year, r.value, r.status])));
console.log(`${rows.length} rows, ${new Set(rows.map((r) => r.code)).size} countries, 1968 to ${last}`);
