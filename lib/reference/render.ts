/**
 * Render the figure reference from the plotly.js schema as HTML.
 *
 * This is the port of `_includes/posts/reference-block.html`, `reference-trace.html` and
 * `plotschema-reference.html` from the Jekyll site. Each function returns an HTML string for the
 * reference route to insert. The output keeps the old markup, element ids and wording, so links such
 * as `/python/reference/scatter/#scatter-marker-color` keep working.
 */
import type { AttributeMap, Schema, SchemaAttribute, SchemaTrace } from "./types.ts";
import type { ReferenceLanguage } from "./types.ts";

export type Block = "data" | "layout" | "nested";

export interface BlockOptions {
  /** Prefix of every element id in the block, for example `scatter` or `layout` */
  parentlink: string;
  /** Dotted path shown as the parent of each attribute, written with hyphens */
  parentpath: string;
  block: Block;
  /** Show only the attribute with this name, or every attribute except the ones with their own page for `global` */
  mustmatch?: string;
}

/** Wording that differs by language: the words for containers, booleans and quotes */
interface Flavor {
  quote: string;
  array: string;
  arrays: string;
  object: string;
  array2d: string;
  dataArray: string;
  trueText: string;
  falseText: string;
}

const FLAVORS: Record<ReferenceLanguage, Flavor> = {
  javascript: { quote: '"', array: "array", arrays: "arrays", object: "object", array2d: "2D array", dataArray: "data array", trueText: "true", falseText: "false" },
  python: { quote: '"', array: "list", arrays: "lists", object: "dict", array2d: "2D list", dataArray: "data array", trueText: "True", falseText: "False" },
  r: { quote: '"', array: "list", arrays: "lists", object: "named list", array2d: "2D list", dataArray: "dataframe column, list, vector", trueText: "TRUE", falseText: "FALSE" },
  julia: { quote: '"', array: "Array", arrays: "Arrays", object: "Dict", array2d: "2d Array, Matrix", dataArray: "data array, Vector", trueText: "true", falseText: "false" },
  // The angle brackets are escaped because the text goes into HTML
  fsharp: { quote: '"', array: "IEnumerable", arrays: "IEnumerables", object: "object", array2d: "2D Array", dataArray: "IEnumerable&lt;#IConvertible&gt;", trueText: "True", falseText: "False" },
  matlab: { quote: "'", array: "cell array", arrays: "cell arrays", object: "struct", array2d: "matrix", dataArray: "array", trueText: "true", falseText: "false" },
};

/** Attributes that the schema lists but the reference does not show */
const SKIPPED_KEYS = new Set([
  "flags",
  "stream",
  "_arrayAttrRegexps",
  "role",
  "extras",
  "description",
  "_isLinkedToArray",
  "items",
  "uid",
  "_deprecated",
  "_isSubplotObj",
  "transforms",
  "editType",
  "impliedEdits",
  "magic_underscores",
]);

/**
 * Layout attributes that have their own reference page. The `global` page shows every other layout
 * attribute. `mapbox` stays in the list for schemas that still have it.
 */
export const LAYOUT_PAGES = [
  "xaxis",
  "yaxis",
  "coloraxis",
  "scene",
  "polar",
  "ternary",
  "smith",
  "geo",
  "map",
  "sliders",
  "updatemenus",
  "annotations",
  "shapes",
  "images",
  "selections",
] as const;
const OWN_PAGE = new Set<string>([...LAYOUT_PAGES, "mapbox"]);

/** Liquid treats every value except `nil` and `false` as true, so `0` and `""` count as set */
const isSet = (value: unknown): boolean => value !== undefined && value !== null && value !== false;

/** Text that Liquid prints for a value: arrays join without a separator */
function text(value: unknown): string {
  if (value === undefined || value === null) return "";
  if (Array.isArray(value)) return value.map(text).join("");
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

const escapeHtml = (value: unknown): string =>
  text(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");

/** One value in a list of allowed values: booleans appear bare, everything else as a starred string */
const valueCode = (value: unknown): string => (typeof value === "boolean" ? `<code>${value}</code>` : `<code>*${escapeHtml(value)}*</code>`);

/**
 * Replace the placeholders in generated text with the words of one language.
 *
 * The schema descriptions mark literal values with `*`, and the generated text writes containers as
 * `{array}` and `{object}`. The replacements run over the whole block, as they did on the Jekyll site.
 */
function flavor(html: string, language: ReferenceLanguage): string {
  const words = FLAVORS[language];
  return html
    .replaceAll("*", words.quote)
    .replaceAll("{array}", words.array)
    .replaceAll("{object}", words.object)
    .replaceAll("{arrays}", words.arrays)
    .replaceAll("{2D array}", words.array2d)
    .replaceAll("data_array", words.dataArray)
    .replaceAll("true", words.trueText)
    .replaceAll("false", words.falseText);
}

const collapse = (html: string): string => html.replace(/\s+/g, " ");

/**
 * Render the list of attributes in one container.
 *
 * @param attributes - Child attributes of a trace, of the layout, or of one object attribute
 * @param options - Link prefix, parent path, block kind and optional name filter
 * @param language - Language whose words and extra details the text uses
 * @returns An HTML `ul` element, with nested lists for object attributes
 */
export function renderAttributes(attributes: AttributeMap, options: BlockOptions, language: ReferenceLanguage): string {
  return flavor(collapse(list(attributes, options, language)), language);
}

function list(attributes: AttributeMap, { parentlink, parentpath, block, mustmatch }: BlockOptions, language: ReferenceLanguage): string {
  const items: string[] = [];
  for (const [key, value] of Object.entries(attributes)) {
    if (key.endsWith("src") || SKIPPED_KEYS.has(key)) continue;
    if (key === "type" && language === "python" && block === "data") continue;
    if (mustmatch !== undefined) {
      if (mustmatch === "global") {
        if (OWN_PAGE.has(key)) continue;
      } else if (key !== mustmatch) continue;
    }
    items.push(item(key, value as SchemaAttribute | string, { parentlink, parentpath, block }, language));
  }
  return `<ul> ${items.join(" ")} </ul>`;
}

function item(key: string, node: SchemaAttribute | string, { parentlink, parentpath, block }: Omit<BlockOptions, "mustmatch">, language: ReferenceLanguage): string {
  // The trace `type` is a plain string, not an attribute object
  const attr: SchemaAttribute = typeof node === "string" ? {} : node;
  const out: string[] = [];
  out.push(`<li> <a class="attribute-name" id="${escapeHtml(parentlink)}-${escapeHtml(key)}" href="#${escapeHtml(parentlink)}-${escapeHtml(key)}"> ${escapeHtml(key)} </a>`);

  if (language === "python" && isSet(attr.magic_underscores)) out.push(`<br><em>Code:</em> <code>${text(attr.magic_underscores)}</code>`);
  else out.push(`<br><em>Parent:</em> <code>${escapeHtml(parentpath.replaceAll("-", "."))}</code>`);

  if (key === "type" && block === "data") out.push(`<br /> <em>Type:</em> *${escapeHtml(node)}*`);

  if (isSet(attr.valType)) out.push(`<br /> ${typeLine(key, attr, language)}`);

  if (isSet(attr.dflt)) out.push(defaultLine(attr));

  if (isSet(attr.items) && attr.valType !== "info_array") {
    out.push("<br><em>Type:</em> {array} of {object} where each {object} has one or more of the keys listed below.");
    if (key === "annotations" && !isSet(attr.description)) {
      out.push(
        "<br>An annotation is a text element that can be placed anywhere in the plot. It can be positioned with respect to relative coordinates in the plot or with respect to the actual data coordinates of the graph. Annotations can be shown with or without an arrow.",
      );
    }
  } else if (attr.role === "object") {
    out.push("<br><em>Type:</em> {object} containing one or more of the keys listed below.");
  }

  if (isSet(attr.description) && attr.description !== "") out.push(`<p>${escapeHtml(attr.description)}</p>`);

  if (attr.role === "object") {
    let childLink = `${parentlink}-${key}`;
    let childPath = `${parentpath}-${key}`;
    let children: AttributeMap = attr as AttributeMap;
    if (attr.items) {
      // The Jekyll template walks every entry of `items` and keeps the last one. Today each has one entry.
      for (const [itemKey, itemAttrs] of Object.entries(attr.items)) {
        children = itemAttrs as unknown as AttributeMap;
        childLink = `${parentlink}-${key}-items-${itemKey}`;
      }
      childPath = `${parentpath}-${key}[]`;
    }
    out.push(list(children, { parentlink: childLink, parentpath: childPath, block: "nested" }, language));
  }
  out.push("</li>");
  return out.join(" ");
}

/** The "Type:" sentence for an attribute with a `valType` */
function typeLine(key: string, attr: SchemaAttribute, language: ReferenceLanguage): string {
  const valType = String(attr.valType);
  const arrayOf = attr.arrayOk ? ` or array of ${valType}s` : "";
  let line: string;
  switch (valType) {
    case "enumerated": {
      const values = (attr.values ?? []).map(valueCode).join(" | ");
      line = `<em>Type:</em> ${valType}${arrayOf} , one of ( ${values} )`;
      break;
    }
    case "number":
    case "integer": {
      const base = `<em>Type:</em> ${valType}${arrayOf}`;
      if (isSet(attr.min) && isSet(attr.max)) line = `${base} between or equal to ${text(attr.min)} and ${text(attr.max)}`;
      else if (isSet(attr.min)) line = `${base} greater than or equal to ${text(attr.min)}`;
      else if (isSet(attr.max)) line = `${base} less than or equal to ${text(attr.max)}`;
      else line = base;
      break;
    }
    case "boolean":
    case "color":
      line = `<em>Type:</em> ${valType}${arrayOf}`;
      break;
    case "flaglist": {
      const flags = attr.flags ?? [];
      const extras = attr.extras;
      const flagText = flags.map(valueCode).join(", ");
      let sentence = `<em>Type:</em> ${valType} string. Any combination of ${flagText} joined with a <code>*+*</code>`;
      if (isSet(extras)) sentence += ` OR ${(extras as unknown[]).map(valueCode).join(" or ")}.`;
      const [first, second, third] = flags;
      sentence += ` <br><em>Examples:</em> <code>*${escapeHtml(first)}*</code>, <code>*${escapeHtml(second)}*</code>, <code>*${escapeHtml(first)}+${escapeHtml(second)}*</code>`;
      if (isSet(third)) sentence += `, <code>*${escapeHtml(first)}+${escapeHtml(second)}+${escapeHtml(third)}*</code>`;
      if (isSet(extras)) sentence += `, <code>*${escapeHtml((extras as unknown[])[0])}*</code>`;
      line = sentence;
      break;
    }
    case "data_array":
      line = language === "python" ? "<em>Type:</em> list, numpy array, or Pandas series of numbers, strings, or datetimes." : `<em>Type:</em> ${valType}`;
      break;
    case "info_array":
      line = "<em>Type:</em> {array}";
      break;
    case "any":
      line = "<em>Type:</em> number or categorical coordinate string";
      break;
    case "string":
      if (key.includes("src")) line = language === "python" ? "<em>Type:</em> source string | plotly.grid_objs.Column" : "";
      else line = `<em>Type:</em> string${attr.arrayOk ? " or array of strings" : ""}`;
      break;
    default:
      line = `<em>Type:</em> ${valType}`;
  }
  if (attr.role === "object") line += attr.items ? " <em>Type:</em> {array} of {object}s" : " <em>Type:</em> {object}";
  return line;
}

/** The "Default:" line, shown for every default except `null` and `false` */
function defaultLine(attr: SchemaAttribute): string {
  const dflt = attr.dflt;
  if (attr.valType === "flaglist") return `<br><em>Default:</em> <code>*${escapeHtml(dflt)}*</code>`;
  let shown: string;
  if (dflt === "") shown = "**";
  else if (attr.valType === "colorscale") shown = `[${(dflt as unknown[][]).map((pair) => `[${pair.join(", ")}], `).join("")}]`;
  else if (attr.valType === "info_array" || attr.valType === "colorlist") shown = `[${(dflt as unknown[]).join(", ")}]`;
  else if (attr.valType === "string" || attr.valType === "color" || dflt === "auto") shown = `*${escapeHtml(dflt)}*`;
  else if (attr.valType === "enumerated" && typeof dflt !== "boolean") shown = `*${escapeHtml(dflt)}*`;
  else shown = escapeHtml(dflt);
  return `<br><em>Default:</em> <code>${shown}</code>`;
}

/** Python class name for a trace, for example `scatter3d` becomes `Scatter3D` */
export function graphObjectName(trace: string, hrName?: string): string {
  const base = hrName ?? trace;
  return (base.charAt(0).toUpperCase() + base.slice(1)).replaceAll("2d", "2D").replaceAll("3d", "3D");
}

/**
 * The paragraph above a trace's attributes: what the trace is and how to create it.
 *
 * @param language - Language to describe the trace in
 * @param name - Trace name, for example `scatter`
 * @param trace - The trace's schema entry
 * @returns An HTML `div` with the introduction and the trace description from the schema
 */
export function renderTraceIntro(language: ReferenceLanguage, name: string, trace: SchemaTrace): string {
  let intro: string;
  if (language === "python") {
    intro = `A <code>plotly.graph_objects.${graphObjectName(name, trace.hrName)}</code> trace is a graph object in the figure's <code>data</code> list with any of the named arguments or attributes listed below.`;
  } else if (language === "r") {
    intro = `A <code>${name}</code> trace is initialized with <code>plot_ly</code> or <code>add_trace</code>:<br> <code>plot_ly(df, type="${name}"[, ...])<br> add_trace(p, type="${name}"[, ...])</code><br> A ${name} trace accepts any of the keys listed below.`;
  } else if (language === "matlab") {
    intro = `A <code>${name}</code> trace is a <code>struct</code> inside <code>fig.data</code> which has <code>type</code> equal to <code>'${name}'</code>. This section lists all of the valid keys that a <code>${name} struct</code> can contain.`;
  } else if (language === "julia" || language === "fsharp") {
    // The Jekyll template had no introduction for these two languages
    intro = "";
  } else {
    const type = text((trace.attributes as Record<string, unknown>).type);
    intro = `A <code>${name}</code> trace is an object with the key <code>"type"</code> equal to <code>"${type}"</code> (i.e. <code>{"type": "${type}"}</code>) and any of the keys listed below.`;
  }
  return flavor(collapse(`<div class="description"> ${intro} <br><br>${text(trace.meta?.description)}<br><br> </div>`), language);
}

/** All attributes of one trace type, with the introduction above them */
export function renderTrace(language: ReferenceLanguage, name: string, trace: SchemaTrace): string {
  const options: BlockOptions = { parentlink: name, parentpath: `data[type=${name}]`, block: "data" };
  return `${renderTraceIntro(language, name, trace)} ${renderAttributes(trace.attributes, options, language)}`;
}

/** The layout attributes that one trace type adds, for example `barmode` for bar traces */
function traceLayoutBlocks(language: ReferenceLanguage, schema: Schema): string {
  return Object.values(schema.traces)
    .filter((trace) => trace.layoutAttributes)
    .map((trace) => renderAttributes(trace.layoutAttributes as AttributeMap, { parentlink: "layout", parentpath: "layout", block: "layout" }, language))
    .join(" ");
}

/**
 * One layout section: `xaxis`, `annotations` and so on, or `global` for the rest.
 *
 * @param attribute - A name from `LAYOUT_PAGES`, or `global`
 */
export function renderLayoutSection(language: ReferenceLanguage, schema: Schema, attribute: string): string {
  const options: BlockOptions = { parentlink: "layout", parentpath: "layout", block: "layout", mustmatch: attribute };
  const main = renderAttributes(schema.layout.layoutAttributes, options, language);
  return attribute === "global" ? `${main} ${traceLayoutBlocks(language, schema)}` : main;
}

/**
 * The single page with every trace and the whole layout.
 *
 * @param headingTag - Element for each section heading. The Jekyll site used `h4`.
 */
export function renderEverything(language: ReferenceLanguage, schema: Schema, headingTag = "h4"): string {
  const parts: string[] = [];
  for (const [name, trace] of Object.entries(schema.traces)) {
    parts.push(`<a id="${name}" href="#${name}"><${headingTag}>${name} traces</${headingTag}></a>`, renderTrace(language, name, trace));
  }
  parts.push(`<a id="layout" href="#layout"><${headingTag}>layout</${headingTag}></a>`);
  parts.push(renderAttributes(schema.layout.layoutAttributes, { parentlink: "layout", parentpath: "layout", block: "layout" }, language));
  parts.push(traceLayoutBlocks(language, schema));
  return parts.join("\n");
}
