import { z } from "zod";
import { HeroSectionSchema, HERO_LAYOUTS } from "./hero";
import { AboutSectionSchema, ABOUT_LAYOUTS } from "./about";
import { ProjectsSectionSchema, PROJECTS_LAYOUTS } from "./projects";
import { SkillsSectionSchema, SKILLS_LAYOUTS } from "./skills";
import { ExperienceSectionSchema, EXPERIENCE_LAYOUTS } from "./experience";
import { ContactSectionSchema, CONTACT_LAYOUTS } from "./contact";
import { PosterSectionSchema, POSTER_LAYOUTS } from "./poster";

export const SectionSchema = z.discriminatedUnion("type", [
  HeroSectionSchema,
  AboutSectionSchema,
  ProjectsSectionSchema,
  SkillsSectionSchema,
  ExperienceSectionSchema,
  ContactSectionSchema,
  PosterSectionSchema,
]);

export type Section = z.infer<typeof SectionSchema>;

export const SECTION_LAYOUTS = {
  hero: HERO_LAYOUTS,
  about: ABOUT_LAYOUTS,
  projects: PROJECTS_LAYOUTS,
  skills: SKILLS_LAYOUTS,
  experience: EXPERIENCE_LAYOUTS,
  contact: CONTACT_LAYOUTS,
  poster: POSTER_LAYOUTS,
} as const;

export * from "./common";
export * from "./poster";
export * from "./hero";
export * from "./about";
export * from "./projects";
export * from "./skills";
export * from "./experience";
export * from "./contact";
