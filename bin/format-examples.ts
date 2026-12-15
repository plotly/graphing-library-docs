#!/usr/bin/env node
/**
 * Format the JavaScript examples in the content pages with Biome.
 *
 * Usage:
 *   node bin/format-examples.ts          rewrite the pages
 *   node bin/format-examples.ts --check  list the examples that need formatting, and exit 1 if any do
 *   node bin/format-examples.ts page.md  limit the run to some pages
 *
 * Every fence whose language is `javascript` is formatted, whatever its other
 * attributes: `browser`, `norun` and the examples that become artifacts all get
 * the same style. The style is in `format/biome.json`, the plotly.js settings.
 * A fence that Biome cannot parse is left as written and reported.
 *
 * Formatting changes an example's source, so its artifact needs `accept` again.
 */
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { CONTENT_DIR, POC_ROOT, extractExamples, listPages, parseFrontMatter } from "../lib/markdown.ts";

const args = process.argv.slice(2);
const check = args.includes("--check");
const only = args.filter((a) => !a.startsWith("--")).map((a) => path.resolve(a));
const pages = only.length ? only : listPages(CONTENT_DIR);

// Collect every javascript fence, with where it sits in its page
interface Fence {
  file: string;
  slug: string;
  code: string;
  open: number;
}
const fences: Fence[] = [];
for (const file of pages) {
  const text = readFileSync(file, "utf8");
  const { body } = parseFrontMatter(text);
  const headerLines = text.slice(0, text.length - body.length).split("\n").length - 1;
  for (const e of extractExamples(body)) {
    if (e.lang !== "javascript") continue;
    fences.push({ file, slug: e.slug, code: e.code, open: headerLines + e.line - 1 });
  }
}

// One Biome run over a directory of temporary files, rather than one process per fence
const dir = mkdtempSync(path.join(tmpdir(), "format-examples-"));
fences.forEach((f, i) => writeFileSync(path.join(dir, `${i}.js`), f.code + "\n"));
const run = spawnSync("npx", ["biome", "format", "--write", "--colors=off", "--max-diagnostics=1000", `--config-path=${path.join(POC_ROOT, "format")}`, dir], {
  cwd: POC_ROOT,
  encoding: "utf8",
});
const unparsed = new Set<number>();
for (const m of `${run.stdout}\n${run.stderr}`.matchAll(/(\d+)\.js:\d+:\d+\s+(?:parse|format)/g)) unparsed.add(Number(m[1]));

const changedByPage = new Map<string, (Fence & { formatted: string })[]>();
const skipped: string[] = [];
fences.forEach((f, i) => {
  if (unparsed.has(i)) { skipped.push(`${path.relative(POC_ROOT, f.file)} › ${f.slug}`); return; }
  const formatted = readFileSync(path.join(dir, `${i}.js`), "utf8").replace(/\n+$/, "");
  if (formatted === f.code) return;
  const list = changedByPage.get(f.file) ?? [];
  list.push(Object.assign(f, { formatted }));
  changedByPage.set(f.file, list);
});
rmSync(dir, { recursive: true, force: true });

let changed = 0;
for (const [file, list] of changedByPage) {
  changed += list.length;
  if (check) {
    for (const f of list) console.log(`needs formatting: ${path.relative(POC_ROOT, file)} › ${f.slug}`);
    continue;
  }
  const lines = readFileSync(file, "utf8").split("\n");
  // Replace from the bottom so the line numbers of earlier fences stay valid
  for (const f of list.sort((a, b) => b.open - a.open)) {
    lines.splice(f.open + 1, f.code.split("\n").length, ...f.formatted.split("\n"));
  }
  writeFileSync(file, lines.join("\n"));
}
console.log(`${fences.length} javascript fences, ${changed} ${check ? "need" : "were given"} formatting on ${changedByPage.size} pages, ${skipped.length} not parsed by Biome`);
for (const s of skipped) console.log(`  not parsed, left as written: ${s}`);
process.exit(check && changed ? 1 : 0);
