import { z } from "astro/zod";
import { defineCollection } from "astro:content";
import { docsSchema } from "@astrojs/starlight/schema";
import { plotlyDocsLoader } from "./lib/docs-loader.ts";

const overviewPage = z.object({
  title: z.string(),
  thumbnail: z.string().nullable(),
  link: z.string(),
});

const childPage = z.object({
  title: z.string(),
  description: z.string(),
  summary: z.string().optional(),
  thumbnail: z.string().nullable(),
  link: z.string(),
  // Only the sections of a library's root page have these. A section without a page of its own links to its anchor.
  anchor: z.string().optional(),
  pageCount: z.number().optional(),
  pages: z.array(overviewPage).optional(),
});

export const collections = {
  docs: defineCollection({
    loader: plotlyDocsLoader(),
    schema: docsSchema({
      extend: z.object({
        // Optional because StarlightPage routes (home, libraries) validate against this schema too
        permalink: z.string().optional(),
        thumbnail: z.string().optional(),
        redirect_from: z.union([z.string(), z.array(z.string())]).optional(),
        added_in: z.string().optional(),
        status: z.enum(["current", "deprecated"]).optional(),
        superseded_by: z.string().optional(),
        children: z.array(z.string()).optional(),
        childPages: z.array(childPage).default([]),
        trail: z.array(z.object({ label: z.string(), link: z.string().nullable() })).default([]),
        hasFigures: z.boolean().default(false),
        sourceUrl: z.string().optional(),
        // A legacy page keeps its body in a file, which the page component reads when it renders
        legacyFile: z.string().optional(),
      }),
    }),
  }),
};
