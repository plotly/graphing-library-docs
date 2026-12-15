#!/usr/bin/env node
/**
 * Execute plotly.js examples and manage their committed artifacts.
 *
 * Usage:
 *   node bin/examples.ts check  [--changed] [page.md ...]
 *   node bin/examples.ts accept [--changed] [--mark-unshown] [--mark-unrunnable] [page.md ...]
 *   node bin/examples.ts list   [page.md ...]
 *
 * `check` re-executes every runnable example and compares the fresh output
 * with the committed artifact. Any difference fails with a readable diff.
 * `accept` re-executes and rewrites the artifacts, including `meta.baseline`.
 * `EXAMPLES_TIMEOUT_MS` caps one example (default 30000).
 * `--changed` skips examples whose source hash matches the committed artifact.
 * Nobody edits artifacts by hand.
 *
 * Examples run in Node with `Plotly.newPlot` stubbed: the stub records the
 * data, layout and config it receives, and that record is the artifact. No
 * browser is involved, so WebGL traces cost nothing extra. `Math.random` is
 * seeded from the example's page and name, never from its code, so random
 * examples give the same output every run and keep it through edits. `d3.csv`, `d3.json` and `fetch` are provided for examples that load
 * data; downloads are cached under `.cache/` so repeat runs stay offline.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import * as plotlyJs from "../executors/plotly_js.ts";
import * as plotlyPy from "../executors/plotly_py.ts";
import { NoFigureError } from "../executors/plotly_py.ts";
import {
  CONTENT_DIR,
  POC_ROOT,
  artifactDirFor,
  artifactPathFor,
  baselineFor,
  parseFrontMatter,
  renderPin,
  readPage,
  sourceHash,
} from "../lib/markdown.ts";
import type { Artifact, Example, Executor, Page } from "../lib/types.ts";

// Fence language -> executor. Add a plotly.py executor here when it exists.
const ALL_EXECUTORS: Executor[] = [plotlyJs, plotlyPy];
const EXECUTORS: Record<string, Executor> = Object.fromEntries(ALL_EXECUTORS.flatMap((e: Executor) => e.languages.map((lang): [string, Executor] => [lang, e])));
/** Keys under `meta` that describe the run, not the output. Excluded from comparison. */
const META_IGNORED = new Set(["baseline", "executor", "render"]);

main().catch((error: unknown) => {
  console.error(error instanceof Error ? (error.stack ?? error.message) : String(error));
  process.exit(1);
});

async function main() {
  const [command, ...rest] = process.argv.slice(2);
  const flags = new Set(rest.filter((a) => a.startsWith("--")));
  const files = rest.filter((a) => !a.startsWith("--"));
  if (!command || !["check", "accept", "list"].includes(command)) {
    console.error("usage: examples.ts <check|accept|list> [--changed] [page.md ...]");
    process.exit(2);
  }
  const pages = (files.length ? files : listMarkdown(CONTENT_DIR)).map((f) => readPage(path.resolve(f)));

  let failures = 0;
  for (const page of pages) {
    const pin = renderPin(page.id);
    const runnable = page.examples.filter((e) => e.runnable);
    if (command === "list") {
      listPage(page);
      continue;
    }
    // A page with no runnable example can still hold stale artifacts from one that became a browser fence
    if (!runnable.length && !existsSync(artifactDirFor(page.path))) continue;
    console.log(`${page.id}.md`);
    const expectedFiles = new Set<string>();
    for (const example of runnable) {
      const file = artifactPathFor(page.path, example);
      expectedFiles.add(path.basename(file));
      const label = `  ${example.slug}`;
      const committed: Artifact | null = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
      const hash = hashOf(page, example);
      if (flags.has("--changed") && committed?.meta?.source_hash === hash) {
        console.log(`${label}: unchanged, skipped`);
        continue;
      }
      let fresh: Artifact;
      try {
        fresh = await buildArtifact(page, example, pin);
      } catch (error) {
        // An example that only displays data cannot be an artifact. With --mark-unshown its fence gets `setup`: it still runs for later examples, but has no artifact.
        if (error instanceof NoFigureError && flags.has("--mark-unshown") && command === "accept") {
          markFence(page, example, "setup");
          console.log(`${label}: shows no figure, marked setup`);
          continue;
        }
        // With --mark-unrunnable a Python fence that fails, for example because it needs a browser, a widget or a file, gets `norun`
        if (flags.has("--mark-unrunnable") && command === "accept" && example.lang === "python") {
          markFence(page, example, "norun");
          console.log(`${label}: cannot run, marked norun (${(error instanceof Error ? error.message : String(error)).trim().split("\n").find((l) => l.trim()) ?? ""})`);
          continue;
        }
        failures++;
        console.log(`${label}: FAILED to execute\n    ${indent(error instanceof Error ? error.message : String(error))}`);
        continue;
      }
      if (command === "accept") {
        mkdirSync(path.dirname(file), { recursive: true });
        writeFileSync(file, serialize(fresh) + "\n");
        console.log(`${label}: ${committed ? (same(committed, fresh) ? "unchanged" : "rewritten") : "created"}`);
        continue;
      }
      if (!committed) {
        failures++;
        console.log(`${label}: MISSING artifact ${rel(file)}\n    Run: npm run examples:accept -- ${rel(page.path)}`);
        continue;
      }
      const diffs = diffPaths(stripRunMeta(committed), stripRunMeta(fresh));
      if (diffs.length) {
        failures++;
        console.log(`${label}: CHANGED (${rel(file)})`);
        for (const d of diffs.slice(0, 10)) console.log(`    ${d}`);
        if (diffs.length > 10) console.log(`    ... ${diffs.length - 10} more`);
        console.log(`    If the change is intended, run: npm run examples:accept -- ${rel(page.path)}`);
        continue;
      }
      const notes: string[] = [];
      if (committed.meta?.render?.["plotly.js"] !== pin) notes.push(`render pin is ${committed.meta?.render?.["plotly.js"]}, registry says ${pin}; re-accept after a version bump`);
      console.log(`${label}: ok${notes.length ? " (" + notes.join("; ") + ")" : ""}`);
    }
    // Artifacts with no matching example are stale and must not linger
    const dir = artifactDirFor(page.path);
    if (existsSync(dir)) {
      for (const name of readdirSync(dir).filter((n) => n.endsWith(".json"))) {
        if (expectedFiles.has(name)) continue;
        if (command === "accept") {
          rmSync(path.join(dir, name));
          console.log(`  ${name}: removed, no example has this slug any more`);
        } else {
          failures++;
          console.log(`  ${name}: ORPHAN artifact, no example has this slug\n    Run: npm run examples:accept -- ${rel(page.path)}`);
        }
      }
    }
  }
  await Promise.all(ALL_EXECUTORS.map((executor) => executor.close?.()));
  if (failures) {
    console.log(`\n${failures} problem${failures === 1 ? "" : "s"}`);
    process.exit(1);
  }
}

function listPage(page: Page) {
  console.log(`${page.id}.md  (${page.data.permalink ?? "no permalink"})`);
  for (const e of page.examples) {
    let state = "";
    if (e.runnable) {
      const file = artifactPathFor(page.path, e);
      if (!existsSync(file)) state = "missing artifact";
      else {
        const committed = JSON.parse(readFileSync(file, "utf8"));
        state = committed.meta?.source_hash === hashOf(page, e) ? "artifact up to date" : "source changed since accept";
      }
    }
    console.log(`  ${String(e.index).padStart(2)}. ${e.slug.padEnd(40)} ${e.lang.padEnd(11)} ${e.mode.padEnd(9)} ${state}`);
  }
}

/** Add an attribute, `setup` or `norun`, to the fence of an example, in the page file */
function markFence(page: Page, example: Example, attribute: "setup" | "norun"): void {
  // Read the file again for each edit, because an earlier edit on the page moved things
  const text = readFileSync(page.path, "utf8");
  const headerLines = text.slice(0, text.length - parseFrontMatter(text).body.length).split("\n").length - 1;
  const lines = text.split("\n");
  const open = headerLines + example.line - 1;
  if (!/^`{3,}/.test(lines[open] ?? "") || new RegExp(`\\b${attribute}\\b`).test(lines[open]!)) throw new Error(`cannot find the fence of ${example.slug} on line ${open + 1} of ${rel(page.path)}`);
  lines[open] = `${lines[open]!.trimEnd()} ${attribute}`;
  writeFileSync(page.path, lines.join("\n"));
}

/**
 * Code that runs before an example. A Python page is a notebook, so the earlier fences on the page run first and
 * the example can use what they defined. A JavaScript example runs alone.
 */
function setupFor(page: Page, example: Example): string[] {
  if (example.lang !== "python") return [];
  return page.examples.filter((e) => e.lang === "python" && e.index < example.index && (e.mode !== "text" || e.attrs.setup)).map((e) => e.code);
}

/** Hash of everything that decides an example's output: its code and the setup that runs before it */
function hashOf(page: Page, example: Example): string {
  const setup = setupFor(page, example);
  return sourceHash(setup.length ? `${setup.join("\n\u0000\n")}\n\u0000\n${example.code}` : example.code);
}

/** Run one example and shape the artifact */
async function buildArtifact(page: Page, example: Example, pin: string): Promise<Artifact> {
  const executor = EXECUTORS[example.lang];
  if (!executor) throw new Error(`no executor for \`${example.lang}\` fences yet`);
  const result = await executor.run(example.code, { seed: `${page.id}#${example.slug}`, setup: setupFor(page, example) });
  const fnPath = findFunction({ data: result.data ?? [], layout: result.layout ?? {}, config: result.config, frames: result.frames });
  if (fnPath) throw new Error(`${fnPath} is a function, which an artifact cannot hold; mark the fence \`browser\` so it runs in the page`);
  const figure = normalize({ data: result.data ?? [], layout: result.layout ?? {}, config: result.config, frames: result.frames }) as Omit<Artifact, "meta">;
  if (figure.config === undefined) delete figure.config;
  if (figure.frames === undefined) delete figure.frames;
  return {
    meta: {
      artifact_type: "figure",
      source_hash: hashOf(page, example),
      render: { "plotly.js": pin },
      baseline: baselineFor(page.id),
      // Which executor produced the artifact. The executors live in this repository, so git records their exact source
      executor: { name: executor.name, ...executor.runtime() },
      page: { id: page.id, permalink: page.data.permalink ?? null, name: page.data.name ?? null },
      example: {
        slug: example.slug,
        index: example.index,
        name: example.heading,
        added_in: typeof example.attrs.added_in === "string" ? example.attrs.added_in : (page.data.added_in ?? null),
        status: page.data.status ?? "current",
      },
    },
    ...figure,
  };
}

/** Path of the first function inside a captured value, or null */
function findFunction(value: unknown, path = ""): string | null {
  if (typeof value === "function") return path || "$";
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) { const p = findFunction(value[i], `${path}[${i}]`); if (p) return p; }
  } else if (value && typeof value === "object" && !(value instanceof Date) && !ArrayBuffer.isView(value)) {
    for (const [k, v] of Object.entries(value)) { const p = findFunction(v, path ? `${path}.${k}` : k); if (p) return p; }
  }
  return null;
}

/** Convert captured values to plain JSON: typed arrays become arrays, functions are dropped */
function normalize(value: unknown): unknown {
  if (value === null || value === undefined) return value;
  if (typeof value === "function") return undefined;
  if (value instanceof Date) return value.toISOString();
  // Typed arrays are array-like; the type guard only knows ArrayBufferView
  if (ArrayBuffer.isView(value)) return Array.from(value as unknown as ArrayLike<number>);
  if (Array.isArray(value)) return value.map((v) => (v === undefined ? null : normalize(v)));
  if (typeof value === "object") {
    const withToJSON = value as { toJSON?: () => unknown };
    if (typeof withToJSON.toJSON === "function") return normalize(withToJSON.toJSON());
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      const n = normalize(v);
      if (n !== undefined) out[k] = n;
    }
    return out;
  }
  if (typeof value === "number" && !Number.isFinite(value)) return null;
  return value;
}

function stripRunMeta(artifact: Artifact): Artifact {
  const meta = Object.fromEntries(Object.entries(artifact.meta ?? {}).filter(([k]) => !META_IGNORED.has(k))) as Artifact["meta"];
  return { ...artifact, meta };
}

function same(a: Artifact, b: Artifact): boolean {
  return diffPaths(stripRunMeta(a), stripRunMeta(b)).length === 0;
}

/** List JSON paths where two values differ, with a short description of each */
function diffPaths(a: unknown, b: unknown, prefix = "", out: string[] = []): string[] {
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) out.push(`${prefix || "$"}: length ${a.length} → ${b.length}`);
    const n = Math.min(a.length, b.length);
    for (let i = 0; i < n && out.length < 50; i++) diffPaths(a[i], b[i], `${prefix}[${i}]`, out);
    return out;
  }
  if (isObject(a) && isObject(b)) {
    for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
      if (out.length >= 50) break;
      const p = prefix ? `${prefix}.${key}` : key;
      if (!(key in a)) out.push(`${p}: added ${short(b[key])}`);
      else if (!(key in b)) out.push(`${p}: removed ${short(a[key])}`);
      else diffPaths(a[key], b[key], p, out);
    }
    return out;
  }
  if (!Object.is(a, b) && JSON.stringify(a) !== JSON.stringify(b)) out.push(`${prefix || "$"}: ${short(a)} → ${short(b)}`);
  return out;
}

const isObject = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === "object" && !Array.isArray(v);
const short = (v: unknown): string => {
  const s = JSON.stringify(v);
  return s === undefined ? "undefined" : s.length > 60 ? s.slice(0, 57) + "..." : s;
};

/**
 * Pretty-print an artifact with arrays of primitives kept on one line, so
 * diffs stay readable without a thousand one-number lines.
 */
function serialize(value: unknown, indentLevel = 0): string {
  const pad = "  ".repeat(indentLevel);
  const padIn = "  ".repeat(indentLevel + 1);
  if (Array.isArray(value)) {
    if (!value.length) return "[]";
    if (value.every((v) => v === null || typeof v !== "object")) {
      const line = "[" + value.map((v) => JSON.stringify(v)).join(", ") + "]";
      if (line.length <= 100) return line;
      // Wrap long primitive arrays at ~100 columns
      const chunks: string[] = [];
      let current = "";
      for (const v of value) {
        const token = JSON.stringify(v);
        if (current && current.length + token.length + 2 > 100) {
          chunks.push(current);
          current = "";
        }
        current += (current ? ", " : "") + token;
      }
      chunks.push(current);
      return "[\n" + chunks.map((c) => padIn + c).join(",\n") + "\n" + pad + "]";
    }
    return "[\n" + value.map((v) => padIn + serialize(v, indentLevel + 1)).join(",\n") + "\n" + pad + "]";
  }
  if (isObject(value)) {
    const keys = Object.keys(value);
    if (!keys.length) return "{}";
    return "{\n" + keys.map((k) => `${padIn}${JSON.stringify(k)}: ${serialize(value[k], indentLevel + 1)}`).join(",\n") + "\n" + pad + "}";
  }
  return JSON.stringify(value);
}

function listMarkdown(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listMarkdown(full));
    else if (entry.name.endsWith(".md")) out.push(full);
  }
  return out.sort();
}

// Function declarations, so main() can use them before the module finishes loading
function rel(p: string): string {
  return path.relative(POC_ROOT, p);
}
function indent(s: unknown): string {
  return String(s).split("\n").join("\n    ");
}
