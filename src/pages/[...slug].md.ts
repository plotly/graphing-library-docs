import type { APIRoute } from "astro";
import { getCollection } from "astro:content";

// Markdown mirror of every page, next to the HTML page
export async function getStaticPaths() {
  const pages = await getCollection("docs");
  // A legacy page has no markdown source
  return pages.filter((page) => !page.data.legacyFile).map((page) => ({ params: { slug: page.id }, props: { page } }));
}

export const GET: APIRoute = ({ props }) => {
  const { page } = props;
  const text = `# ${page.data.title}\n\n${page.data.description ?? ""}\n\n${page.body ?? ""}`;
  return new Response(text, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
};
