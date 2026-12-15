#!/usr/bin/env node
/**
 * Check every link in the built site.
 *
 * Usage: node bin/check-links.ts [dist dir] [--external]
 *
 * For each page in the build, the command checks that every internal link, image, script and
 * stylesheet points to a file in the build, and that every `#fragment` names an id on the target page.
 * A link to `https://plotly.com/...` counts as internal. A link to a path that another build serves
 * is skipped when `link-check.json` lists its prefix and the build has no such page. With `--external`, the command also requests
 * every other `http` and `https` URL. External checks are slow and can fail for reasons that are not
 * a broken link, so CI does not run them.
 *
 * Exit code: 0 when every link works, 1 when any link is broken, 2 for a usage error.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { POC_ROOT } from "../lib/markdown.ts";

interface IgnoreEntry {
  prefix: string;
  /** Paths under the prefix that this build owns, so a missing page there is still broken */
  except?: string[];
  reason: string;
}
interface Config {
  ignore?: IgnoreEntry[];
  /** Pages under these prefixes are not read for links. The legacy pages are snapshots with the links they had. */
  skipSources?: IgnoreEntry[];
  /** External URLs that start with one of these are not requested */
  ignoreExternal?: string[];
}
interface Broken {
  page: string;
  url: string;
  reason: string;
}

const args = process.argv.slice(2);
const checkExternal = args.includes("--external");
const dist = path.resolve(args.find((a) => !a.startsWith("--")) ?? "dist");
if (!existsSync(dist)) {
  console.error(`${dist} does not exist; run the build first`);
  process.exit(2);
}

// A preview build under a subpath, such as DOCS_BASE=/graphing-library-docs/, puts the base in every link
const BASE = (process.env.DOCS_BASE ?? "/").replace(/\/+$/, "");
const SITE_ORIGINS = new Set(["https://plotly.com", "http://plotly.com"]);
const ignoreFile = path.join(POC_ROOT, "link-check.json");
const config: Config = existsSync(ignoreFile) ? JSON.parse(readFileSync(ignoreFile, "utf8")) : {};
const ignored: IgnoreEntry[] = config.ignore ?? [];
const skippedSources: IgnoreEntry[] = config.skipSources ?? [];
const used = new Set<IgnoreEntry>();

// Every file in the build, as a path relative to dist with forward slashes
const files = new Set<string>();
const pages: string[] = [];
walk(dist, "");

const ids = new Map<string, Set<string>>();
const links: { page: string; url: string }[] = [];
for (const page of pages) {
  const url = pageUrl(page);
  if (skippedSources.some((entry) => url.startsWith(entry.prefix) && !(entry.except ?? []).some((prefix) => url.startsWith(prefix)))) continue;
  const html = stripCode(readFileSync(path.join(dist, page), "utf8"));
  ids.set(page, new Set([...html.matchAll(/\s(?:id|name)=(?:"([^"]*)"|'([^']*)')/g)].map((m) => decodeEntities(m[1] ?? m[2] ?? ""))));
  for (const m of html.matchAll(/<(?:a|link|img|script|source|iframe|video|audio)\b[^>]*?\s(?:href|src)=(?:"([^"]*)"|'([^']*)')[^>]*>/gi)) {
    // A preconnect hint names a server, not a page
    if (/\srel=["']?(?:preconnect|dns-prefetch)/i.test(m[0])) continue;
    links.push({ page, url: decodeEntities(m[1] ?? m[2] ?? "") });
  }
}

const broken: Broken[] = [];
const skipped = new Map<string, number>();
const external = new Map<string, string[]>();
let checked = 0;
for (const { page, url } of links) {
  const result = check(page, url);
  if (result === "ok") checked++;
  else if (result.startsWith("skip:")) skipped.set(result.slice(5), (skipped.get(result.slice(5)) ?? 0) + 1);
  else if (result.startsWith("external:")) external.set(url, [...(external.get(url) ?? []), page]);
  else broken.push({ page, url, reason: result });
}

if (checkExternal) await checkExternalLinks();

report();
process.exit(broken.length ? 1 : 0);

/** Decide whether one link works. Returns `ok`, `skip:<reason>`, `external:` or the reason it is broken. */
function check(page: string, raw: string): string {
  const url = raw.trim();
  if (!url || /^(mailto:|tel:|javascript:|data:|blob:)/i.test(url)) return "skip:not a page link";
  const here = new URL(pageUrl(page), "https://site.invalid");
  let target: URL;
  try {
    target = new URL(url, here);
  } catch {
    return "not a valid URL";
  }
  if (target.origin !== here.origin) {
    if (!SITE_ORIGINS.has(target.origin)) return "external:";
    target = new URL(target.pathname + target.search + target.hash, here);
  }
  let pathname = decodeURIComponent(target.pathname);
  if (BASE && (pathname === BASE || pathname.startsWith(`${BASE}/`))) pathname = pathname.slice(BASE.length) || "/";
  const file = resolveFile(pathname);
  if (!file) {
    // Another build serves this path, or the page is not migrated yet
    const hit = ignored.find((entry) => pathname.startsWith(entry.prefix) && !(entry.except ?? []).some((prefix) => pathname.startsWith(prefix)));
    if (hit) {
      used.add(hit);
      return `skip:${hit.prefix} (${hit.reason})`;
    }
    return "no such file in the build";
  }
  const fragment = decodeURIComponent(target.hash.slice(1));
  if (fragment && fragment !== "_top" && ids.has(file) && !ids.get(file)!.has(fragment)) return `no element with id "${fragment}" on ${pageUrl(file)}`;
  return "ok";
}

/** The file in the build that a path serves, or `undefined` */
function resolveFile(pathname: string): string | undefined {
  const clean = pathname.replace(/^\/+/, "");
  const candidates = pathname.endsWith("/") || clean === "" ? [`${clean}index.html`] : path.extname(clean) ? [clean] : [`${clean}/index.html`, `${clean}.html`];
  return candidates.find((candidate) => files.has(candidate));
}

function pageUrl(file: string): string {
  return `/${file.replace(/(^|\/)index\.html$/, "$1")}`;
}

function walk(dir: string, prefix: string): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) walk(path.join(dir, entry.name), relative);
    else {
      files.add(relative);
      // The search index pages are fragments, not pages that link to anything
      if (entry.name.endsWith(".html") && !relative.startsWith("pagefind/")) pages.push(relative);
    }
  }
}

/** Remove script and style bodies and comments, which can hold text that looks like a link */
function stripCode(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/gi, "$1</script>")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ");
}

function decodeEntities(text: string): string {
  return text.replaceAll("&amp;", "&").replaceAll("&quot;", '"').replaceAll("&#39;", "'").replaceAll("&lt;", "<").replaceAll("&gt;", ">");
}

/** Request each external URL once. A 404 or 410 or a failed connection is broken. Other errors are warnings. */
async function checkExternalLinks(): Promise<void> {
  const skip = config.ignoreExternal ?? [];
  const urls = [...external.keys()].filter((url) => !skip.some((prefix) => url.startsWith(prefix)));
  const warnings: string[] = [];
  let next = 0;
  const worker = async () => {
    while (next < urls.length) {
      const url = urls[next++]!;
      try {
        let response = await fetch(url, { method: "HEAD", redirect: "follow", signal: AbortSignal.timeout(15_000) });
        // Some servers refuse HEAD
        if (response.status === 405 || response.status === 403 || response.status === 501) response = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(15_000) });
        if (response.status === 404 || response.status === 410) for (const page of external.get(url)!) broken.push({ page, url, reason: `HTTP ${response.status}` });
        else if (!response.ok) warnings.push(`${url}: HTTP ${response.status}`);
      } catch (error) {
        for (const page of external.get(url)!) broken.push({ page, url, reason: `request failed: ${error instanceof Error ? error.message : String(error)}` });
      }
    }
  };
  await Promise.all(Array.from({ length: 8 }, worker));
  if (warnings.length) console.log(`${warnings.length} external URLs answered with an error that is not a 404, so they are not counted as broken:\n  ${warnings.join("\n  ")}\n`);
}

function report(): void {
  const byTarget = new Map<string, { reason: string; pages: Set<string> }>();
  for (const b of broken) {
    const entry = byTarget.get(b.url) ?? { reason: b.reason, pages: new Set() };
    entry.pages.add(pageUrl(b.page));
    byTarget.set(b.url, entry);
  }
  for (const [url, { reason, pages: where }] of [...byTarget].sort()) {
    const list = [...where];
    console.log(`BROKEN  ${url}\n        ${reason}\n        on ${list.slice(0, 3).join(", ")}${list.length > 3 ? ` and ${list.length - 3} more` : ""}`);
  }
  for (const [what, count] of [...skipped].sort()) console.log(`skipped ${count} link${count === 1 ? "" : "s"} to ${what}`);
  for (const entry of ignored) if (!used.has(entry)) console.log(`unused entry in link-check.json: ${entry.prefix}. Remove it if the page now exists.`);
  console.log(`\n${links.length} links on ${new Set(links.map((l) => l.page)).size} pages: ${checked} work, ${byTarget.size} broken target${byTarget.size === 1 ? "" : "s"}, ${external.size} external URL${external.size === 1 ? "" : "s"}${checkExternal ? " checked" : " not checked"}`);
}
