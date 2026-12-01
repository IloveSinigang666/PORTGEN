import { z } from "zod";
import { HrefSchema, ImageUrlSchema, SectionBase } from "./common";

export const PROJECTS_LAYOUTS = ["grid-3", "grid-2", "list", "bento", "masonry"] as const;

export const ProjectItemSchema = z.object({
  title: z.string().max(120),
  description: z.string().max(400).default(""),
  image: ImageUrlSchema.optional(),
  tags: z.array(z.string().max(32)).max(8).default([]),
  links: z
    .array(z.object({ label: z.string().max(40), href: HrefSchema }))
    .max(4)
    .default([]),
  featured: z.boolean().default(false),
});

export const ProjectsContentSchema = z.object({
  heading: z.string().max(80).default("Projects"),
  items: z.array(ProjectItemSchema).max(24).default([]),
});

export const ProjectsSectionSchema = z.object({
  ...SectionBase,
  type: z.literal("projects"),
  layout: z.enum(PROJECTS_LAYOUTS).default("grid-2"),
  content: ProjectsContentSchema,
});

export type ProjectsSection = z.infer<typeof ProjectsSectionSchema>;
export type ProjectsContent = z.infer<typeof ProjectsContentSchema>;
export type ProjectItem = z.infer<typeof ProjectItemSchema>;
