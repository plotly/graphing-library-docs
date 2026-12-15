/**
 * Executor for plotly.js examples.
 *
 * Runs an example in a fresh Node VM context with `Plotly.newPlot` replaced
 * by a stub that records the data, layout and config it receives. No browser
 * is involved, so WebGL traces cost nothing extra. `Math.random` is seeded
 * from the seed the caller passes, which is the example's page and name, so
 * random examples give the same output on every run. The seed does not depend
 * on the code, so editing, formatting or modernizing an example does not
 * re-roll its random data. `d3.csv`, `d3.json`, `fetch` and a few d3 v3 array helpers are
 * provided for examples that load data; downloads are cached under
 * `.cache/` so repeat runs stay offline.
 *
 * An artifact holds only what the first `Plotly.newPlot` call draws. An example
 * that goes on to change the figure, with `Plotly.restyle`, event handlers,
 * animation, timers or a second plot, would lose that behavior silently, so the
 * executor rejects it and tells the author to mark the fence `browser`.
 *
 * Every executor exports the same shape:
 *   - `name`: recorded in each artifact's `meta.executor`
 *   - `languages`: the fence languages it runs
 *   - `runtime()`: fields describing the runtime, recorded next to `name`
 *   - `run(code, { seed })`: resolves to `{ data, layout, config }` or rejects
 *     with an error whose message tells the author what to change
 *
 * `EXAMPLES_TIMEOUT_MS` caps one example (default 30000).
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { csvParse, tsvParse } from "d3-dsv";
import type { Data } from "plotly.js-dist-min";
import { POC_ROOT } from "../lib/markdown.ts";
import type { Figure } from "../lib/types.ts";

/** What the first plot call received */
type Captured = Figure & { method: string };

/** Wrap a function so that an error it throws fails the run */
type Guard = <A extends unknown[], R>(fn: (...args: A) => R) => (...args: A) => R | undefined;

type Settle = (error: Error) => void;

const TIMEOUT_MS = Number(process.env.EXAMPLES_TIMEOUT_MS ?? 30_000);
const CACHE_DIR = path.join(POC_ROOT, ".cache", "datasets");

export const name = "plotly_js-node";
export const languages = ["javascript"];

/** Runtime details worth recording with the artifact */
export function runtime(): Record<string, unknown> {
  return { node: process.version };
}

/** Run one example and return the captured figure */
export function run(code: string, { seed }: { seed: string }): Promise<Figure> {
  return execute(code, seed);
}

/**
 * Run example source in a fresh VM context and capture the first plot call.
 *
 * @param code - Example source
 * @param seed - String that seeds `Math.random`
 * @returns `{ method, data, layout, config }` from the captured call
 */
function execute(code: string, seed: string): Promise<Captured> {
  return new Promise<Captured>((resolve, reject) => {
    let done = false;
    let cleanup = () => {};
    const finish = <T>(fn: (value: T) => void) => (value: T) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      cleanup();
      fn(value);
    };
    const ok = finish(resolve);
    const fail = finish(reject);
    const timer = setTimeout(() => fail(new Error(`no Plotly.newPlot call within ${TIMEOUT_MS / 1000}s`)), TIMEOUT_MS);

    let captured: Captured | null = null;
    // Behavior the artifact cannot hold: reject the example and say what to do
    const flag = (what: string) =>
      fail(new Error(`the example ${what}. An artifact holds only what the first Plotly.newPlot call draws; mark the fence \`browser\` so the behavior runs in the page`));
    // An error after the figure is drawn still matters: it would break the page too
    const crash = (error: unknown) =>
      captured && !done ? flag(`throws "${error instanceof Error ? error.message : String(error)}" after drawing`) : fail(error instanceof Error ? error : new Error(String(error)));

    const capture = (method: string) => (_target: unknown, data?: unknown, layout?: Figure["layout"], config?: Figure["config"]) => {
      if (captured) {
        flag(`calls Plotly.${method} more than once`);
        return Promise.resolve(fakeGraphDiv);
      }
      // Plotly.newPlot(div, figureObject) is also valid
      const figureObject = data as Partial<Figure> | undefined;
      const figure: Captured =
        figureObject && !Array.isArray(figureObject) && figureObject.data
          ? { method, data: figureObject.data, layout: figureObject.layout ?? layout, config: figureObject.config ?? config, frames: figureObject.frames }
          : { method, data: data as Data[], layout, config };
      captured = figure;
      // Settle on the next macrotask, so everything the example does right after drawing is still seen
      setTimeout(() => ok(figure), 0);
      return Promise.resolve(fakeGraphDiv);
    };
    const fakeGraphDiv = {
      on: () => flag("attaches an event handler"),
      removeAllListeners() {},
      data: [],
      layout: {},
    };
    // Any other Plotly method fails the example, before or after the first plot
    const Plotly = new Proxy<Record<string | symbol, unknown>>(
      { newPlot: capture("newPlot"), react: capture("react") },
      {
        get(target, prop) {
          if (prop in target || typeof prop === "symbol") return target[prop];
          if (prop === "d3") {
            fail(new Error("Plotly.d3 was removed in plotly.js v2; load data with d3 or fetch instead"));
            return undefined;
          }
          return () => {
            if (captured) flag(`calls Plotly.${String(prop)}`);
            else fail(new Error(`Plotly.${String(prop)} is not supported by the executor; examples must draw with Plotly.newPlot`));
            return Promise.resolve(fakeGraphDiv);
          };
        },
      },
    );
    // A rejection inside the example's own .then chain must not kill the whole run
    const onRejection = (reason: unknown) => crash(reason instanceof Error ? reason : new Error(String(reason)));
    process.once("unhandledRejection", onRejection);
    cleanup = () => process.off("unhandledRejection", onRejection);
    const guard: Guard = (fn) => (...args) => {
      try {
        return fn(...args);
      } catch (error) {
        crash(error);
      }
    };
    const sandbox: Record<string, unknown> = {
      Plotly,
      d3: makeD3(fail, guard),
      fetch: cachedFetch,
      // Examples sometimes print their data; keep the executor's own output readable
      console: { ...console, log() {}, info() {}, debug() {} },
      setTimeout: (fn: (...args: unknown[]) => void, ms?: number, ...args: unknown[]) => {
        if (captured) flag("schedules a timer");
        return setTimeout(guard(fn), ms, ...args);
      },
      setInterval: () => {
        flag("schedules a repeating timer");
        return 0;
      },
      clearTimeout,
      document: { getElementById: () => fakeGraphDiv, querySelector: () => fakeGraphDiv },
      __seededRandom: mulberry32(seed),
    };
    sandbox.window = sandbox;
    sandbox.globalThis = sandbox;
    const context = vm.createContext(sandbox);
    try {
      vm.runInContext("Math.random = __seededRandom;", context);
      vm.runInContext(code, context, { filename: "example.js", timeout: TIMEOUT_MS });
    } catch (error) {
      crash(error);
    }
  });
}

/** Minimal d3 v3 subset: the `csv`, `tsv`, `json` and `text` loaders plus `range`, `keys`, `values` and `entries` */
function makeD3(fail: Settle, guard: Guard) {
  const loader = (parse: (text: string) => unknown) => {
    const load = (url: string, ...rest: unknown[]) => {
      const callback = rest.pop();
      const accessor = rest[0];
      if (typeof callback !== "function") return fail(new Error(`d3 loader for ${url} needs a callback`));
      cachedFetch(url)
        .then((r) => {
          if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
          return r.text();
        })
        .then((text) => {
          let rows = parse(text);
          if (typeof accessor === "function" && Array.isArray(rows)) rows = rows.map(accessor as (row: unknown) => unknown);
          // d3 v3 passes (error, rows); one-argument callbacks only get rows
          guard(callback as (...args: unknown[]) => void)(...(callback.length >= 2 ? [null, rows] : [rows]));
        })
        .catch((error) => fail(error));
    };
    load.parse = parse;
    return load;
  };
  const d3: Record<string | symbol, unknown> = {
    csv: loader(csvParse),
    tsv: loader(tsvParse),
    json: loader(JSON.parse),
    text: loader((t: string) => t),
    // Small d3 v3 array helpers that examples use alongside the loaders
    range(start: number, stop?: number, step = 1): number[] {
      if (stop === undefined) [start, stop] = [0, start];
      const out: number[] = [];
      for (let i = 0, n = Math.max(0, Math.ceil((stop - start) / step)); i < n; i++) out.push(start + i * step);
      return out;
    },
    keys: (o: object) => Object.keys(o),
    values: (o: object) => Object.values(o),
    entries: (o: object) => Object.entries(o).map(([key, value]) => ({ key, value })),
  };
  return new Proxy<Record<string | symbol, unknown>>(d3, {
    get(target, prop) {
      if (prop in target || typeof prop === "symbol") return target[prop];
      fail(new Error(`d3.${String(prop)} is not supported by the executor; rewrite the example without it or mark the fence \`browser\``));
      return () => {};
    },
  });
}

/** fetch with an on-disk cache so example data loads once per machine */
async function cachedFetch(url: string | URL | Request, init?: RequestInit): Promise<Response> {
  const key = createHash("sha256").update(String(url)).digest("hex");
  const file = path.join(CACHE_DIR, key);
  if (existsSync(file)) {
    const body = readFileSync(file);
    return new Response(body, { status: 200 });
  }
  const response = await fetch(url, init);
  if (!response.ok) return response;
  const buffer = Buffer.from(await response.arrayBuffer());
  mkdirSync(CACHE_DIR, { recursive: true });
  writeFileSync(file, buffer);
  return new Response(buffer, { status: 200 });
}

/** Small seeded PRNG so random examples are deterministic */
function mulberry32(seedString: string): () => number {
  let a = Number.parseInt(createHash("sha256").update(seedString).digest("hex").slice(0, 8), 16);
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

