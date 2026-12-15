#!/usr/bin/env node
/**
 * Assert that every URL in the inventory resolves in one hop.
 *
 * Usage: node bin/check-redirects.ts <dist dir>
 *
 * The inventory is every `permalink` and every `redirect_from` in the content, plus every figure reference
 * page and redirect from `lib/reference/pages.ts`.
 * A permalink must be a real page. A redirect must be a meta-refresh page
 * whose target is a real page, never another redirect.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { CONTENT_DIR, parseFrontMatter } from "../lib/markdown.ts";
import { LEGACY_LIBRARIES, legacyLandingPath, legacyRedirects, readLegacyPages } from "../lib/legacy.ts";
import { REFERENCE_LANGUAGES, referencePages, referenceRedirects } from "../lib/reference/pages.ts";
import { loadSchema } from "../lib/reference/schema.ts";
import type { ReferenceLanguage } from "../lib/reference/types.ts";

// A preview build under a subpath, such as DOCS_BASE=/graphing-library-docs/, puts the base in every redirect target
const BASE = (process.env.DOCS_BASE ?? "/").replace(/\/+$/, "");
const stripBase = (url: string): string => (BASE && url.startsWith(`${BASE}/`) ? url.slice(BASE.length) : url);

const dist = path.resolve(process.argv[2] ?? "dist");
if (!existsSync(dist)) {
  console.error(`${dist} does not exist; run the build first`);
  process.exit(2);
}

interface Item {
  kind: "permalink" | "redirect";
  url: string;
  source: string;
  to?: string;
}
const inventory: Item[] = [];
walk(CONTENT_DIR);

// The reference pages and their redirects come from code, not from content files
const schema = await loadSchema();
for (const language of Object.keys(REFERENCE_LANGUAGES) as ReferenceLanguage[]) {
  for (const page of referencePages(language, schema)) inventory.push({ kind: "permalink", url: page.path, source: "lib/reference/pages.ts" });
}
for (const [from, to] of Object.entries(referenceRedirects())) inventory.push({ kind: "redirect", url: from, to, source: "lib/reference/pages.ts" });

// The legacy tutorials come from the pages.json file of each library
for (const library of LEGACY_LIBRARIES) {
  const pages = readLegacyPages(library.key);
  if (!pages.length) continue;
  inventory.push({ kind: "permalink", url: legacyLandingPath(library.key), source: `legacy/${library.key}` });
  for (const page of pages) inventory.push({ kind: "permalink", url: page.permalink, source: `legacy/${library.key}/pages.json` });
}
for (const [from, to] of Object.entries(legacyRedirects())) inventory.push({ kind: "redirect", url: from, to, source: "legacy" });
let failures = 0;
for (const item of inventory) {
  const file = path.join(dist, item.url.replace(/^\/+/, ""), "index.html");
  if (!existsSync(file)) {
    failures++;
    console.log(`MISSING  ${item.url}  (${item.kind} in ${item.source})`);
    continue;
  }
  const html = readFileSync(file, "utf8");
  const target = redirectTarget(html);
  if (item.kind === "permalink") {
    if (target) {
      failures++;
      console.log(`REDIRECT ${item.url} is a redirect to ${target}, but it is a permalink`);
    } else console.log(`ok       ${item.url}`);
    continue;
  }
  if (!target) {
    failures++;
    console.log(`NOHOP    ${item.url} should redirect to ${item.to} but is a normal page`);
    continue;
  }
  const targetFile = path.join(dist, target.replace(/^\/+/, ""), "index.html");
  if (!existsSync(targetFile)) {
    failures++;
    console.log(`DANGLING ${item.url} -> ${target} (target missing)`);
  } else if (redirectTarget(readFileSync(targetFile, "utf8"))) {
    failures++;
    console.log(`TWOHOPS  ${item.url} -> ${target} -> ${redirectTarget(readFileSync(targetFile, "utf8"))}`);
  } else console.log(`ok       ${item.url} -> ${target}`);
}
console.log(`\n${inventory.length} URLs checked, ${failures} problem${failures === 1 ? "" : "s"}`);
process.exit(failures ? 1 : 0);

function walk(dir: string) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith(".md")) {
      const { data } = parseFrontMatter(readFileSync(full, "utf8"));
      if (!data.permalink) continue;
      const source = path.relative(CONTENT_DIR, full);
      const to = "/" + String(data.permalink).replace(/^\/+/, "");
      inventory.push({ kind: "permalink", url: to, source });
      const froms = Array.isArray(data.redirect_from) ? data.redirect_from : data.redirect_from ? [data.redirect_from] : [];
      for (const from of froms) inventory.push({ kind: "redirect", url: "/" + String(from).replace(/^\/+/, "").replace(/\/+$/, "") + "/", to, source });
    }
  }
}

function redirectTarget(html: string): string | null {
  const meta = html.match(/<meta[^>]+http-equiv=["']refresh["'][^>]+content=["'][^"']*url=([^"'\s]+)/i);
  if (meta) return stripBase(meta[1]);
  const link = html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i);
  const refresh = html.match(/<meta[^>]+http-equiv=["']refresh["']/i);
  return refresh && link ? link[1].replace(/^https?:\/\/[^/]+/, "") : null;
}
