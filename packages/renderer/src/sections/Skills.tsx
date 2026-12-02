import type { SkillsSection } from "@pf/schema";
import { AnimatedText } from "../motion/text";
import { motionSlotProps } from "../motion/attrs";
import type { SectionProps } from "../types";
import { sectionScaleStyle } from "../sections/scale";

/**
 * The `bars` layout has no numeric data in the document, so bar widths are
 * derived deterministically from the skill name (R8): same name, same width,
 * every render, both export targets.
 */
function barWidth(value: string): number {
  let hash = 0;
  for (const char of value) {
    hash = (hash * 31 + char.charCodeAt(0)) | 0;
  }
  return 35 + (Math.abs(hash) % 61);
}

export function Skills({ section, doc }: SectionProps<SkillsSection>) {
  const { content, layout } = section;
  const motion = (slot: string) => motionSlotProps(section, slot, doc);

  return (
    <section
      className={`pf-section pf-skills pf-skills--${layout}`}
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

        <div className="pf-skills__groups">
          {content.groups.map((group, groupIndex) => (
            <div key={`${group.label}:${groupIndex}`} className="pf-skills__group">
              <h3>{group.label}</h3>

              {layout === "bars" ? (
                <ul className="pf-skills__chips" style={{ display: "grid", gap: "0.9rem" }}>
                  {group.items.map((item, index) => (
                    <li
                      key={`${item}:${index}`}
                      style={{ listStyle: "none" }}
                      {...motion("bar")}
                    >
                      <span style={{ fontSize: "0.92rem" }}>{item}</span>
                      <span
                        className="pf-skills__bar"
                        style={{ "--pf-bar-fill": `${barWidth(item)}%` } as React.CSSProperties}
                      >
                        <span className="pf-skills__bar-fill" />
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="pf-skills__chips" {...motion("chip")}>
                  {group.items.map((item, index) => (
                    <span key={`${item}:${index}`} className="pf-chip">
                      {item}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
