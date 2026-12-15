#!/usr/bin/env node
/**
 * Convert the pages of a legacy library into HTML bodies under `legacy/<library>/`.
 *
 * Usage: node bin/import-legacy.ts <library> <directory of the clone> [--keep-going]
 *
 * Clone the `built` branch of the upstream repository first, for example
 * `git clone --depth 1 -b built https://github.com/plotly/plotly.r-docs`, and pass the clone. The command
 * reads each page's front matter, turns markdown into HTML, removes the Liquid tags of the Jekyll site, and writes
 * one `<slug>.html` per page plus `pages.json`. Run it once per library. The result is a snapshot that the build
 * only reads.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import GithubSlugger from "github-slugger";
import rehypeRaw from "rehype-raw";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import { visit } from "unist-util-visit";
import type { Root } from "mdast";
import { LEGACY_LIBRARIES, LEGACY_ROOT, type LegacyPage } from "../lib/legacy.ts";
import { parseFrontMatter, usesMath } from "../lib/markdown.ts";

const [key, clone] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const library = LEGACY_LIBRARIES.find((l) => l.key === key);
if (!library || !clone) {
  console.error(`usage: import-legacy.ts <${LEGACY_LIBRARIES.map((l) => l.key).join("|")}> <directory of the clone>`);
  process.exit(2);
}

const sourceDir = path.join(path.resolve(clone), library.folder);
const outDir = path.join(LEGACY_ROOT, library.key);
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

/** Make the top heading level of a page an h2, because the page title is already the h1 */
const shiftHeadings = () => (tree: Root) => {
  let shallowest = 6;
  visit(tree, "heading", (node) => void (shallowest = Math.min(shallowest, node.depth)));
  const shift = Math.max(0, 2 - shallowest);
  if (shift) visit(tree, "heading", (node) => void (node.depth = Math.min(6, node.depth + shift) as 1 | 2 | 3 | 4 | 5 | 6));
};
const markdown = unified().use(remarkParse).use(remarkGfm).use(shiftHeadings).use(remarkRehype, { allowDangerousHtml: true }).use(rehypeRaw).use(rehypeStringify);

/** The MATLAB pages embed a figure as a Liquid capture and include. Write the JSON next to an empty div instead. */
const MATLAB_FIGURE = /\{% capture (plot_\d+) %\}\{% raw %\}([\s\S]*?)\{% endraw %\}\{% endcapture %\}\{% include posts\/ssim_frame\.html [^%]*%\}/g;
const figure = (_match: string, id: string, json: string) =>
  `\n\n<div id="${id}" class="plotly-graph-div"></div>\n<script type="application/json" data-figure-for="${id}">${json.replaceAll("</", "<\\/")}</script>\n\n`;

/** Give each heading an id, and list the h2 and h3 headings for the page outline */
function addHeadingIds(html: string): { html: string; headings: LegacyPage["headings"] } {
  const slugger = new GithubSlugger();
  const headings: LegacyPage["headings"] = [];
  const out = html.replace(/<h([1-6])([^>]*)>([\s\S]*?)<\/h\1>/g, (match, level: string, attrs: string, inner: string) => {
    const text = inner.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();
    if (!text) return match;
    const existing = /\sid="([^"]+)"/.exec(attrs);
    const id = existing?.[1] ?? slugger.slug(text);
    if (Number(level) >= 2 && Number(level) <= 3) headings.push({ depth: Number(level), slug: id, text });
    return existing ? match : `<h${level}${attrs} id="${id}">${inner}</h${level}>`;
  });
  return { html: out, headings };
}

/** Plotly's styles break inside the page's prose styles, so figure containers opt out of them */
const keepStylesOut = (html: string) => html.replace(/class="([^"]*\b(?:plotly-graph-div|html-widget)\b[^"]*)"/g, (_m, cls: string) => `class="${cls} not-content"`);

/** Images that pages name in `thumnail_github`, which the site serves from `public/` */
const GITHUB_THUMBNAILS = "/all_static/images/thumbnails";
const PUBLIC_DIR = path.join(path.dirname(LEGACY_ROOT), "public");
const REMOTE_THUMBNAILS = "https://images.plot.ly/plotly-documentation/";
const remoteChecks = new Map<string, Promise<boolean>>();

/**
 * Find the card image of a page, and drop an image that does not exist.
 *
 * The Jekyll site used `thumbnail` for an image on images.plot.ly. Without it, the site used `thumnail_github`
 * (spelled that way) for an image under `all_static/images/thumbnails/<language>/` in this repository.
 * The function sends a HEAD request for each image on images.plot.ly.
 */
async function thumbnailOf(data: Record<string, unknown>): Promise<string | null> {
  if (typeof data.thumbnail === "string" && data.thumbnail) {
    const name = data.thumbnail;
    if (!remoteChecks.has(name)) remoteChecks.set(name, fetch(REMOTE_THUMBNAILS + name, { method: "HEAD" }).then((r) => r.ok, () => false));
    if (await remoteChecks.get(name)) return name;
    console.log(`note: thumbnail ${name} does not exist; left out`);
    return null;
  }
  if (typeof data.thumnail_github === "string" && data.thumnail_github) {
    const site = `${GITHUB_THUMBNAILS}/${String(data.language ?? key)}/${data.thumnail_github}`;
    if (existsSync(path.join(PUBLIC_DIR, site))) return site;
    console.log(`note: thumbnail ${site} is not in public/; left out`);
  }
  return null;
}

const pages: LegacyPage[] = [];
const names = readdirSync(sourceDir).filter((f) => /\.(md|html)$/.test(f)).sort();
for (const file of names) {
  const { data, body } = parseFrontMatter(readFileSync(path.join(sourceDir, file), "utf8"));
  const permalink = String(data.permalink ?? "").replace(/^\/+|\/+$/g, "");
  if (!permalink || !data.name) {
    console.log(`skipped ${file}: no permalink or name`);
    continue;
  }
  const cleaned = body.replace(MATLAB_FIGURE, figure).replace(/\{%\s*(?:end)?raw\s*%\}/g, "");
  if (/\{%/.test(cleaned.replace(/<script[\s\S]*?<\/script>/g, ""))) console.log(`note: ${file} still has a Liquid tag`);
  const rendered = file.endsWith(".md") ? String(await markdown.process(cleaned)) : cleaned;
  const { html, headings } = addHeadingIds(keepStylesOut(rendered));
  const slug = permalink.split("/").slice(1).join("__");
  writeFileSync(path.join(outDir, `${slug}.html`), html);
  const redirects = [data.redirect_from].flat().filter((r): r is string => typeof r === "string").map((r) => `/${r.replace(/^\/+|\/+$/g, "")}/`);
  pages.push({
    slug,
    name: String(data.name),
    description: String(data.description ?? "").replace(/<[^>]+>/g, "").replace(/&reg;/g, "®").replace(/\s+/g, " ").trim(),
    permalink: `/${permalink}/`,
    section: String(data.display_as ?? "base").replace(/"/g, "").trim(),
    order: Number(data.order ?? 9999),
    thumbnail: await thumbnailOf(data),
    math: usesMath(html),
    redirect_from: redirects,
    headings,
  });
}
pages.sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
writeFileSync(path.join(outDir, "pages.json"), JSON.stringify(pages, null, 2) + "\n");
console.log(`${library.key}: ${pages.length} pages written to ${path.relative(process.cwd(), outDir)}`);
