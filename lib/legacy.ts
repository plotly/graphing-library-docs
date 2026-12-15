/**
 * Legacy documentation: the tutorials of R, ggplot2, Julia, MATLAB, F# and C#.
 *
 * These libraries no longer change, so their pages are snapshots. `bin/import-legacy.ts` converts the
 * `built` branch of each upstream repository once into HTML bodies under `legacy/<library>/`, with a
 * `pages.json` that lists the pages. The site serves those bodies inside the normal page layout.
 * Nothing in this build executes or edits them.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { mathJaxScript } from "./markdown.ts";

export const LEGACY_ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "legacy");

/** One page in a legacy library, as `pages.json` lists it */
export interface LegacyPage {
  /** File name of the body, without `.html` */
  slug: string;
  name: string;
  description: string;
  /** Site path with a leading and a trailing slash, for example `/r/bar-charts/` */
  permalink: string;
  /** The `display_as` value of the Jekyll page, which groups pages into sections */
  section: string;
  order: number;
  /**
   * Card image: a path under https://images.plot.ly/plotly-documentation/, or a site path that starts with `/`.
   * Null when the page has none.
   */
  thumbnail: string | null;
  /** True when the page has a math label, so the page needs MathJax */
  math: boolean;
  redirect_from: string[];
  headings: { depth: number; slug: string; text: string }[];
}

export interface LegacyLibrary {
  /** Registry key and first path segment */
  key: string;
  name: string;
  /** Upstream folder to import, relative to the clone of the repository */
  folder: string;
  /** How the pages draw their figures: see `legacyHead` */
  runtime: "htmlwidgets" | "amd-shim" | "self-contained";
}

export const LEGACY_LIBRARIES: LegacyLibrary[] = [
  { key: "r", name: "R", folder: "r", runtime: "htmlwidgets" },
  { key: "ggplot2", name: "ggplot2", folder: "ggplot2", runtime: "htmlwidgets" },
  { key: "julia", name: "Julia", folder: ".", runtime: "amd-shim" },
  { key: "matlab", name: "MATLAB", folder: ".", runtime: "amd-shim" },
  { key: "fsharp", name: "F#", folder: "fsharp", runtime: "self-contained" },
  { key: "csharp", name: "C#", folder: "csharp", runtime: "self-contained" },
];

/** Section titles, from the `display_as` values of the Jekyll pages */
export const SECTION_LABELS: Record<string, string> = {
  file_settings: "Fundamentals",
  basic: "Basic Charts",
  statistical: "Statistical Charts",
  scientific: "Scientific Charts",
  financial: "Financial Charts",
  maps: "Maps",
  "3d_charts": "3D Charts",
  ai_ml: "Artificial Intelligence and Machine Learning",
  multiple_axes: "Subplots",
  animations: "Animations",
  controls: "Custom Controls",
  transforms: "Transforms",
  chart_events: "Chart Events",
  chart_studio: "Chart Studio",
  legacy_charts: "Legacy Charts",
  advanced_opt: "Advanced Options",
  advanced: "Advanced Options",
  base: "Other",
};

/** Display order of the sections */
export const SECTION_ORDER = Object.keys(SECTION_LABELS);

/**
 * Group the pages of a legacy library into sections, in display order.
 *
 * Two `display_as` values can share a label, such as `advanced` and `advanced_opt`. Their pages form one section.
 *
 * @param pages - Pages from `readLegacyPages`, in their order inside each section
 * @returns One entry per label, with the anchor of its heading on the landing page
 */
export function legacySections(pages: LegacyPage[]): { label: string; anchor: string; pages: LegacyPage[] }[] {
  const labelOf = (section: string) => SECTION_LABELS[section] ?? section;
  const rank = (section: string) => SECTION_ORDER.indexOf(section) + 1 || 99;
  const sections = [...new Set(pages.map((p) => p.section))].sort((a, b) => rank(a) - rank(b));
  return [...new Set(sections.map(labelOf))].map((label) => ({
    label,
    anchor: label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    pages: pages.filter((p) => labelOf(p.section) === label),
  }));
}

/** The pages of one legacy library, or an empty list before the first import */
export function readLegacyPages(key: string): LegacyPage[] {
  const file = path.join(LEGACY_ROOT, key, "pages.json");
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : [];
}

/** Landing path of a legacy library, for example `/r/` */
export const legacyLandingPath = (key: string): string => `/${key}/`;

/** Site path of the page that lists every legacy library */
export const LEGACY_OVERVIEW_PATH = "/legacy/";

/**
 * Banner for every page of a legacy library, which states that the documentation is legacy and deprecated.
 *
 * @param name - Display name of the library, such as `R`
 * @param community - URL of the library's community home, if the registry has one
 * @param base - Site base path without a trailing slash, or an empty string
 * @returns The `banner` field of a Starlight page
 */
export function legacyBanner(name: string, community: string | undefined, base: string): { content: string } {
  const home = community ? ` For the current library, see <a href="${community}">${community.replace("https://github.com/", "")}</a>.` : "";
  return {
    content: `<strong>Deprecated:</strong> this is legacy documentation for ${name}. Plotly no longer updates it.${home} <a href="${base}${LEGACY_OVERVIEW_PATH}">All legacy libraries</a>`,
  };
}

/**
 * Old URLs of legacy pages and where they go now.
 *
 * @returns A map from the old path to the new path, both with leading and trailing slashes
 */
export function legacyRedirects(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const library of LEGACY_LIBRARIES) {
    for (const page of readLegacyPages(library.key)) for (const from of page.redirect_from) if (from !== page.permalink) out[from] = page.permalink;
  }
  return out;
}

/** Path of one page body */
export const legacyBodyPath = (key: string, slug: string): string => path.join(LEGACY_ROOT, key, `${slug}.html`);

/**
 * Script tags that a legacy page needs in its head to draw figures.
 *
 * R and ggplot2 pages hold htmlwidgets that need plotly.js 1.x, jQuery and the htmlwidgets runtime from the old site.
 * Julia and MATLAB pages call `require(["plotly"], ...)`, so they get plotly.js 2.35.3 and a shim that answers that call.
 * F# and C# pages are Jupyter exports that load their own scripts.
 *
 * @param runtime - The library's runtime
 * @param base - Site base path without a trailing slash
 * @param math - True when the page has a math label, which adds MathJax before plotly.js
 */
export function legacyHead(runtime: LegacyLibrary["runtime"], base: string, math = false): { tag: "script"; attrs: { src: string } }[] {
  const script = (src: string) => ({ tag: "script" as const, attrs: { src } });
  // MathJax must load before plotly.js draws a figure with a math label
  const mathJax = (plotlyJs: string) => (math ? [script(mathJaxScript(plotlyJs))] : []);
  // The htmlwidgets runtime needs jQuery, which the old site loaded for every page
  if (runtime === "htmlwidgets") return [...mathJax("1.58.4"), script("https://cdn.plot.ly/plotly-1.58.4.min.js"), script("https://ajax.googleapis.com/ajax/libs/jquery/2.2.0/jquery.min.js"), script(`${base}/legacy/r_dependencies.js`)];
  if (runtime === "amd-shim") return [...mathJax("2.35.3"), script("https://cdn.plot.ly/plotly-2.35.3.min.js"), script(`${base}/legacy/legacy-runtime.js`)];
  // A self-contained page loads its own plotly.js, which is 2.x or later
  return mathJax("2.0.0");
}
