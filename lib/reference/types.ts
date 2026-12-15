/**
 * Types for the plotly.js schema (`plot-schema.json`) that the reference pages render.
 */

/** One attribute node. Container attributes hold child attributes under their own names. */
export interface SchemaAttribute {
  valType?: string;
  role?: string;
  description?: string;
  dflt?: unknown;
  min?: number;
  max?: number;
  values?: unknown[];
  flags?: unknown[];
  extras?: unknown[];
  arrayOk?: boolean;
  items?: Record<string, SchemaAttribute>;
  magic_underscores?: string;
  [key: string]: unknown;
}

export type AttributeMap = Record<string, SchemaAttribute>;

export interface SchemaTrace {
  attributes: AttributeMap;
  layoutAttributes?: AttributeMap;
  meta?: { description?: string };
  hrName?: string;
  [key: string]: unknown;
}

export interface Schema {
  traces: Record<string, SchemaTrace>;
  layout: { layoutAttributes: AttributeMap };
  [key: string]: unknown;
}

/** Key order for the schema, from `reference/orderings.json` */
export interface Orderings {
  traces: string[];
  layout: string[];
  trace_attr_order: string[];
}

/** Languages with figure reference pages. All of them render the current plotly.js schema. */
export type ReferenceLanguage = "javascript" | "python" | "r" | "julia" | "matlab" | "fsharp";
