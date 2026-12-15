/**
 * Types shared by the scripts, the executors and the site.
 */
import type { PlotlyDataLayoutConfig } from "plotly.js-dist-min";

/** Front matter of one page */
export interface PageData {
  name?: string;
  description?: string;
  permalink?: string;
  thumbnail?: string;
  redirect_from?: string | string[];
  added_in?: string;
  status?: "current" | "deprecated";
  superseded_by?: string;
  children?: string[];
  /** Text that the overview of a library shows under the heading of this section */
  summary?: string;
  [key: string]: unknown;
}

/** Attributes after the fence language: flags are `true`, `key=value` pairs are strings */
export type FenceAttrs = Record<string, string | true>;

/** How a fence renders */
export type FenceMode = "artifact" | "browser" | "text";

/** One fenced code block on a page */
export interface Example {
  index: number;
  lang: string;
  attrs: FenceAttrs;
  code: string;
  heading: string | null;
  slug: string;
  line: number;
  mode: FenceMode;
  runnable: boolean;
}

/** One page, split into front matter, body and examples */
export interface Page {
  path: string;
  id: string;
  data: PageData;
  body: string;
  examples: Example[];
}

/** One documentation source in registry.json */
export interface Library {
  name: string;
  status: "hosted" | "legacy" | "linked";
  path?: string;
  repo?: string;
  content?: string;
  executor?: string;
  current?: Record<string, string>;
  note?: string;
  last_built?: string;
  render?: Record<string, string>;
  community?: string;
  language?: string;
  url?: string;
}

export interface Registry {
  libraries: Record<string, Library>;
}

/** What an executor captures from one example: the figure object that Plotly.newPlot takes, as plotly.js types it */
export type Figure = PlotlyDataLayoutConfig;

/** One committed artifact file: a figure and the metadata that describes how it was made */
export interface Artifact extends Figure {
  meta: {
    artifact_type: string;
    source_hash: string;
    render: Record<string, string>;
    baseline: Record<string, string>;
    executor: { name: string; [key: string]: unknown };
    page: { id: string; permalink: string | null; name: string | null };
    example: { slug: string; index: number; name: string | null; added_in: string | null; status: string };
  };
}

/** The module shape every executor exports */
export interface Executor {
  name: string;
  languages: string[];
  runtime(): Record<string, unknown>;
  run(code: string, options: { seed: string; setup?: string[] }): Promise<Figure>;
  /** Stop any process the executor started */
  close?(): Promise<void>;
}
