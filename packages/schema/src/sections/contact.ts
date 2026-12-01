import { z } from "zod";
import { SectionBase, SocialSchema } from "./common";

export const CONTACT_LAYOUTS = ["centered", "split"] as const;

export const ContactContentSchema = z.object({
  heading: z.string().max(80).default("Get in touch"),
  blurb: z.string().max(400).default(""),
  email: z.string().max(320).default(""),
  socials: z.array(SocialSchema).max(8).default([]),
  /** Whether to render a mailto form in the exported page. */
  showForm: z.boolean().default(false),
});

export const ContactSectionSchema = z.object({
  ...SectionBase,
  type: z.literal("contact"),
  layout: z.enum(CONTACT_LAYOUTS).default("centered"),
  content: ContactContentSchema,
});

export type ContactSection = z.infer<typeof ContactSectionSchema>;
export type ContactContent = z.infer<typeof ContactContentSchema>;
