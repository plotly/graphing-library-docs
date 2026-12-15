import { unified } from "@astrojs/markdown-remark";
import starlight from "@astrojs/starlight";
import { pluginLineNumbers } from "@expressive-code/plugin-line-numbers";
import { defineConfig } from "astro/config";
import starlightLlmsTxt from "starlight-llms-txt";
import starlightSidebarTopics from "starlight-sidebar-topics";
import { LEGACY_LIBRARIES, legacyRedirects } from "./lib/legacy.ts";
import { collectRedirects } from "./lib/markdown.ts";
import { REFERENCE_LANGUAGES, referenceNavigation, referenceRedirects } from "./lib/reference/pages.ts";
import { loadSchema } from "./lib/reference/schema.ts";
import type { ReferenceLanguage } from "./lib/reference/types.ts";
import remarkBase from "./lib/remark-base.ts";
import remarkExamples from "./lib/remark-examples.ts";
import { buildTopics, legacyTutorialGroup } from "./src/lib/sidebar.ts";

// The preview deploy serves from a subpath, so CI sets DOCS_SITE and DOCS_BASE. Production keeps the defaults.
const site = process.env.DOCS_SITE ?? "https://plotly.com";
const base = process.env.DOCS_BASE ?? "/";
const prefix = base.replace(/\/+$/, "");

// The figure reference comes from the plotly.js schema, so the sidebar needs it at config time
const schema = await loadSchema();
const referenceLanguages = Object.keys(REFERENCE_LANGUAGES) as ReferenceLanguage[];
const referenceGroups = Object.fromEntries(
  referenceLanguages.filter((language) => REFERENCE_LANGUAGES[language].topic).map((language) => [REFERENCE_LANGUAGES[language].library, referenceNavigation(language, schema)]),
);
// Legacy libraries share one sidebar tab. Each has its tutorials, and R, Julia, MATLAB and F# also have their reference.
const legacyGroups = LEGACY_LIBRARIES.flatMap((library) => {
  const reference = referenceLanguages.includes(library.key as ReferenceLanguage)
    ? [{ ...referenceNavigation(library.key as ReferenceLanguage, schema), label: `${library.name} figure reference` }]
    : [];
  return [legacyTutorialGroup(library), ...reference].filter((group) => group !== undefined);
});

export default defineConfig({
  site,
  base,
  trailingSlash: "always",
  build: { format: "directory" },
  // Astro applies the base to a redirect source but not to its destination
  redirects: Object.fromEntries(Object.entries({ ...collectRedirects(), ...referenceRedirects(), ...legacyRedirects() }).map(([from, to]) => [from, prefix + to])),
  markdown: {
    // Starlight depends on @astrojs/markdown-remark, so the unified processor is the supported path
    processor: unified({ remarkPlugins: [remarkExamples, [remarkBase, { base }]] }),
  },
  integrations: [
    starlight({
      title: "Plotly graphing libraries",
      // The same icon the Jekyll site and dash.plotly.com use
      favicon: "/favicon.ico",
      // The same wordmark files the Jekyll site uses, swapped by theme
      logo: {
        light: "./src/assets/plotly-logo-light.svg",
        dark: "./src/assets/plotly-logo-dark.svg",
        alt: "Plotly",
        replacesTitle: true,
      },
      description: "Interactive charts and maps for Python and JavaScript.",
      customCss: ["./src/styles/custom.css"],
      head: [
        { tag: "link", attrs: { rel: "preconnect", href: "https://fonts.googleapis.com" } },
        { tag: "link", attrs: { rel: "preconnect", href: "https://fonts.gstatic.com", crossorigin: true } },
        { tag: "link", attrs: { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" } },
      ],
      expressiveCode: {
        // Line numbers on every block, as on the current site
        plugins: [pluginLineNumbers()],
        defaultProps: { showLineNumbers: true },
        // Code blocks on the redesign's shared gray with 6px corners
        styleOverrides: { borderRadius: "6px", borderColor: "var(--sl-color-hairline)" },
        customizeTheme(theme) {
          const bg = theme.type === "dark" ? "#161a1d" : "#f7f7f7";
          const frames = (theme.styleOverrides.frames ??= {});
          frames.editorBackground = bg;
          frames.terminalBackground = bg;
          frames.editorActiveTabBackground = bg;
          return theme;
        },
      },
      components: {
        MarkdownContent: "./src/components/MarkdownContent.astro",
        PageTitle: "./src/components/PageTitle.astro",
        Sidebar: "./src/components/Sidebar.astro",
        MobileMenuFooter: "./src/components/MobileMenuFooter.astro",
        ThemeSelect: "./src/components/ThemeSelect.astro",
      },
      plugins: [
        // One sidebar topic per hosted library; the home and libraries pages have no topic
        starlightSidebarTopics(buildTopics(referenceGroups, legacyGroups), {
          // Page ids carry no base. The libraries page is also matched through its topic link, which a preview base breaks.
          exclude: ["/", "/libraries", "/libraries/", "/404"],
        }),
        starlightLlmsTxt(),
      ],
      lastUpdated: false,
      pagination: false,
    }),
  ],
});
