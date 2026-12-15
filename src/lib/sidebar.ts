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
import { LEGACY_LIBRARIES, SECTION_LABELS, SECTION_ORDER, legacyLandingPath, readLegacyPages, type LegacyLibrary } from "../../lib/legacy.ts";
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
 * The sidebar group for the tutorials of one legacy library, with one collapsed group for each section.
 *
 * @returns The group, or `undefined` before the library has been imported
 */
export function legacyTutorialGroup(library: LegacyLibrary): NavGroup | undefined {
  const pages = readLegacyPages(library.key);
  if (!pages.length) return undefined;
  const sections = [...new Set(pages.map((page) => page.section))].sort((a, b) => (SECTION_ORDER.indexOf(a) + 1 || 99) - (SECTION_ORDER.indexOf(b) + 1 || 99));
  return {
    label: `${library.name} tutorials`,
    collapsed: true,
    items: [
      { label: "All tutorials", link: legacyLandingPath(library.key) },
      ...sections.map((section) => ({
        label: SECTION_LABELS[section] ?? section,
        collapsed: true,
        items: pages.filter((page) => page.section === section).map((page) => ({ label: page.name, link: page.permalink })),
      })),
    ],
  };
}

export { LEGACY_LIBRARIES };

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

const urlOf = (page: PageFile): string => permalinkUrl(requiredField(page.data, "permalink", page.file));
const nameOf = (page: PageFile): string => requiredField(page.data, "name", page.file);

/**
 * Topics for every hosted library with content, in registry order, plus the libraries page.
 *
 * @param reference - Figure reference group for each library, keyed by registry name. The group closes the
 * library's sidebar. A library with a reference group and no content yet gets a topic that holds only the group.
 * @param legacy - Entries for the legacy libraries, such as links to their tutorials and their reference groups. They share one "Legacy libraries" topic.
 */
export function buildTopics(reference: Record<string, NavGroup> = {}, legacy: (NavGroup | NavLink)[] = []): StarlightSidebarTopicsUserConfig {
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
          collapsed: false,
          items: [
            { label: `All ${lowercaseWords(nameOf(section))}`, link: urlOf(section) },
            ...childrenOf(section).map((page) => ({ label: nameOf(page), link: urlOf(page) })),
          ],
        })),
        ...(group ? [group] : []),
      ],
    });
  }
  if (legacy.length) topics.push({ id: "legacy", label: "Legacy libraries", link: firstLink({ label: "Legacy libraries", items: legacy }), items: legacy });
  // A topic with a link and no items skips the plugin's base handling, so the link carries the base itself
  const base = (process.env.DOCS_BASE ?? "/").replace(/\/+$/, "");
  topics.push({ label: "All libraries", link: `${base}/libraries/` });
  return topics;
}
