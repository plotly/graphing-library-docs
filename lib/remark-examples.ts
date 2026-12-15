/**
 * Turn fenced examples into code plus a rendered figure.
 *
 * For an `artifact` fence the page holds an empty figure div that names the
 * figure's URL. `public/example-runtime.js` fetches the figure as the div nears
 * the screen and draws it with the page's single plotly.js. For a
 * `browser` fence the source itself runs in the page. A `text` fence stays a
 * code block. `hide_code` drops the code block and keeps the figure.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import type { Code, Html, Parent, PhrasingContent, Root, RootContent } from "mdast";
import type { VFile } from "vfile";
import { visit } from "unist-util-visit";
import { ARTIFACTS_DIR, CONTENT_DIR, modeFor, parseFenceInfo, plotlyJsVersion, slugify } from "./markdown.ts";

const JS_VERSION = plotlyJsVersion();

export default function remarkExamples() {
  return (tree: Root, file: VFile) => {
    const mdPath = file.path ?? file.history?.[0];
    if (!mdPath) return;
    const pageId = path.relative(CONTENT_DIR, mdPath).replace(/\\/g, "/").replace(/\.md$/, "");
    const artifactDir = path.join(ARTIFACTS_DIR, pageId);
    const seen = new Map<string, number>();
    let heading: string | null = null;
    let index = 0;
    const edits: { parent: Parent; node: Code; html: Html; hide: boolean }[] = [];

    visit(tree, (node, _index, parent) => {
      if (node.type === "heading") {
        heading = toText(node);
        return;
      }
      if (node.type !== "code" || !parent) return;
      index++;
      const { lang, attrs } = parseFenceInfo(`${node.lang ?? ""} ${node.meta ?? ""}`);
      const mode = modeFor(lang, attrs);
      // Slugs must match lib/markdown.ts exactly, so text fences count toward duplicate suffixes too
      const base = heading ? slugify(heading) : `example-${index}`;
      const count = (seen.get(base) ?? 0) + 1;
      seen.set(base, count);
      const slug = count === 1 ? base : `${base}-${count}`;
      if (mode === "text") return;
      const divId = `figure-${slug}`;
      const name = heading ?? slug;

      let figureHtml: string;
      if (mode === "browser") {
        // Quoted 'myDiv' becomes this figure's id. A bare myDiv relied on the browser exposing
        // element ids as globals, so it becomes a lookup of the same element.
        const code = node.value
          .replaceAll("'myDiv'", JSON.stringify(divId))
          .replaceAll('"myDiv"', JSON.stringify(divId))
          .replace(/\bmyDiv\b/g, `document.getElementById(${JSON.stringify(divId)})`);
        // Top-level functions are exposed on window so inline buttons in the page can call them
        const exposed = [...code.matchAll(/^function\s+([A-Za-z_$][\w$]*)\s*\(/gm)].map((m) => `window.${m[1]} = ${m[1]};`).join(" ");
        figureHtml = `<div class="figure" id="${divId}"></div>\n<script>(() => {\n${code}\n${exposed}\n})();</script>`;
      } else {
        const artifactPath = path.join(artifactDir, `${slug}.json`);
        if (!existsSync(artifactPath)) {
          figureHtml = `<div class="figure figure--missing">Missing artifact <code>${path.relative(process.cwd(), artifactPath)}</code>. Run <code>npm run examples:accept</code>.</div>`;
        } else {
          const artifact = JSON.parse(readFileSync(artifactPath, "utf8"));
          const added = artifact.meta?.example?.added_in;
          const badge = added ? `<span class="badge">Added in plotly.js ${added}</span>` : "";
          // The runtime resolves the URL against its own location, so the page needs no base path
          const src = `figures/${pageId}/${slug}.json`;
          // Reserve the figure's height, so the page does not move when the figure draws
          const height = artifact.layout?.height;
          const style = typeof height === "number" ? ` style="min-height: ${height}px"` : "";
          figureHtml = `${badge}<div class="figure" id="${divId}" data-src="${src}"${style}></div>`;
        }
      }
      // CodePen runs JavaScript, so a Python example has no button
      const codepen = lang === "javascript" ? codepenForm(name, node.value) : "";
      // not-content keeps Starlight's content styles, such as its rules for every svg, out of the figure
      const html: Html = { type: "html", value: `<div class="example not-content" data-mode="${mode}">${codepen}${figureHtml}</div>` };
      edits.push({ parent, node, html, hide: Boolean(attrs.hide_code) });
    });

    // Apply after the walk so indices stay valid
    for (const { parent, node, html, hide } of edits) {
      const at = parent.children.indexOf(node);
      if (hide) parent.children.splice(at, 1, html);
      else parent.children.splice(at + 1, 0, html);
    }
  };
}

function toText(node: RootContent | PhrasingContent): string {
  if ("value" in node) return node.value;
  return ("children" in node ? node.children : []).map(toText).join("");
}

function codepenForm(name: string, code: string): string {
  const d3 = /\bd3\./.test(code) ? "\n\t<script src='https://cdnjs.cloudflare.com/ajax/libs/d3/3.5.17/d3.min.js'></script>" : "";
  const payload = {
    title: `Plotly.js ${name}`,
    html: `<head>\n\t<!-- Load plotly.js into the DOM -->\n\t<script src='https://cdn.plot.ly/plotly-${JS_VERSION}.min.js'></script>${d3}\n</head>\n\n<body>\n\t<div id='myDiv'><!-- Plotly chart will be drawn inside this DIV --></div>\n</body>`,
    js: code,
  };
  const value = JSON.stringify(payload).replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
  return `<form class="codepen" action="https://codepen.io/pen/define" method="POST" target="_blank"><input type="hidden" name="data" value="${value}"><button type="submit">Try it on CodePen</button></form>`;
}
