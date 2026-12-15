/**
 * The list of reference pages for each language, their navigation, and their redirects.
 *
 * One Astro route (`src/pages/[language]/reference/[...slug].astro`) renders every page in this list.
 * Only languages that follow the current plotly.js schema have reference pages here. The legacy
 * languages keep the pages they were last built with.
 */
import { LAYOUT_PAGES } from "./render.ts";
import type { ReferenceLanguage, Schema } from "./types.ts";

/**
 * `topic` is true for a library that gets its own tab in the sidebar. A legacy library has no
 * tutorials in this build, so its reference pages have no sidebar and the reference index links them.
 */
export const REFERENCE_LANGUAGES: Record<ReferenceLanguage, { label: string; library: string; name: string; topic: boolean }> = {
  javascript: { label: "JavaScript", library: "plotly_js", name: "plotly.js", topic: true },
  python: { label: "Python", library: "plotly_py", name: "plotly.py", topic: true },
  r: { label: "R", library: "r", name: "R", topic: false },
  julia: { label: "Julia", library: "julia", name: "Julia", topic: false },
  matlab: { label: "MATLAB", library: "matlab", name: "MATLAB", topic: false },
  fsharp: { label: "F#", library: "fsharp", name: "F#", topic: false },
};

export type PageKind = "single" | "landing" | "layout" | "trace";

export interface ReferencePage {
  language: ReferenceLanguage;
  kind: PageKind;
  /** Route parameter after `/<language>/reference/`; `undefined` for the single page */
  slug: string | undefined;
  /** Site path with a leading and a trailing slash */
  path: string;
  title: string;
  description: string;
  /** Layout section, `global` for the general layout attributes */
  attribute?: string;
  trace?: string;
}

export interface NavLink {
  label: string;
  link: string;
}
export interface NavGroup {
  label: string;
  collapsed?: boolean;
  items: (NavLink | NavGroup)[];
}

export const referencePath = (language: ReferenceLanguage, slug?: string): string => `/${language}/reference/${slug ? `${slug}/` : ""}`;

/** Every reference page for one language, in navigation order */
export function referencePages(language: ReferenceLanguage, schema: Schema): ReferencePage[] {
  const description = `Figure attribute reference for Plotly's ${REFERENCE_LANGUAGES[language].label} open-source graphing library.`;
  const make = (page: Omit<ReferencePage, "language" | "path" | "description">): ReferencePage => ({
    ...page,
    language,
    path: referencePath(language, page.slug),
    description,
  });
  return [
    make({ kind: "single", slug: undefined, title: "Single-Page Reference" }),
    make({ kind: "landing", slug: "index", title: "Reference Index" }),
    make({ kind: "layout", slug: "layout", title: "layout", attribute: "global" }),
    ...LAYOUT_PAGES.map((attribute) => make({ kind: "layout", slug: `layout/${attribute}`, title: `layout.${attribute}`, attribute })),
    ...Object.keys(schema.traces).map((trace) => make({ kind: "trace", slug: trace, title: `${trace} Traces`, trace })),
  ];
}

/** Trace types by category, with the label each link shows. Traces that no group lists go in "Other traces". */
const TRACE_GROUPS: { label: string; traces: [string, string][] }[] = [
  {
    label: "Simple traces",
    traces: [["scatter", "Scatter"], ["scattergl", "Scatter GL"], ["bar", "Bar"], ["pie", "Pie"], ["heatmap", "Heatmap"], ["image", "Image"], ["contour", "Contour"], ["quiver", "Quiver"], ["table", "Table"]],
  },
  {
    label: "Distribution traces",
    traces: [["box", "Box"], ["violin", "Violin"], ["histogram", "Histogram"], ["histogram2d", "Histogram 2D"], ["histogram2dcontour", "Histogram 2D Contour"]],
  },
  {
    label: "Finance traces",
    traces: [["ohlc", "OHLC"], ["candlestick", "Candlestick"], ["waterfall", "Waterfall"], ["funnel", "Funnel"], ["funnelarea", "Funnel Area"], ["indicator", "Indicator"]],
  },
  {
    label: "3D traces",
    traces: [["scatter3d", "Scatter 3D"], ["surface", "Surface"], ["mesh3d", "Mesh"], ["cone", "Cone"], ["streamtube", "Streamtube"], ["volume", "Volume"], ["isosurface", "Isosurface"]],
  },
  {
    label: "Map traces",
    traces: [["scattergeo", "Scatter Geo"], ["choropleth", "Choropleth"], ["scattermap", "Scatter Map"], ["choroplethmap", "Choropleth Map"], ["densitymap", "Density Map"]],
  },
  {
    label: "Specialized traces",
    traces: [
      ["scatterpolar", "Scatter Polar"],
      ["scatterpolargl", "Scatter Polar GL"],
      ["barpolar", "Bar Polar"],
      ["scatterternary", "Scatter Ternary"],
      ["scattersmith", "Scatter Smith"],
      ["sunburst", "Sunburst"],
      ["treemap", "Treemap"],
      ["icicle", "Icicle"],
      ["sankey", "Sankey"],
      ["splom", "SPLOM"],
      ["parcoords", "Parallel Coordinates"],
      ["parcats", "Parallel Categories"],
      ["carpet", "Carpet"],
      ["scattercarpet", "Scatter Carpet"],
      ["contourcarpet", "Contour Carpet"],
    ],
  },
];

const LAYOUT_GROUPS: { label: string; pages: [string, string][] }[] = [
  {
    label: "Axes and subplots",
    pages: [["xaxis", "X Axis"], ["yaxis", "Y Axis"], ["ternary", "Ternary"], ["smith", "Smith"], ["scene", "3D Scene"], ["geo", "Geo"], ["map", "Map"], ["polar", "Polar"], ["coloraxis", "Color Axis"]],
  },
  {
    label: "Layers",
    pages: [["annotations", "Annotations"], ["shapes", "Shapes"], ["selections", "Selections"], ["images", "Images"], ["sliders", "Sliders"], ["updatemenus", "Update Menus"]],
  },
];

/**
 * The sidebar group for one language's figure reference.
 *
 * @param language - Language to build the group for
 * @param schema - Schema, which decides which traces exist
 * @returns A collapsed group with the two overview pages, the layout sections and the trace types
 */
export function referenceNavigation(language: ReferenceLanguage, schema: Schema): NavGroup {
  const link = (label: string, slug?: string): NavLink => ({ label, link: referencePath(language, slug) });
  const listed = new Set(TRACE_GROUPS.flatMap((group) => group.traces.map(([name]) => name)));
  const other = Object.keys(schema.traces).filter((name) => !listed.has(name));
  const traceGroups: NavGroup[] = TRACE_GROUPS.map((group) => ({
    label: group.label,
    collapsed: true,
    items: group.traces.filter(([name]) => name in schema.traces).map(([name, label]) => link(label, name)),
  }));
  if (other.length) traceGroups.push({ label: "Other traces", collapsed: true, items: other.map((name) => link(name, name)) });
  return {
    label: "Figure reference",
    collapsed: true,
    items: [
      link("Reference index", "index"),
      link("Single-page reference"),
      { label: "Layout", collapsed: true, items: [link("General layout", "layout"), ...LAYOUT_GROUPS.flatMap((group) => group.pages.map(([name, label]) => link(label, `layout/${name}`)))] },
      ...traceGroups,
    ],
  };
}

/**
 * Old reference URLs and where they go now.
 *
 * The mapbox pages were renamed when plotly.js replaced Mapbox with MapLibre. The Jekyll site
 * redirected them with `redirect_to`, and the legacy `javascript-graphing-library` URL with `redirect_from`.
 *
 * @returns A map from the old path to the new path, both with leading and trailing slashes
 */
export function referenceRedirects(): Record<string, string> {
  const out: Record<string, string> = { "/javascript-graphing-library/reference/": "/javascript/reference/" };
  for (const language of Object.keys(REFERENCE_LANGUAGES) as ReferenceLanguage[]) {
    out[referencePath(language, "scattermapbox")] = referencePath(language, "scattermap");
    out[referencePath(language, "choroplethmapbox")] = referencePath(language, "choroplethmap");
    out[referencePath(language, "densitymapbox")] = referencePath(language, "densitymap");
    out[referencePath(language, "layout/mapbox")] = referencePath(language, "layout/map");
  }
  return out;
}
