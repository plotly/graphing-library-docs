/**
 * Load the plotly.js schema for the pinned release and prepare it for the reference pages.
 *
 * The schema is the `dist/plot-schema.json` file in the plotly.js npm package. `loadSchema` runs
 * `npm pack` for the release in `registry.json`, keeps a copy of the file under `.cache/`, and
 * returns it with keys in the documented order and, for each attribute, the Python
 * "magic underscore" call. This is the port of `_data/get_plotschema.py` from the Jekyll site.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import orderingsJson from "../../reference/orderings.json" with { type: "json" };
import registryJson from "../../registry.json" with { type: "json" };
import type { Registry } from "../types.ts";
import { readFromTarball } from "./tar.ts";
import type { AttributeMap, Orderings, Schema, SchemaAttribute } from "./types.ts";

const orderings = orderingsJson as Orderings;

/**
 * Public URL where a reader can view the schema file of one plotly.js release.
 *
 * The build does not use this URL. It reads the file with `npm pack`. jsDelivr serves the files of an npm package as published.
 *
 * @param version - plotly.js release, for example `4.1.1`
 */
export function publishedSchemaUrl(version: string): string {
  return `https://cdn.jsdelivr.net/npm/plotly.js@${version}/dist/plot-schema.json`;
}

/** The plotly.js release that the registry pins */
export function pinnedVersion(): string {
  const version = (registryJson as Registry).libraries.plotly_js?.current?.["plotly.js"];
  if (!version) throw new Error("registry.json has no plotly.js pin under libraries.plotly_js.current");
  return version;
}

let loading: Promise<Schema> | undefined;

/**
 * Load the prepared schema once per process.
 *
 * Blocks while `npm pack` runs. Needs `npm` on the path and network access on the first run for a release. Later runs read `.cache/`
 * under the working directory, which is the repository root for every npm script.
 *
 * @returns The schema with ordered keys and `magic_underscores` on each attribute
 * @throws When the download fails
 */
export function loadSchema(): Promise<Schema> {
  loading ??= fetchSchema(pinnedVersion()).then((raw) => prepareSchema(raw));
  return loading;
}

async function fetchSchema(version: string): Promise<Schema> {
  const file = path.join(process.cwd(), ".cache", `plot-schema-${version}.json`);
  if (existsSync(file)) return JSON.parse(readFileSync(file, "utf8"));
  const text = readSchemaFromPackage(version).toString("utf8");
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, text);
  return JSON.parse(text);
}

/**
 * Download the plotly.js package tarball with `npm pack` and return the schema file from it.
 *
 * npm checks the tarball against the integrity hash of the registry and uses the registry that the user configured.
 * The tarball goes to a temporary directory and is deleted afterward.
 */
function readSchemaFromPackage(version: string): Buffer {
  const directory = mkdtempSync(path.join(tmpdir(), "plotly-js-pack-"));
  try {
    const output = execFileSync("npm", ["pack", `plotly.js@${version}`, "--pack-destination", directory, "--json"], {
      encoding: "utf8",
      // npm is a batch file on Windows, which only a shell can start
      shell: process.platform === "win32",
      stdio: ["ignore", "pipe", "inherit"],
    });
    const [packed] = JSON.parse(output) as { filename: string }[];
    if (!packed) throw new Error("npm pack reported no file");
    return readFromTarball(readFileSync(path.join(directory, packed.filename)), "package/dist/plot-schema.json");
  } catch (error) {
    throw new Error(`could not read the plotly.js ${version} schema with \`npm pack plotly.js@${version}\`: ${error instanceof Error ? error.message : String(error)}`);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

/**
 * Put keys in the documented order and add the Python call for each attribute.
 *
 * @param raw - Schema as plotly.js publishes it
 * @param warn - Called once per key that `reference/orderings.json` does not list
 * @returns The same object, modified
 */
export function prepareSchema(raw: Schema, warn: (message: string) => void = console.warn): Schema {
  reorderKeys(raw, "traces", orderings.traces, warn);
  reorderKeys(raw.layout, "layoutAttributes", orderings.layout, warn);
  for (const trace of Object.values(raw.traces)) reorderKeys(trace, "attributes", orderings.trace_attr_order, warn);
  addUnderscores(raw.layout.layoutAttributes as SchemaAttribute, [], "layout");
  for (const [name, trace] of Object.entries(raw.traces)) addUnderscores(trace.attributes as SchemaAttribute, [], name);
  return raw;
}

/** Listed keys first, in the listed order, then every other key in its original order */
function reorderKeys(parent: Record<string, any>, target: string, order: string[], warn: (message: string) => void): void {
  const original: Record<string, unknown> = parent[target];
  const next: Record<string, unknown> = {};
  for (const key of order) if (key in original) next[key] = original[key];
  for (const key of Object.keys(original)) {
    if (!(key in next)) {
      next[key] = original[key];
      warn(`reference: ${key} is missing from reference/orderings.json (${target})`);
    }
  }
  parent[target] = next;
}

const PLURAL_SUBPLOTS: Record<string, string> = {
  xaxis: "xaxes",
  yaxis: "yaxes",
  scene: "scenes",
  coloraxis: "coloraxes",
  geo: "geos",
  mapbox: "mapboxes",
  ternary: "ternaries",
  polar: "polars",
  smith: "smiths",
};
const PLURAL_ITEMS: Record<string, string> = { shapes: "shapes", images: "layout_images", annotations: "annotations" };

/** The `fig.update_*` call that sets one attribute from Python */
function makeUnderscore(attrPath: string[], section: string, value: string): string {
  const first = attrPath[0];
  if (section === "layout") {
    if (first !== undefined && first in PLURAL_SUBPLOTS) {
      if (attrPath.length > 1) return `fig.update_${PLURAL_SUBPLOTS[first]}(${attrPath.slice(1).join("_")}=${value})`;
      return `fig.update_${PLURAL_SUBPLOTS[first]}(...)`;
    }
    if (first !== undefined && first in PLURAL_ITEMS) {
      if (attrPath.length > 3) return `fig.update_${PLURAL_ITEMS[first]}(${attrPath.slice(3).join("_")}=${value})`;
      return `fig.update_${PLURAL_ITEMS[first]}(...)`;
    }
    if (attrPath.length > 0) return `fig.update_layout(${attrPath.join("_")}=${value})`;
    return "fig.update_layout(...)";
  }
  if (attrPath.length > 0) return `fig.update_traces(${attrPath.join("_")}=${value}, selector=dict(type='${section}'))`;
  return `fig.update_traces(..., selector=dict(type='${section}'))`;
}

const isPlainObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

function addUnderscores(attr: SchemaAttribute, attrPath: string[], section: string): void {
  const last = attrPath[attrPath.length - 1];
  const inItemsAttribute = attrPath.length > 0 && ["shapes", "annotations", "images"].includes(attrPath[0] as string);
  if (!("items" in attr) || inItemsAttribute) {
    delete attr._deprecated;
    for (const key of Object.keys(attr)) {
      const child = attr[key];
      if (isPlainObject(child) && !key.endsWith("src")) addUnderscores(child as SchemaAttribute, [...attrPath, key], section);
    }
    if (attrPath.length === 0 || last !== "items") {
      attr.magic_underscores = makeUnderscore(attrPath, section, attr.role === "object" ? "dict(...)" : "&lt;VALUE&gt;");
    }
  } else if (attrPath.length === 0 || last !== "items") {
    attr.magic_underscores = makeUnderscore(attrPath, section, "list(...)");
  }
}

export type { AttributeMap };
