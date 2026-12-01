import type { PortfolioDocument, Section } from "@pf/schema";

/**
 * `preview` runs inside the editor (it may show editing affordances);
 * `export` is exactly what ships to users. There are deliberately no visual
 * differences in Phase 1.
 */
export type RenderMode = "preview" | "export";

export interface DocumentProps {
  doc: PortfolioDocument;
  mode?: RenderMode;
}

export interface SectionProps<T extends Section> {
  section: T;
  doc: PortfolioDocument;
  mode: RenderMode;
}
