/**
 * Build the sidebar topics from the content itself.
 *
 * Each hosted library is a topic for the starlight-sidebar-topics plugin:
 * a tab at the top of the sidebar with that library's sections below it.
 * A library's root page lists its sections in `children`, and each section
 * lists its pages. That is the only ordering information, so the topics
 * are generated from it at config time rather than kept in a second place.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import type { StarlightSidebarTopicsUserConfig } from "starlight-sidebar-topics";
import { CONTENT_DIR, parseFrontMatter, permalinkUrl, readRegistry, requiredField } from "../../lib/markdown.ts";
import { LEGACY_LIBRARIES, LEGACY_OVERVIEW_PATH, legacyLandingPath, legacySections, readLegacyPages, type LegacyLibrary } from "../../lib/legacy.ts";
import type { NavGroup, NavLink } from "../../lib/reference/pages.ts";
import type { PageData } from "../../lib/types.ts";

interface PageFile {
  file: string;
  data: PageData;
}

function readPage(file: string): PageFile {
  const { data } = parseFrontMatter(readFileSync(file, "utf8"));
  return { file, data };
}

function childrenOf(page: PageFile): PageFile[] {
  const dir = path.dirname(page.file);
  return (page.data.children ?? []).map((child) => readPage(path.join(dir, `${child}.md`)));
}

/**
 * The sidebar entries for the tutorials of one legacy library: its landing page, then one collapsed group for each section.
 *
 * @returns The entries, or an empty list before the library has been imported
 */
function legacyTutorialItems(library: LegacyLibrary): (NavGroup | NavLink)[] {
  const pages = readLegacyPages(library.key);
  if (!pages.length) return [];
  return [
    { label: "Overview", link: legacyLandingPath(library.key) },
    ...legacySections(pages).map((section) => ({
      label: section.label,
      collapsed: true,
      items: section.pages.map((page) => ({ label: page.name, link: page.permalink })),
    })),
  ];
}

/** Link of the first page in a group, which the topic tab opens */
function firstLink(group: NavGroup): string {
  for (const entry of group.items) {
    // A link to another site cannot be the page that a tab opens
    if ("link" in entry) {
      if (entry.link.startsWith("/")) return entry.link;
      continue;
    }
    const nested = firstLink(entry);
    if (nested !== "/") return nested;
  }
  return "/";
}

/** Lowercase a section name for "All ..." but keep words with a digit, such as `3D`, as written */
const lowercaseWords = (text: string): string =>
  text
    .split(" ")
    .map((word) => (/\d/.test(word) ? word : word.toLowerCase()))
    .join(" ");

/** Link attribute that marks the topic of a legacy library. The sidebar shows no tab for such a topic. */
export const LEGACY_TOPIC_ATTRIBUTE = "data-legacy";

/** Label of the tab that opens the libraries page */
const LIBRARIES_TOPIC_LABEL = "All libraries";

/** Label of the tab that opens the list of legacy libraries. The tab is current on every legacy page. */
export const LEGACY_LIBRARIES_TOPIC_LABEL = "Legacy libraries";

const urlOf = (page: PageFile): string => permalinkUrl(requiredField(page.data, "permalink", page.file));
const nameOf = (page: PageFile): string => requiredField(page.data, "name", page.file);

/**
 * Topics for every hosted library with content, in registry order, plus the legacy libraries and the libraries page.
 *
 * @param reference - Figure reference group for each library, keyed by registry name. The group closes the
 * library's sidebar. A library with a reference group and no content yet gets a topic that holds only the group.
 * @param legacyReference - Figure reference group for each legacy library that has one, keyed by registry name. Each
 * legacy library gets a topic with its tutorials and this group. A legacy topic carries `LEGACY_TOPIC_ATTRIBUTE`.
 */
export function buildTopics(reference: Record<string, NavGroup> = {}, legacyReference: Record<string, NavGroup> = {}): StarlightSidebarTopicsUserConfig {
  const registry = readRegistry();
  const topics: StarlightSidebarTopicsUserConfig = [];
  for (const [key, lib] of Object.entries(registry.libraries)) {
    if (lib.status !== "hosted" || !lib.content) continue;
    const group = reference[key];
    const rootFile = path.join(CONTENT_DIR, path.relative("content", lib.content), "index.md");
    let root: PageFile;
    try {
      root = readPage(rootFile);
    } catch {
      // Hosted in the registry but not migrated yet. Its reference pages can still have a topic.
      if (group) topics.push({ id: key, label: lib.name, link: firstLink(group), items: [group] });
      continue;
    }
    topics.push({
      id: key,
      label: lib.name,
      link: urlOf(root),
      items: [
        { label: "Overview", link: urlOf(root) },
        ...childrenOf(root).map((section) => ({
          label: nameOf(section),
          // Starlight still opens the section that holds the current page
          collapsed: true,
          items: [
            { label: `All ${lowercaseWords(nameOf(section))}`, link: urlOf(section) },
            ...childrenOf(section).map((page) => ({ label: nameOf(page), link: urlOf(page) })),
          ],
        })),
        ...(group ? [group] : []),
      ],
    });
  }
  for (const library of LEGACY_LIBRARIES) {
    const group = legacyReference[library.key];
    const items = [...legacyTutorialItems(library), ...(group ? [{ ...group, label: "Figure reference" }] : [])];
    if (!items.length) continue;
    topics.push({
      id: `legacy-${library.key}`,
      label: library.name,
      link: firstLink({ label: library.name, items }),
      items,
      attrs: { [LEGACY_TOPIC_ATTRIBUTE]: "" },
    });
  }
  // A topic with a link and no items skips the plugin's base handling, so the link carries the base itself
  const base = (process.env.DOCS_BASE ?? "/").replace(/\/+$/, "");
  topics.push({ label: LEGACY_LIBRARIES_TOPIC_LABEL, link: `${base}${LEGACY_OVERVIEW_PATH}` });
  topics.push({ label: LIBRARIES_TOPIC_LABEL, link: `${base}/libraries/` });
  return topics;
}
