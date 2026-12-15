#!/usr/bin/env node
/**
 * Convert one Jekyll guide page into a content page.
 *
 * Usage: node bin/import-guide.ts <guide .md> <output .md>
 *
 * Guides are prose with illustrative code, not example suites, so every
 * `js` or `javascript` fence becomes `javascript norun`: shown with
 * highlighting, never executed. Remove `norun` from a fence to turn it into a
 * committed example. A leading `# Title` that repeats `name` is dropped
 * because the site renders the title itself.
 *
 * Front matter kept: name, description, permalink, thumbnail, redirect_from.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import YAML from "yaml";
import { parseFrontMatter } from "../lib/markdown.ts";

const [inPath, outPath] = process.argv.slice(2);
if (!inPath || !outPath) {
  console.error("usage: import-guide.ts <guide .md> <output .md>");
  process.exit(2);
}

const { data, body } = parseFrontMatter(readFileSync(inPath, "utf8"));
const keep = ["name", "description", "permalink", "thumbnail", "redirect_from"];
const frontMatter: Record<string, unknown> = {};
for (const key of keep) if (data[key] !== undefined) frontMatter[key] = data[key];
if (typeof frontMatter.description === "string") frontMatter.description = frontMatter.description.replace(/\s+/g, " ").trim();

let text = body.replace(/^\s*\n/, "");
const titleLine = text.match(/^#\s+(.+?)\s*\n/);
if (titleLine && titleLine[1].trim() === String(data.name).trim()) text = text.slice(titleLine[0].length).replace(/^\s*\n/, "");

let converted = 0;
text = text.replace(/^```(?:js|javascript)\s*$/gim, () => {
  converted++;
  return "```javascript norun";
});

const out = ["---", YAML.stringify(frontMatter).trimEnd(), "---", "", text.trimEnd(), ""].join("\n");
mkdirSync(path.dirname(outPath), { recursive: true });
writeFileSync(outPath, out);
console.log(`${outPath}: ${converted} code fences marked norun`);
