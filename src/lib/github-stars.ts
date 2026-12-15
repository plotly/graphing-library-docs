/**
 * Star counts for the hosted libraries, fetched once per build.
 *
 * The count is baked into the HTML, so it is as fresh as the last build and
 * costs the reader nothing. A failed or rate-limited request leaves the
 * count out and the GitHub link still renders. Set `GITHUB_TOKEN` in CI to
 * lift the unauthenticated limit of 60 requests an hour.
 */
// Imported as JSON rather than through lib/markdown.ts: this module is bundled for prerendering,
// where a path derived from import.meta.url no longer points at the repository
import registryJson from "../../registry.json";
import type { Library, Registry } from "../../lib/types.ts";

const registry = registryJson as Registry;
const cache = new Map<string, Promise<number | null>>();

/** Star count for a GitHub repository URL, or null when unavailable */
export function starsFor(repoUrl: string): Promise<number | null> {
  const cached = cache.get(repoUrl) ?? fetchStars(repoUrl);
  cache.set(repoUrl, cached);
  return cached;
}

async function fetchStars(repoUrl: string): Promise<number | null> {
  const match = String(repoUrl).match(/github\.com\/([^/]+\/[^/]+)/);
  if (!match) return null;
  const headers: Record<string, string> = { Accept: "application/vnd.github+json", "User-Agent": "plotly-docs-build" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  try {
    const response = await fetch(`https://api.github.com/repos/${match[1]}`, { headers, signal: AbortSignal.timeout(5000) });
    if (!response.ok) {
      console.warn(`[stars] ${match[1]}: HTTP ${response.status}; the count is left out`);
      return null;
    }
    return ((await response.json()) as { stargazers_count?: number }).stargazers_count ?? null;
  } catch (error) {
    console.warn(`[stars] ${match[1]}: ${error instanceof Error ? error.message : String(error)}; the count is left out`);
    return null;
  }
}

/** "17.9k" style formatting, as on the Dash redesign */
export function formatStars(count: number | null | undefined): string | null {
  if (count == null) return null;
  return count >= 1000 ? `${(count / 1000).toFixed(1).replace(/\.0$/, "")}k` : String(count);
}

/** The hosted library whose URL prefix matches a page id, else the first hosted library */
export function libraryForPage(pageId: string): (Library & { repo: string }) | null {
  const libs = Object.values(registry.libraries).filter((l): l is Library & { repo: string } => l.status === "hosted" && Boolean(l.repo));
  return libs.find((l) => pageId === l.path || String(pageId).startsWith(`${l.path}/`)) ?? libs[0] ?? null;
}
