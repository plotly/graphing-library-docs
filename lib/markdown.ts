/**
 * Shared helpers for reading documentation pages.
 *
 * A page is a markdown file with YAML front matter. Examples are fenced code
 * blocks. The fence language decides whether the executor runs the block:
 * `javascript` runs, everything else is shown as text. Attributes after the
 * language refine that: `norun`, `browser`, `hide_code`, `added_in=<version>`.
 */
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import YAML from "yaml";
import type { Example, FenceAttrs, FenceMode, Page, PageData, Registry } from "./types.ts";

// Astro bundles the page code into dist/, so a path from import.meta.url does not lead to the repository there.
// Astro and every script run from the repository root, as Astro takes its own root from the working directory.
export const POC_ROOT = process.cwd();
export const CONTENT_DIR = path.join(POC_ROOT, "content");
export const ARTIFACTS_DIR = path.join(POC_ROOT, "artifacts");

export const RUNNABLE_LANGUAGES = new Set(["javascript", "python"]);

/** Read registry.json once */
export function readRegistry(): Registry {
  return JSON.parse(readFileSync(path.join(POC_ROOT, "registry.json"), "utf8"));
}

/**
 * The plotly.js release that the registry pins for the plotly_js library.
 *
 * @returns The version string, for example `4.1.1`
 * @throws When registry.json has no pin
 */
export function plotlyJsVersion(): string {
  const version = readRegistry().libraries.plotly_js?.current?.["plotly.js"];
  if (!version) throw new Error("registry.json has no plotly.js pin under libraries.plotly_js.current");
  return version;
}

/**
 * The plotly.js release that pages of one library render with.
 *
 * @param pageId - Page id, whose first segment is the registry key of its library, for example `plotly_py/basic/bar-charts`
 * @throws When the registry has no pin for that library
 */
export function renderPin(pageId: string): string {
  const key = pageId.split("/")[0] ?? "";
  const version = readRegistry().libraries[key]?.current?.["plotly.js"];
  if (!version) throw new Error(`registry.json has no plotly.js pin under libraries.${key}.current`);
  return version;
}

/** A quoted string that starts and ends with `$` and holds a TeX command, as plotly.js expects for a math label. HTML can escape the quotes. */
const MATH_LABEL = /(?:["'`]|&quot;|&#39;|&#x27;)\$[^\n]*?\\[a-zA-Z][^\n]*?\$(?:["'`]|&quot;|&#39;|&#x27;)/;

/** Tell whether a page body has a math label, so the page needs MathJax */
export function usesMath(text: string): boolean {
  return MATH_LABEL.test(text);
}

/**
 * The MathJax script that typesets math labels for one plotly.js release.
 *
 * plotly.js 1.x supports only MathJax 2. Later releases support MathJax 3.
 *
 * @param plotlyJs - plotly.js release that draws the page, for example `1.58.4`
 * @returns The URL of the script, which must load before the figures draw
 */
export function mathJaxScript(plotlyJs: string): string {
  return plotlyJs.startsWith("1.") ? "https://cdnjs.cloudflare.com/ajax/libs/mathjax/2.7.5/MathJax.js?config=TeX-MML-AM_CHTML" : "https://cdn.jsdelivr.net/npm/mathjax@3.2.2/es5/tex-svg.js";
}

/** The library releases an artifact of one page was established with: plotly.js, and plotly.py for Python pages */
export function baselineFor(pageId: string): Record<string, string> {
  const key = pageId.split("/")[0] ?? "";
  const current = readRegistry().libraries[key]?.current ?? {};
  return key === "plotly_py" ? { plotly: current.plotly ?? "", "plotly.js": renderPin(pageId) } : { "plotly.js": renderPin(pageId) };
}

/**
 * Read a front matter field that a page must have.
 *
 * @param data - Front matter of the page
 * @param key - Field to read
 * @param file - Path of the page, named in the error
 * @returns The field value
 * @throws When the page does not set the field
 */
export function requiredField(data: PageData, key: "name" | "permalink", file: string): string {
  const value = data[key];
  if (!value) throw new Error(`${path.relative(CONTENT_DIR, file)} has no ${key} in its front matter`);
  return value;
}

/**
 * Split a markdown document into front matter and body.
 *
 * @param text - Full file contents
 * @returns `{ data, body }` where `data` is the parsed YAML object, or `{}` when the file has no front matter
 */
export function parseFrontMatter(text: string): { data: PageData; body: string } {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { data: {}, body: text };
  return { data: YAML.parse(mergeRepeatedKeys(match[1])) ?? {}, body: text.slice(match[0].length) };
}

/**
 * Jekyll accepts a key written twice, such as two `redirect_from:` lines, and
 * keeps the last one. Strict YAML rejects it. Turn repeated scalar keys into a
 * list so nothing is lost when a Jekyll page is imported.
 */
function mergeRepeatedKeys(yamlText: string): string {
  const lines = yamlText.split("\n");
  const counts = new Map<string, number>();
  for (const line of lines) {
    const m = line.match(/^([A-Za-z_][\w-]*):\s*(\S.*)?$/);
    if (m) counts.set(m[1], (counts.get(m[1]) ?? 0) + 1);
  }
  const repeated = new Set([...counts].filter(([, n]) => n > 1).map(([k]) => k));
  if (!repeated.size) return yamlText;
  const values = new Map<string, string[]>();
  const out: string[] = [];
  for (const line of lines) {
    const m = line.match(/^([A-Za-z_][\w-]*):\s*(\S.*)?$/);
    if (m && repeated.has(m[1])) {
      if (m[2] !== undefined) values.set(m[1], [...(values.get(m[1]) ?? []), m[2]]);
      continue;
    }
    out.push(line);
  }
  for (const [key, list] of values) out.push(`${key}:`, ...list.map((v) => `  - ${v}`));
  return out.join("\n");
}

/** Turn a heading into a file-safe slug */
export function slugify(text: string): string {
  return String(text)
    .toLowerCase()
    .replace(/<[^>]*>/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "example";
}

/** Hash the example exactly as it appears in the markdown */
export function sourceHash(code: string): string {
  return "sha256:" + createHash("sha256").update(code, "utf8").digest("hex");
}

/**
 * Parse the info string after the opening fence.
 *
 * @param info - Text after the backticks, for example `javascript added_in=4.1.0 hide_code`
 * @returns `{ lang, attrs }` with flags as `true` and `key=value` pairs as strings
 */
export function parseFenceInfo(info: string): { lang: string; attrs: FenceAttrs } {
  const [lang = "", ...rest] = info.trim().split(/\s+/);
  const attrs: FenceAttrs = {};
  for (const token of rest) {
    if (!token) continue;
    const eq = token.indexOf("=");
    if (eq === -1) attrs[token] = true;
    else attrs[token.slice(0, eq)] = token.slice(eq + 1).replace(/^"|"$/g, "");
  }
  return { lang, attrs };
}

/**
 * Find every fenced code block in a markdown body.
 *
 * Each example gets a slug from the nearest preceding heading. A heading that
 * repeats on the page gets a numeric suffix so slugs stay unique. The slug is
 * the artifact file name, so renaming a heading renames its artifact.
 *
 * @param body - Markdown without front matter
 * @returns Array of `{ index, lang, attrs, code, heading, slug, line, runnable, mode }`
 */
export function extractExamples(body: string): Example[] {
  const lines = body.split(/\r?\n/);
  const examples: Example[] = [];
  const seen = new Map<string, number>();
  let heading: string | null = null;
  let open: { marker: string; lang: string; attrs: FenceAttrs; code: string[]; line: number } | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (open) {
      if (line.startsWith(open.marker) && line.trim() === open.marker) {
        const code = open.code.join("\n");
        const base = heading ? slugify(heading) : `example-${examples.length + 1}`;
        const count = (seen.get(base) ?? 0) + 1;
        seen.set(base, count);
        const slug = count === 1 ? base : `${base}-${count}`;
        const { lang, attrs } = open;
        const mode = modeFor(lang, attrs);
        examples.push({
          index: examples.length + 1,
          lang,
          attrs,
          code,
          heading,
          slug,
          line: open.line,
          mode,
          runnable: mode === "artifact",
        });
        open = null;
      } else {
        open.code.push(line);
      }
      continue;
    }
    const headingMatch = line.match(/^#{1,6}\s+(.+?)\s*#*\s*$/);
    if (headingMatch) {
      heading = headingMatch[1];
      continue;
    }
    const fenceMatch = line.match(/^(`{3,}|~{3,})(.*)$/);
    if (fenceMatch) {
      const { lang, attrs } = parseFenceInfo(fenceMatch[2]);
      open = { marker: fenceMatch[1], lang, attrs, code: [], line: i + 1 };
    }
  }
  if (open) throw new Error(`Unterminated code fence opened on line ${open.line}`);
  return examples;
}

/**
 * Decide how a fence renders.
 *
 * - `artifact`: executed, output committed as JSON, rendered from that JSON
 * - `browser`: runs in the reader's browser only (large-data demos)
 * - `text`: shown as code, never executed
 */
export function modeFor(lang: string, attrs: FenceAttrs): FenceMode {
  if (!RUNNABLE_LANGUAGES.has(lang)) return "text";
  if (attrs.norun) return "text";
  // A python fence with `setup` runs as part of the notebook, but it shows no figure, so it has no artifact
  if (attrs.setup) return "text";
  if (attrs.browser) return "browser";
  return "artifact";
}

/** Path of a page relative to the content directory, without extension */
export function pageId(mdPath: string): string {
  const rel = path.relative(CONTENT_DIR, path.resolve(mdPath));
  return rel.replace(/\\/g, "/").replace(/\.md$/, "");
}

/** Directory holding one page's artifacts */
export function artifactDirFor(mdPath: string): string {
  return path.join(ARTIFACTS_DIR, pageId(mdPath));
}

/** Full artifact path for one example on a page */
export function artifactPathFor(mdPath: string, example: Pick<Example, "slug">): string {
  return path.join(artifactDirFor(mdPath), `${example.slug}.json`);
}

/** Read and split one page */
export function readPage(mdPath: string): Page {
  const text = readFileSync(mdPath, "utf8");
  const { data, body } = parseFrontMatter(text);
  return { path: mdPath, id: pageId(mdPath), data, body, examples: extractExamples(body) };
}

/** Every markdown file under a directory, sorted */
export function listPages(dir = CONTENT_DIR, out: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) listPages(full, out);
    else if (entry.name.endsWith(".md")) out.push(full);
  }
  return out.sort();
}

/** Site-relative URL for a permalink, with leading and trailing slash */
export function permalinkUrl(permalink: string): string {
  return "/" + String(permalink).replace(/^\/+|\/+$/g, "") + "/";
}

/**
 * Redirects from `redirect_from` front matter, as `{ from: to }` with both
 * sides site-relative. Both sites pass this to Astro, which renders each as a
 * meta-refresh page in static output.
 */
export function collectRedirects(dir = CONTENT_DIR): Record<string, string> {
  const out: Record<string, string> = {};
  for (const file of listPages(dir)) {
    const { data } = parseFrontMatter(readFileSync(file, "utf8"));
    if (!data.permalink) continue;
    const froms = Array.isArray(data.redirect_from) ? data.redirect_from : data.redirect_from ? [data.redirect_from] : [];
    for (const from of froms) out[permalinkUrl(from)] = permalinkUrl(data.permalink);
  }
  return out;
}
