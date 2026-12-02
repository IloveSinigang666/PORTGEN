import type { Section } from "@pf/schema";
import { About } from "./sections/About";
import { Contact } from "./sections/Contact";
import { Experience } from "./sections/Experience";
import { Hero } from "./sections/Hero";
import { Poster } from "./sections/Poster";
import { Projects } from "./sections/Projects";
import { Skills } from "./sections/Skills";
import type { SectionProps } from "./types";

export function SectionSwitch({ section, doc, mode }: SectionProps<Section>) {
  switch (section.type) {
    case "hero":
      return <Hero section={section} doc={doc} mode={mode} />;
    case "about":
      return <About section={section} doc={doc} mode={mode} />;
    case "projects":
      return <Projects section={section} doc={doc} mode={mode} />;
    case "skills":
      return <Skills section={section} doc={doc} mode={mode} />;
    case "experience":
      return <Experience section={section} doc={doc} mode={mode} />;
    case "contact":
      return <Contact section={section} doc={doc} mode={mode} />;
    case "poster":
      return <Poster section={section} doc={doc} mode={mode} />;
    // Schema validation makes this unreachable; the assertion keeps the
    // switch exhaustive when a new section type is added.
    default: {
      const exhaustive: never = section;
      void exhaustive;
      return null;
    }
  }
}
