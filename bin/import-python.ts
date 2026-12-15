#!/usr/bin/env node
/**
 * Convert plotly.py tutorial pages into pages of this repository.
 *
 * Usage: node bin/import-python.ts <plotly.py doc/python directory> [--sections basic,statistical] [--force]
 *
 * The plotly.py repository keeps each tutorial as a Jupytext markdown file under `doc/python/`, with the page
 * fields in a `jupyter.plotly` block of the front matter. The command writes `content/plotly_py/<section>/<page>.md`
 * with the front matter of this site, one section page for each section, and the library root page. A section is the
 * page's `display_as` value. Run it once to bring pages over. It refuses to overwrite a page that exists, because pages
 * are edited here afterward, unless `--force` is given.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import YAML from "yaml";
import { CONTENT_DIR, parseFrontMatter } from "../lib/markdown.ts";

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith("--") && !a.startsWith("--sections")));
const sectionsArg = args.find((a) => a.startsWith("--sections"));
const sectionFilter = sectionsArg ? (sectionsArg.includes("=") ? sectionsArg.split("=")[1] : args[args.indexOf(sectionsArg) + 1])?.split(",") : undefined;
const source = args.find((a) => !a.startsWith("--") && a !== (sectionsArg && !sectionsArg.includes("=") ? args[args.indexOf(sectionsArg) + 1] : undefined));
if (!source) {
  console.error("usage: import-python.ts <plotly.py doc/python directory> [--sections basic,statistical] [--force]");
  process.exit(2);
}
const force = flags.has("--force");

/** Folder, landing permalink and title of each section, from the `display_as` values of the Jekyll site */
const SECTIONS: Record<string, { dir: string; permalink: string; label: string }> = {
  basic: { dir: "basic", permalink: "python/basic-charts/", label: "Basic Charts" },
  statistical: { dir: "statistical", permalink: "python/statistical-charts/", label: "Statistical Charts" },
  scientific: { dir: "scientific", permalink: "python/scientific-charts/", label: "Scientific Charts" },
  financial: { dir: "financial", permalink: "python/financial-charts/", label: "Financial Charts" },
  maps: { dir: "maps", permalink: "python/maps/", label: "Maps" },
  "3d_charts": { dir: "3d", permalink: "python/3d-charts/", label: "3D Charts" },
  ai_ml: { dir: "ai-ml", permalink: "python/ai-ml/", label: "Artificial Intelligence and Machine Learning" },
  multiple_axes: { dir: "subplots", permalink: "python/subplot-charts/", label: "Subplots" },
  file_settings: { dir: "fundamentals", permalink: "python/plotly-fundamentals/", label: "Fundamentals" },
  chart_events: { dir: "chart-events", permalink: "python/chart-events/", label: "Chart Events" },
  controls: { dir: "controls", permalink: "python/controls/", label: "Custom Controls" },
  animations: { dir: "animations", permalink: "python/animations/", label: "Animations" },
  advanced_opt: { dir: "advanced", permalink: "python/advanced-options/", label: "Advanced Options" },
  bio: { dir: "bio", permalink: "python/bio/", label: "Bioinformatics" },
};
const SECTION_KEYS = Object.keys(SECTIONS);

interface PythonPage {
  file: string;
  section: string;
  order: number;
  front: Record<string, unknown>;
  body: string;
}

const pages: PythonPage[] = [];
for (const file of readdirSync(source).filter((f) => f.endsWith(".md")).sort()) {
  const { data, body } = parseFrontMatter(readFileSync(path.join(source, file), "utf8"));
  const plotly = ((data.jupyter as Record<string, unknown> | undefined)?.plotly ?? {}) as Record<string, unknown>;
  const section = String(plotly.display_as ?? "");
  if (!plotly.permalink || !plotly.name || !(section in SECTIONS)) {
    console.log(`skipped ${file}: no permalink, name or known section (display_as: ${section || "none"})`);
    continue;
  }
  // Some Jekyll pages are menu entries that point to another site, for example Dash. They hold no content.
  if (/^https?:\/\//.test(String(plotly.permalink ?? ""))) {
    console.log(`skipped ${file}: its permalink is an external URL (${plotly.permalink})`);
    continue;
  }
  if (sectionFilter && !sectionFilter.includes(section)) continue;
  pages.push({ file, section, order: Number(plotly.order ?? 9999), front: plotly, body });
}

/**
 * Packages that the Python environment in `executors/python/` does not have. A fence that imports one is shown but not
 * run, until the package is added to the environment and the page is imported again.
 */
const UNAVAILABLE_MODULES = new Set(["dash", "dash_bio", "dash_core_components", "dash_html_components", "datashader", "umap", "ipywidgets", "jinja2", "wget", "my_themes", "cufflinks", "kaleido"]);
const skippedFor = new Map<string, number>();

/** Names of the packages that a block of Python imports */
function importedModules(code: string): string[] {
  return [...code.matchAll(/^\s*(?:import|from)\s+([A-Za-z_][A-Za-z0-9_]*)/gm)].map((m) => m[1]!);
}

/**
 * An artifact holds one figure, so a fence that shows several is split after each top-level `.show()` call. Each part
 * runs after the ones before it, because the cells of a page share one namespace.
 */
function splitOnShows(code: string): string[] {
  const lines = code.split("\n");
  const parts: string[][] = [[]];
  lines.forEach((line, i) => {
    parts[parts.length - 1]!.push(line);
    const more = lines.slice(i + 1).some((l) => l.trim() !== "");
    if (/^[A-Za-z_][\w.]*\.show\(.*\)\s*$/.test(line) && more) parts.push([]);
  });
  return parts.map((part) => part.join("\n").replace(/^\n+|\n+$/g, "")).filter((part) => part.trim() !== "");
}

/** Clean the fence info strings, which carry Jupytext flags that this site does not use, and apply the rules above */
function cleanFences(body: string): string {
  // Jupytext writes some fences with tildes, and this site reads only backtick fences
  return body.replace(/^(```|~~~)python([^\n]*)\n([\s\S]*?)\n\1$/gm, (_m, _marks: string, rest: string, code: string) => {
    const missing = importedModules(code).filter((m) => UNAVAILABLE_MODULES.has(m));
    // A shell or magic line, such as `!pip install`, is not Python
    const shell = /^\s*[!%]/m.test(code);
    const flags = [/\bhide_code=true\b/.test(rest) ? "hide_code" : "", missing.length || shell ? "norun" : ""].filter(Boolean).join(" ");
    for (const m of missing) skippedFor.set(m, (skippedFor.get(m) ?? 0) + 1);
    const info = `python${flags ? ` ${flags}` : ""}`;
    const parts = missing.length || shell ? [code] : splitOnShows(code);
    return parts.map((part) => `\`\`\`${info}\n${part}\n\`\`\``).join("\n\n");
  });
}

const written: string[] = [];
function write(file: string, text: string): void {
  if (existsSync(file) && !force) {
    console.log(`kept ${path.relative(CONTENT_DIR, file)}: it exists. Use --force to overwrite.`);
    return;
  }
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, text);
  written.push(path.relative(CONTENT_DIR, file));
}

const frontMatter = (fields: Record<string, unknown>): string => `---\n${YAML.stringify(fields, { lineWidth: 0 }).trimEnd()}\n---\n`;

const bySection = new Map<string, PythonPage[]>();
for (const page of pages) bySection.set(page.section, [...(bySection.get(page.section) ?? []), page]);

for (const [section, list] of bySection) {
  const info = SECTIONS[section]!;
  list.sort((a, b) => a.order - b.order || a.file.localeCompare(b.file));
  // A section with one page that owns the landing URL uses that page as the section page
  const landingPage = list.find((p) => p.front.permalink === info.permalink);
  for (const page of list) {
    const redirects = [page.front.redirect_from].flat().filter((r): r is string => typeof r === "string");
    const fields: Record<string, unknown> = {
      name: page.front.name,
      description: String(page.front.description ?? "").replace(/\s+/g, " ").trim(),
      permalink: page.front.permalink,
      ...(page.front.thumbnail ? { thumbnail: page.front.thumbnail } : {}),
      ...(redirects.length ? { redirect_from: redirects.length === 1 ? redirects[0] : redirects } : {}),
    };
    const isLanding = page === landingPage;
    const target = path.join(CONTENT_DIR, "plotly_py", info.dir, isLanding ? "index.md" : page.file);
    write(target, frontMatter(isLanding ? { ...fields, children: [] } : fields) + "\n" + cleanFences(page.body).replace(/^\s*\n/, ""));
  }
  if (!landingPage) {
    write(
      path.join(CONTENT_DIR, "plotly_py", info.dir, "index.md"),
      frontMatter({
        name: info.label,
        description: `Examples of ${info.label.toLowerCase()} in Python with Plotly.`,
        permalink: info.permalink,
        thumbnail: "thumbnail/mixed.jpg",
        children: list.map((p) => p.file.replace(/\.md$/, "")),
      }),
    );
  }
}

// The library root lists the sections that exist, in a fixed order
const sectionsHere = SECTION_KEYS.filter((key) => existsSync(path.join(CONTENT_DIR, "plotly_py", SECTIONS[key]!.dir, "index.md")));
write(
  path.join(CONTENT_DIR, "plotly_py", "index.md"),
  frontMatter({
    name: "Plotly Python Graphing Library",
    description: "Plotly's Python graphing library makes interactive, publication-quality graphs.",
    permalink: "python/",
    thumbnail: "thumbnail/mixed.jpg",
    children: sectionsHere.map((key) => `${SECTIONS[key]!.dir}/index`),
  }),
);

console.log(`${pages.length} pages read, ${written.length} files written.`);
if (skippedFor.size) console.log(`fences marked norun because the environment lacks the package: ${[...skippedFor].map(([m, n]) => `${m} (${n})`).join(", ")}`);
