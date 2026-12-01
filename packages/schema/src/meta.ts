import { z } from "zod";
import { ImageUrlSchema, SocialSchema } from "./sections/common";

export const MetaSchema = z.object({
  name: z.string().max(80).default(""),
  role: z.string().max(120).default(""),
  tagline: z.string().max(240).default(""),
  location: z.string().max(120).optional(),
  email: z.string().max(320).optional(),
  avatar: ImageUrlSchema.optional(),
  socials: z.array(SocialSchema).max(8).default([]),
  seo: z
    .object({
      title: z.string().max(70).default(""),
      description: z.string().max(160).default(""),
    })
    .default({ title: "", description: "" }),
  favicon: z.enum(["auto", "initial", "emoji"]).default("initial"),
});

export type Meta = z.infer<typeof MetaSchema>;
