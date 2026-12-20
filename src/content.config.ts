import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";
import config from "@/config";
import { normalizeContentDate } from "./utils/content-date.mjs";
import { contentId, contentPatterns } from "./utils/content-paths.mjs";

const contentDate = z.preprocess(normalizeContentDate, z.date());
const generateId = ({ entry }: { entry: string }) => contentId(entry);

export const BLOG_PATH = "src/content/notes";

const posts = defineCollection({
  loader: glob({
    pattern: contentPatterns,
    base: `./${BLOG_PATH}`,
    generateId,
  }),
  schema: ({ image }) =>
    z.object({
      author: z.string().default(config.site.author),
      pubDatetime: contentDate,
      modDatetime: contentDate.optional().nullable(),
      title: z.string(),
      featured: z.boolean().optional(),
      publish: z.boolean().default(false),
      draft: z.boolean().default(false),
      tags: z.array(z.string()).default(["others"]),
      ogImage: image().or(z.string()).optional(),
      description: z.string(),
      canonicalURL: z.string().optional(),
      hideEditPost: z.boolean().optional(),
      timezone: z.string().optional(),
    }),
});

const projects = defineCollection({
  loader: glob({
    pattern: contentPatterns,
    base: "./src/content/projects",
    generateId,
  }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    summary: z.string().optional(),
    summaryOnly: z.boolean().default(false),
    statusLabel: z.string().min(1).optional(),
    detailIntro: z.string().optional(),
    responsibility: z.string().optional(),
    pubDatetime: contentDate,
    modDatetime: contentDate.optional().nullable(),
    featured: z.boolean().default(false),
    publish: z.boolean().default(false),
    draft: z.boolean().default(false),
    status: z
      .enum(["研究中", "学习中", "进行中", "已完成", "持续维护"])
      .default("进行中"),
    kind: z
      .enum(["研究课题", "工程项目", "课程实践", "个人项目"])
      .default("个人项目"),
    stack: z.array(z.string()).default([]),
    role: z.string().optional(),
    period: z.string().optional(),
    relatedNote: z.string().optional(),
    relatedNoteAnchor: z.string().min(1).optional(),
    relatedNoteLabel: z.string().min(1).optional(),
    relatedNotes: z
      .array(
        z.object({
          id: z.string().min(1),
          label: z.string().min(1),
          anchor: z.string().min(1).optional(),
        })
      )
      .optional(),
    benchmark: z
      .union([
        z.object({
          scene: z.string().min(1),
          psnr: z.number().positive(),
          trainingHours: z.number().positive().optional(),
        }),
        z.object({
          platform: z.string().min(1),
          fps: z.number().positive(),
          area: z.number().positive().optional(),
        }),
      ])
      .optional(),
    includeInCV: z.boolean().default(false),
    highlights: z
      .array(
        z.union([z.string(), z.object({ label: z.string(), text: z.string() })])
      )
      .default([]),
    cover: z.string().startsWith("/").optional(),
    coverAlt: z.string().optional(),
    github: z.url().optional(),
    demo: z.url().optional(),
    videos: z
      .array(
        z.object({
          title: z.string().min(1),
          src: z.string().regex(/^\/videos\/[a-z0-9-]+\.mp4$/),
          duration: z.string().regex(/^\d+:[0-5]\d$/),
          id: z
            .string()
            .regex(/^[a-z][a-z0-9-]*$/)
            .optional(),
          group: z.string().min(1).optional(),
          poster: z.string().startsWith("/images/").optional(),
          shortcut: z.string().min(1).optional(),
        })
      )
      .default([]),
    order: z.number().int().default(0),
  }),
});

const pages = defineCollection({
  loader: glob({
    pattern: contentPatterns,
    base: "./src/content/pages",
    generateId,
  }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    ogImage: z.string().optional(),
    canonicalURL: z.string().optional(),
  }),
});

export const collections = { posts, pages, projects };
