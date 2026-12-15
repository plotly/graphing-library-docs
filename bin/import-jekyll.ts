#!/usr/bin/env node
/**
 * Convert one Jekyll example suite into a markdown page.
 *
 * Usage: node bin/import-jekyll.ts <suite index .html> <output .md>
 *
 * The index file names the suite in its Liquid `where:"suite","<name>"`
 * filter. Every sibling file with that `suite:` in its front matter becomes one
 * section: a heading from `name`, the `markdown_content`, a fenced
 * `javascript` block with the body, and `description` as a note.
 *
 * Front matter kept: name, description, permalink, thumbnail, redirect_from.
 * Dropped: language, layout, display_as, order, page_type. Section pages list
 * their children instead.
 *
 * Each example's code is rewritten from ES5 to modern JavaScript by
 * `lib/modernize.ts`: const and let, arrow functions, template literals.
 *
 * An example the Jekyll site showed through a CodePen iframe (`plot_url`)
 * keeps its code and becomes a `browser` fence, which runs it in the reader's
 * page the way the iframe did. One without code is noted for a rewrite. An example with neither code nor an
 * iframe keeps only its text, because an empty code block would show as an empty box.
 */
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import YAML from "yaml";
import { parseFrontMatter } from "../lib/markdown.ts";
import { modernize } from "../lib/modernize.ts";

const [indexPath, outPath] = process.argv.slice(2);
if (!indexPath || !outPath) {
  console.error("usage: import-jekyll.ts <suite index .html> <output .md>");
  process.exit(2);
}

const index = parseFrontMatter(readFileSync(indexPath, "utf8"));
const suiteMatch = index.body.match(/where:\s*["']suite["']\s*,\s*["']([^"']+)["']/);
if (!suiteMatch) {
  console.error(`${indexPath}: no suite filter found in the Liquid body`);
  process.exit(1);
}
const suite = suiteMatch[1];
const dir = path.dirname(indexPath);

// Jekyll joins an index to its examples by the `suite` name, wherever the files are. An index can sit in one topic folder
// and its examples in another, as with the animation pages. So search the whole language folder under `_posts/`, and
// fall back to the folder of the index file when the path has no `_posts` part.
const segments = path.resolve(indexPath).split(path.sep);
const postsAt = segments.lastIndexOf("_posts");
const searchRoot = postsAt >= 0 && segments.length > postsAt + 1 ? segments.slice(0, postsAt + 2).join(path.sep) : dir;
const htmlBelow = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? htmlBelow(path.join(d, e.name)) : e.name.endsWith(".html") ? [path.join(d, e.name)] : []));
const members = htmlBelow(searchRoot)
  .filter((f) => path.resolve(f) !== path.resolve(indexPath))
  .map((f) => ({ file: f, ...parseFrontMatter(readFileSync(f, "utf8")) }))
  .filter((m) => m.data.suite === suite)
  .sort((a, b) => Number(a.data.order ?? 0) - Number(b.data.order ?? 0) || a.file.localeCompare(b.file));

// A page with no examples is a broken join, not an empty page
if (!members.length) {
  console.error(`error: no example has \`suite: ${suite}\` under ${searchRoot}`);
  process.exit(1);
}

const keep = ["name", "description", "permalink", "thumbnail", "redirect_from"];
const frontMatter: Record<string, unknown> = {};
for (const key of keep) {
  if (index.data[key] !== undefined) frontMatter[key] = index.data[key];
}
if (typeof frontMatter.description === "string") {
  frontMatter.description = frontMatter.description.replace(/\s+/g, " ").trim();
}

const sections: string[] = [];
const skipped: { name: string; plot_url: unknown; file: string }[] = [];
for (const m of members) {
  const name = String(m.data.name ?? "").trim();
  const parts: string[] = [];
  parts.push(`## ${name || "Example"}`);
  if (m.data.markdown_content) parts.push(String(m.data.markdown_content).trim());
  // Jekyll examples are ES5; the pages use modern JavaScript
  const code = modernize(m.body.replace(/^\s*\n/, "").replace(/\s+$/, ""));
  if (m.data.plot_url && !code) {
    skipped.push({ name, plot_url: m.data.plot_url, file: m.file });
    parts.push(`<!-- TODO: this example was an embedded iframe (${m.data.plot_url}) with no code. Rewrite it as a runnable example. -->`);
  } else if (!code) {
    // The Jekyll page had only text for this example, so there is no code block to write
  } else if (m.data.plot_url) {
    parts.push("```javascript browser\n" + code + "\n```");
  } else {
    parts.push("```javascript\n" + code + "\n```");
  }
  if (m.data.description) parts.push(String(m.data.description).trim());
  sections.push(parts.join("\n\n"));
}

const out = ["---", YAML.stringify(frontMatter).trimEnd(), "---", "", ...sections.map((s) => s + "\n")].join("\n");
mkdirSync(path.dirname(outPath), { recursive: true });
writeFileSync(outPath, out);
console.log(`${outPath}: ${members.length} examples from suite "${suite}"`);
for (const s of skipped) console.log(`  skipped iframe example "${s.name}" (${s.plot_url})`);
