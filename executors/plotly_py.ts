/**
 * Executor for plotly.py examples.
 *
 * Runs an example in a Python process from the locked environment in `executors/python/`, and captures the
 * figure that the example shows. One long-lived daemon imports plotly, pandas and numpy once. It forks a fresh
 * child for each example, so examples cannot affect each other. `random` and `numpy.random` are seeded from the
 * seed the caller passes, which is the example's page and name, and downloads are cached under `.cache/python-http`.
 *
 * A Python page is a notebook, so the caller passes the earlier fences of the page as `setup`, one string for each
 * fence. They run first, in one namespace, and the figures they show are ignored. A fence that fails is skipped.
 *
 * An artifact holds one figure. The runner rejects an example that shows none or more than one, and tells the
 * author to end the example with `fig.show()` or to split it. A bare `fig` as the last line counts as showing
 * the figure, as it does in a notebook.
 *
 * Needs `uv` on the path. The first run creates the environment from `executors/python/uv.lock`.
 *
 * `EXAMPLES_TIMEOUT_MS` caps one example (default 60000).
 */
import { spawn, type ChildProcess } from "node:child_process";
import path from "node:path";
import { createInterface } from "node:readline";
import { POC_ROOT } from "../lib/markdown.ts";
import type { Figure } from "../lib/types.ts";

const TIMEOUT_S = Number(process.env.EXAMPLES_TIMEOUT_MS ?? 60_000) / 1000;
const PROJECT = path.join(POC_ROOT, "executors", "python");

export const name = "plotly_py-python";
export const languages = ["python"];

interface Reply {
  id?: number;
  ready?: boolean;
  python?: string;
  plotly?: string;
  ok?: boolean;
  figure?: Figure;
  error?: string;
}

let daemon: { child: ChildProcess; ready: Promise<void> } | undefined;
const pending = new Map<number, { resolve: (figure: Figure) => void; reject: (error: Error) => void }>();
let versions: Record<string, unknown> = {};
let nextId = 1;

/** An example that runs but never shows a figure, such as one that displays a table */
export class NoFigureError extends Error {}

/** Runtime details worth recording with the artifact. Known after the first example has run. */
export function runtime(): Record<string, unknown> {
  return versions;
}

/** Run one example and return the captured figure */
export async function run(code: string, { seed, setup }: { seed: string; setup?: string[] }): Promise<Figure> {
  const { child, ready } = start();
  await ready;
  const id = nextId++;
  return new Promise<Figure>((resolve, reject) => {
    // The runner has its own alarm. This timer covers a daemon that stops answering.
    const timer = setTimeout(() => {
      pending.delete(id);
      child.kill();
      daemon = undefined;
      reject(new Error(`the Python runner did not answer within ${TIMEOUT_S + 15}s`));
    }, (TIMEOUT_S + 15) * 1000);
    pending.set(id, {
      resolve: (figure) => (clearTimeout(timer), resolve(figure)),
      reject: (error) => (clearTimeout(timer), reject(error)),
    });
    child.stdin!.write(JSON.stringify({ id, code, setup: setup ?? [], seed, timeout: TIMEOUT_S }) + "\n");
  });
}

/** Stop the daemon, so the Node process can exit */
export async function close(): Promise<void> {
  if (!daemon) return;
  const { child } = daemon;
  daemon = undefined;
  await new Promise<void>((resolve) => {
    child.once("exit", () => resolve());
    child.stdin!.end();
  });
}

function start() {
  if (daemon) return daemon;
  const child = spawn("uv", ["run", "--frozen", "--project", PROJECT, "python", path.join(PROJECT, "runner.py")], {
    stdio: ["pipe", "pipe", "inherit"],
    env: { ...process.env, PLOTLY_EXAMPLES_CACHE: path.join(POC_ROOT, ".cache", "python-http") },
  });
  const ready = new Promise<void>((resolve, reject) => {
    child.once("error", (error) => reject(new Error(`could not start the Python runner with uv: ${error.message}. Install uv from https://docs.astral.sh/uv/`)));
    child.once("exit", (code) => {
      for (const { reject: fail } of pending.values()) fail(new Error(`the Python runner exited with code ${code}`));
      pending.clear();
      reject(new Error(`the Python runner exited with code ${code} before it was ready`));
    });
    createInterface({ input: child.stdout! }).on("line", (line) => {
      const reply = JSON.parse(line) as Reply;
      if (reply.ready) {
        versions = { python: reply.python, plotly: reply.plotly };
        resolve();
        return;
      }
      const waiting = pending.get(reply.id ?? -1);
      if (!waiting) return;
      pending.delete(reply.id!);
      if (reply.ok && reply.figure) waiting.resolve(reply.figure);
      else if (reply.error?.includes("never shows a figure")) waiting.reject(new NoFigureError(reply.error));
      else waiting.reject(new Error(reply.error ?? "the Python runner failed"));
    });
  });
  // A failed start must not become an unhandled rejection before the first example awaits it
  ready.catch(() => {});
  process.once("exit", () => child.kill());
  daemon = { child, ready };
  return daemon;
}
