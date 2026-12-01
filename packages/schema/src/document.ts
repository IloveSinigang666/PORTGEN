import { z } from "zod";
import { MetaSchema } from "./meta";
import { ThemeSchema } from "./theme";
import { MotionDefaultsSchema } from "./motion";
import { IntroSchema, INTRO_DEFAULT } from "./intro";
import { EffectsSchema, EFFECTS_DEFAULT } from "./effects";
import { SectionSchema } from "./sections";

export const DOCUMENT_VERSION = 1;

export const PortfolioDocument = z.object({
  version: z.literal(DOCUMENT_VERSION),
  meta: MetaSchema,
  theme: ThemeSchema,
  motion: MotionDefaultsSchema.default(MotionDefaultsSchema.parse({})),
  intro: IntroSchema.default(INTRO_DEFAULT),
  effects: EffectsSchema.default(EFFECTS_DEFAULT),
  /** Soft cap (plan §19, risk 5): 40 sections keeps the editor and exports sane. */
  sections: z.array(SectionSchema).min(1).max(40),
});

export type PortfolioDocument = z.infer<typeof PortfolioDocument>;
export type PortfolioDocumentInput = z.input<typeof PortfolioDocument>;
