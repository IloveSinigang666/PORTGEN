import type { ExperienceSection } from "@pf/schema";
import { AnimatedText } from "../motion/text";
import { motionSlotProps } from "../motion/attrs";
import type { SectionProps } from "../types";
import { sectionScaleStyle } from "../sections/scale";

function whenLabel(start: string, end: string): string {
  if (start && end) return `${start} — ${end}`;
  return start || end || "";
}

export function Experience({ section, doc }: SectionProps<ExperienceSection>) {
  const { content, layout } = section;
  const motion = (slot: string) => motionSlotProps(section, slot, doc);

  return (
    <section
      className={`pf-section pf-experience pf-experience--${layout}`}
      data-pf-section-id={section.id}
      data-pf-theme-override={
        section.themeOverride ? JSON.stringify(section.themeOverride) : undefined
      }
      style={sectionScaleStyle(section)}
      data-pf-align={section.align}
      data-pf-image-position={section.imagePosition}
    >
      <div className="pf-container">
        <h2 className="pf-heading">
          <AnimatedText text={content.heading} section={section} slot="heading" doc={doc} />
        </h2>

        <ol className="pf-experience__list" style={{ listStyle: "none" }}>
          {content.items.map((item, index) => (
            <li
              key={`${item.role}:${index}`}
              className="pf-experience__item"
              {...motion("item")}
            >
              <div className="pf-experience__head">
                <h3 {...motion("company")}>{item.role}</h3>
                {item.org ? <span className="pf-experience__org">{item.org}</span> : null}
                <span className="pf-experience__when">{whenLabel(item.start, item.end)}</span>
              </div>

              {item.summary ? <p className="pf-experience__summary">{item.summary}</p> : null}

              {item.bullets.length > 0 ? (
                <ul className="pf-experience__bullets">
                  {item.bullets.map((bullet, bulletIndex) => (
                    <li key={`${bullet}:${bulletIndex}`} {...motion("bullet")}>
                      {bullet}
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
