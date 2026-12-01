import type { AboutSection } from "@pf/schema";
import { renderMarkdown } from "../markdown";
import { motionSlotProps } from "../motion/attrs";
import type { SectionProps } from "../types";

export function About({ section, doc }: SectionProps<AboutSection>) {
  const { content, layout } = section;
  const motion = (slot: string) => motionSlotProps(section, slot, doc);
  const body = renderMarkdown(content.body);

  return (
    <section
      className={`pf-section pf-section--about pf-about pf-about--${layout}`}
      data-pf-section-id={section.id}
    >
      <div className="pf-container pf-about__inner">
        {content.image ? (
          <div {...motion("image")}>
            <img className="pf-about__image" src={content.image} alt="" loading="lazy" />
          </div>
        ) : null}

        <div>
          <h2 className="pf-heading" {...motion("heading")}>
            {content.heading}
          </h2>

          <div className="pf-about__body" {...motion("body")}>
            {body}
          </div>

          {content.highlights.length > 0 ? (
            <ul className="pf-highlights" {...motion("body")}>
              {content.highlights.map((highlight, index) => (
                <li key={`${highlight}:${index}`}>{highlight}</li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </section>
  );
}
