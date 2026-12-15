import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import type { APIRoute } from "astro";
import { ARTIFACTS_DIR } from "../../../lib/markdown.ts";

/**
 * Serve each committed figure as JSON at `figures/<page id>/<slug>.json`.
 *
 * The page holds only an empty figure div, and `public/example-runtime.js` fetches the figure as the div nears the
 * screen. The response holds the parts that plotly.js draws, without the artifact's `meta` record.
 */
export function getStaticPaths() {
  return readdirSync(ARTIFACTS_DIR, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".json"))
    .map((file) => ({ params: { figure: file.replace(/\\/g, "/").replace(/\.json$/, "") } }));
}

export const GET: APIRoute = ({ params }) => {
  const artifact = JSON.parse(readFileSync(path.join(ARTIFACTS_DIR, `${params.figure}.json`), "utf8"));
  const figure = { data: artifact.data, layout: artifact.layout, config: artifact.config, frames: artifact.frames };
  return new Response(JSON.stringify(figure), { headers: { "Content-Type": "application/json" } });
};
