/**
 * Content loader for Starlight that reads the pages under content/.
 *
 * Starlight routes a page by its collection id and needs `title` in front
 * matter. Our pages carry `permalink` and `name` instead, so this loader
 * sets the id from the permalink and copies `name` to `title`. It also
 * resolves `children` to page links and adds the plotly.js and d3 script tags
 * to pages that contain runnable examples. Markdown is rendered with the
 * site's configured processor, so the figure plugin runs here too.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { Loader, LoaderContext } from "astro/loaders";
import { LEGACY_LIBRARIES, LEGACY_OVERVIEW_PATH, legacyBanner, legacyBodyPath, legacyHead, legacyLandingPath, legacySections, readLegacyPages } from "../../lib/legacy.ts";
import { CONTENT_DIR, listPages, mathJaxScript, parseFrontMatter, permalinkUrl, plotlyJsVersion, readRegistry, renderPin, requiredField, usesMath } from "../../lib/markdown.ts";
import type { PageData } from "../../lib/types.ts";

interface PageFile {
  file: string;
  data: PageData;
  body: string;
}

interface TrailItem {
  label: string;
  link: string | null;
}

const registry = readRegistry();
const JS_VERSION = plotlyJsVersion();
/** Pages write this token where they show the pinned plotly.js release, so a version bump needs no page edit */
const VERSION_TOKEN = "{{plotlyjs_version}}";
/** Number of pages that the overview of a library shows for each section */
const OVERVIEW_PAGES_PER_SECTION = 5;

/**
 * Choose the pages that the overview of a library shows for one section.
 *
 * @param pages - Pages of the section, in sidebar order
 * @returns Up to `OVERVIEW_PAGES_PER_SECTION` pages in sidebar order, with pages that have a thumbnail first in line
 */
function featuredPages(pages: PageFile[]): PageFile[] {
  const chosen = new Set([...pages].sort((a, b) => Number(!a.data.thumbnail) - Number(!b.data.thumbnail)).slice(0, OVERVIEW_PAGES_PER_SECTION));
  return pages.filter((page) => chosen.has(page));
}

/** Collection id for a permalink: `javascript/bar-charts/` becomes `javascript/bar-charts` */
export const idFor = (permalink: string): string => String(permalink).replace(/^\/+|\/+$/g, "");

export function plotlyDocsLoader(): Loader {
  let watching = false;
  return {
    name: "plotly-docs-loader",
    async load(context: LoaderContext) {
      // In dev, reload every page when a content file is added, changed or removed
      if (context.watcher && !watching) {
        watching = true;
        context.watcher.add(CONTENT_DIR);
        context.watcher.on("all", (event: string, file: string) => {
          if (file.startsWith(CONTENT_DIR) && file.endsWith(".md") && ["add", "change", "unlink"].includes(event)) {
            context.logger.info(`${event}: ${path.relative(CONTENT_DIR, file)}, reloading pages`);
            this.load(context).catch((error) => context.logger.error(String(error)));
          }
        });
      }
      const files: PageFile[] = listPages(CONTENT_DIR).map((file) => {
        const { data, body } = parseFrontMatter(readFileSync(file, "utf8"));
        return { file, data, body };
      });
      const byFile = new Map(files.map((f) => [f.file, f]));
      // Parent of each page, from the children lists, for the breadcrumb trail
      const parentOf = new Map<string, PageFile>();
      for (const page of files) {
        for (const child of page.data.children ?? []) {
          parentOf.set(path.join(path.dirname(page.file), `${child}.md`), page);
        }
      }
      const libraryName = (file: string): string => {
        const key = path.relative(CONTENT_DIR, file).split(path.sep)[0];
        return registry.libraries[key]?.name ?? key;
      };

      // The store keys pages by permalink, so a second page with the same permalink would replace the first without a warning
      const fileOfId = new Map<string, string>();
      for (const { file, data } of files) {
        if (!data.permalink) continue;
        const id = idFor(data.permalink);
        const other = fileOfId.get(id);
        if (other) throw new Error(`${path.relative(CONTENT_DIR, file)} and ${path.relative(CONTENT_DIR, other)} have the same permalink, ${data.permalink}`);
        fileOfId.set(id, file);
      }

      context.store.clear();
      for (const { file, data, body: source } of files) {
        const body = source.replaceAll(VERSION_TOKEN, JS_VERSION);
        if (!data.permalink || !data.name) {
          context.logger.warn(`${path.relative(CONTENT_DIR, file)} has no permalink or name; skipped`);
          continue;
        }
        const id = idFor(data.permalink);
        const nameOfPage = (page: PageFile) => requiredField(page.data, "name", page.file);
        const urlOfPage = (page: PageFile) => permalinkUrl(requiredField(page.data, "permalink", page.file));
        const childrenOfPage = (page: PageFile) =>
          (page.data.children ?? []).map((child) => byFile.get(path.join(path.dirname(page.file), `${child}.md`))).filter((c): c is PageFile => c !== undefined);
        // The root page of a library shows each section with its first pages that have a thumbnail
        const isRoot = !parentOf.has(file);
        const childPages = childrenOfPage({ file, data, body: source }).map((c) => {
          const pages = childrenOfPage(c);
          return {
            title: nameOfPage(c),
            description: c.data.description ?? "",
            summary: c.data.summary,
            thumbnail: c.data.thumbnail ?? null,
            link: urlOfPage(c),
            ...(isRoot && {
              pageCount: pages.length,
              pages: featuredPages(pages).map((g) => ({ title: nameOfPage(g), thumbnail: g.data.thumbnail ?? null, link: urlOfPage(g) })),
            }),
          };
        });
        // Trail: library root, then each ancestor section, then this page
        const trail: TrailItem[] = [];
        for (let p = parentOf.get(file); p; p = parentOf.get(p.file)) {
          trail.unshift({ label: parentOf.has(p.file) ? nameOfPage(p) : libraryName(p.file), link: urlOfPage(p) });
        }
        trail.push({ label: parentOf.has(file) ? data.name : libraryName(file), link: null });
        // A page is runnable when a fence in a language that an executor runs is not marked norun
        const runnable = /```(?:javascript|python)(?!\S)(?![^\n]*\bnorun\b)/.test(body);
        const library = path.relative(CONTENT_DIR, file).split(path.sep)[0] ?? "";
        const head: { tag: "script"; attrs: { src: string } }[] = [];
        // Each library pins the plotly.js release that its figures draw with
        const plotlyJs = renderPin(`${library}/page`);
        // MathJax must load before plotly.js draws a figure with a math label
        if (runnable && usesMath(body)) head.push({ tag: "script", attrs: { src: mathJaxScript(plotlyJs) } });
        if (runnable) head.push({ tag: "script", attrs: { src: `https://cdn.plot.ly/plotly-${plotlyJs}.min.js` } });
        if (library === "plotly_js" && /\bd3\./.test(body)) head.push({ tag: "script", attrs: { src: "https://cdnjs.cloudflare.com/ajax/libs/d3/3.5.17/d3.min.js" } });

        const parsed = await context.parseData({
          id,
          filePath: file,
          data: {
            title: data.name,
            description: data.description,
            head,
            editUrl: false,
            sourceUrl: `https://github.com/plotly/graphing-library-docs/edit/master/content/${path.relative(CONTENT_DIR, file)}`,
            pagefind: true,
            permalink: data.permalink,
            thumbnail: data.thumbnail,
            redirect_from: data.redirect_from,
            added_in: data.added_in,
            status: data.status,
            superseded_by: data.superseded_by,
            children: data.children,
            childPages,
            trail,
            hasFigures: runnable,
          },
        });
        const rendered = await context.renderMarkdown(body, { fileURL: pathToFileURL(file) });
        context.store.set({
          id,
          data: parsed,
          body,
          filePath: path.relative(context.config.root.pathname, file),
          digest: context.generateDigest(body + JSON.stringify(parsed)),
          rendered,
        });
      }
      await loadLegacyPages(context);
    },
  };
}

/**
 * Add the legacy tutorials. An entry holds only the metadata and the path of its body file, so the store stays small
 * while the bodies add up to hundreds of megabytes. The page component reads the file when it renders the page.
 */
async function loadLegacyPages(context: LoaderContext): Promise<void> {
  const base = (process.env.DOCS_BASE ?? "/").replace(/\/+$/, "");
  for (const library of LEGACY_LIBRARIES) {
    const pages = readLegacyPages(library.key);
    if (!pages.length) continue;
    const head = legacyHead(library.runtime, base);
    const landing = legacyLandingPath(library.key);
    const banner = legacyBanner(library.name, registry.libraries[library.key]?.community, base);
    const common = { head, editUrl: false, pagefind: false, banner };
    for (const page of pages) {
      const id = idFor(page.permalink);
      const data = {
        ...common,
        head: page.math ? legacyHead(library.runtime, base, true) : head,
        title: page.name,
        description: page.description || undefined,
        trail: [
          { label: "Legacy libraries", link: LEGACY_OVERVIEW_PATH },
          { label: library.name, link: landing },
          { label: page.name, link: null },
        ],
        legacyFile: legacyBodyPath(library.key, page.slug),
      };
      // The schema supplies defaults that Starlight needs, such as `draft: false`
      context.store.set({
        id,
        data: await context.parseData({ id, data }),
        body: "",
        digest: context.generateDigest(`${id}${page.slug}${JSON.stringify(page.headings)}`),
        rendered: { html: "", metadata: { headings: page.headings, frontmatter: {} } },
      });
    }
    // The landing page shows every tutorial as a card, grouped by section
    const html = `<p>The ${library.name} library is no longer under development. These tutorials are a snapshot, and nothing here will change.</p>`;
    const childPages = legacySections(pages).map(({ label, anchor, pages: items }) => ({
      title: label,
      description: "",
      thumbnail: null,
      link: `#${anchor}`,
      anchor,
      pageCount: items.length,
      pages: items.map((p) => ({ title: p.name, thumbnail: p.thumbnail, link: p.permalink })),
    }));
    const headings = childPages.map((c) => ({ depth: 2, slug: c.anchor, text: c.title }));
    const landingData = {
      ...common,
      title: `${library.name} tutorials`,
      description: `Legacy tutorials for Plotly's ${library.name} library.`,
      trail: [
        { label: "Legacy libraries", link: LEGACY_OVERVIEW_PATH },
        { label: library.name, link: null },
      ],
      childPages,
    };
    context.store.set({
      id: library.key,
      data: await context.parseData({ id: library.key, data: landingData }),
      body: "",
      digest: context.generateDigest(html + JSON.stringify(childPages)),
      rendered: { html, metadata: { headings, frontmatter: {} } },
    });
  }
}
