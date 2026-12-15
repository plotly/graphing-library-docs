/**
 * Prefix root-absolute URLs in page content with the site's base path.
 *
 * The preview deploy serves the site from a subpath such as `/graphing-library-docs/`.
 * Astro does not rewrite links that authors write in Markdown, so this plugin does.
 * With the default base `/`, the plugin changes nothing.
 *
 * @param options.base - Base path from the Astro config, with or without a trailing slash
 */
import type { Root } from "mdast";
import { visit } from "unist-util-visit";

export default function remarkBase({ base = "/" }: { base?: string } = {}) {
  const prefix = base.replace(/\/+$/, "");
  // A URL that starts with one slash is root-absolute. Two slashes make a protocol-relative URL.
  const rewrite = (url: string): string => (/^\/(?!\/)/.test(url) && !url.startsWith(`${prefix}/`) ? prefix + url : url);
  return (tree: Root) => {
    if (!prefix) return;
    visit(tree, (node) => {
      if (node.type === "link" || node.type === "image" || node.type === "definition") node.url = rewrite(node.url);
      // Raw HTML in a page, for example the `example-controls` paragraphs and inline images
      if (node.type === "html") node.value = node.value.replace(/\b(href|src)="(\/(?!\/)[^"]*)"/g, (_match: string, attr: string, url: string) => `${attr}="${rewrite(url)}"`);
    });
  };
}
