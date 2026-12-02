import { newId } from "./id";
import { DOCUMENT_VERSION, PortfolioDocument } from "./document";
import { SectionSchema, type Section, type SectionType } from "./sections";
import { PALETTES } from "./theme";

/**
 * Builds a section of the given type, pre-filled with content that reads well
 * out of the box. Everything runs through `SectionSchema.parse`, so schema
 * defaults are always applied and the object is guaranteed valid.
 */
export function createSection(type: SectionType): Section {
  const base = { id: newId(), type };

  switch (type) {
    case "hero":
      return SectionSchema.parse({
        ...base,
        layout: "split-left",
        content: {
          eyebrow: "Available for work",
          headline: "Your name, and what you build.",
          subhead:
            "A short sentence about the problems you solve and the teams you like working with.",
          ctas: [{ label: "See projects", href: "#projects" }],
          background: "gradient",
        },
      });

    case "about":
      return SectionSchema.parse({
        ...base,
        layout: "split",
        content: {
          heading: "About",
          body: "Write two or three short paragraphs here. **Bold** works, so do *italics*, [links](https://example.com) and dash lists.",
          highlights: ["Based in your city", "5+ years shipping products", "Open to remote"],
        },
      });

    case "projects":
      return SectionSchema.parse({
        ...base,
        layout: "grid-2",
        content: {
          heading: "Selected work",
          items: [
            {
              title: "Project one",
              description: "What it does, who it was for, and what changed because of it.",
              tags: ["TypeScript", "Product"],
              links: [{ label: "View live", href: "https://example.com" }],
            },
            {
              title: "Project two",
              description: "A second project with a short, specific description.",
              tags: ["Design", "Web"],
            },
          ],
        },
      });

    case "skills":
      return SectionSchema.parse({
        ...base,
        layout: "chips",
        content: {
          heading: "Skills",
          groups: [
            { label: "Languages", items: ["TypeScript", "SQL", "Python"] },
            { label: "Tools", items: ["React", "Next.js", "Figma"] },
          ],
        },
      });

    case "experience":
      return SectionSchema.parse({
        ...base,
        layout: "timeline",
        content: {
          heading: "Experience",
          items: [
            {
              role: "Role title",
              org: "Company",
              start: "2022",
              end: "Present",
              bullets: ["One concrete outcome per bullet.", "Numbers help."],
            },
          ],
        },
      });

    case "contact":
      return SectionSchema.parse({
        ...base,
        layout: "centered",
        content: {
          heading: "Let's work together",
          blurb: "The best way to reach me is email.",
          email: "you@example.com",
          socials: [
            { label: "GitHub", url: "https://github.com/your-handle" },
            { label: "LinkedIn", url: "https://linkedin.com/in/your-handle" },
          ],
        },
      });

    case "poster":
      return SectionSchema.parse({
        ...base,
        layout: "canvas",
        content: {
          aspect: "16/9",
          background: "gradient",
          elements: [
            { id: newId(), kind: "text", x: 8, y: 22, w: 60, h: 30, fontSize: 5, bold: true, text: "Your headline here." },
            { id: newId(), kind: "text", x: 8, y: 58, w: 46, h: 14, fontSize: 2, text: "A poster section — drag anything anywhere." },
            { id: newId(), kind: "button", x: 8, y: 76, w: 22, h: 12, text: "See more", href: "#projects" },
          ],
        },
      });
  }
}

export interface CreateDocumentOptions {
  name?: string;
  role?: string;
  email?: string;
  /** Palette preset id from PALETTES. Defaults to "midnight". */
  palette?: string;
}

/**
 * A complete, valid starter document. This is what "New portfolio" uses before
 * the template picker lands (Phase 7).
 */
export function createEmptyDocument(options: CreateDocumentOptions = {}): PortfolioDocument {
  const palette = PALETTES.find((entry) => entry.id === options.palette) ?? PALETTES[0]!;
  const name = options.name ?? "Your Name";
  const role = options.role ?? "Designer & Developer";

  return PortfolioDocument.parse({
    version: DOCUMENT_VERSION,
    meta: {
      name,
      role,
      tagline: "",
      email: options.email,
      socials: [],
      seo: {
        title: `${name} — ${role}`,
        description: `Portfolio of ${name}, ${role}.`,
      },
    },
    theme: {
      mode: palette.mode,
      colors: palette.colors,
      fonts: {
        display: "inter",
        body: "inter",
        mono: "jetbrains",
      },
      radius: 12,
      space: "normal",
      maxWidth: 1120,
      headingScale: 1,
    },
    sections: [
      createSection("hero"),
      createSection("about"),
      createSection("projects"),
      createSection("contact"),
    ],
  });
}
