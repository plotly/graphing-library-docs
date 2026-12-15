/**
 * Prefix a root-absolute path with the site's base path.
 *
 * Astro does not rewrite hrefs that components build by hand. With the default base `/`,
 * the path comes back unchanged. External URLs and paths that already carry the base pass through.
 *
 * @param url - Path such as `/javascript/bar-charts/`
 * @returns The path with the base in front
 */
export function withBase(url: string): string {
  const prefix = import.meta.env.BASE_URL.replace(/\/+$/, "");
  if (!/^\/(?!\/)/.test(url) || url.startsWith(`${prefix}/`)) return url;
  return prefix + url;
}
