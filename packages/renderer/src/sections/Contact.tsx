import type { ContactSection } from "@pf/schema";
import { AnimatedText } from "../motion/text";
import { motionSlotProps } from "../motion/attrs";
import type { SectionProps } from "../types";
import { sectionScaleStyle } from "../sections/scale";

export function Contact({ section, doc }: SectionProps<ContactSection>) {
  const { content, layout } = section;
  const motion = (slot: string) => motionSlotProps(section, slot, doc);

  return (
    <section
      className={`pf-section pf-contact pf-contact--${layout}`}
      data-pf-section-id={section.id}
      data-pf-theme-override={
        section.themeOverride ? JSON.stringify(section.themeOverride) : undefined
      }
      style={sectionScaleStyle(section)}
      data-pf-align={section.align}
      data-pf-image-position={section.imagePosition}
    >
      <div className="pf-container pf-contact__inner">
        <div>
          <h2 className="pf-heading" style={{ marginBlockEnd: 0 }}>
            <AnimatedText text={content.heading} section={section} slot="heading" doc={doc} />
          </h2>
          {content.blurb ? (
            <p className="pf-contact__blurb" style={{ marginBlockStart: "1.2rem" }} {...motion("blurb")}>
              {content.blurb}
            </p>
          ) : null}
        </div>

        <div className="pf-contact__actions">
          {content.email ? (
            <a className="pf-btn pf-btn--primary" href={`mailto:${content.email}`} {...motion("email")}>
              {content.email}
            </a>
          ) : null}

          {content.socials.length > 0 ? (
            <nav className="pf-contact__socials" aria-label="Social links" {...motion("social")}>
              {content.socials.map((social, index) => (
                <a key={`${social.url}:${index}`} href={social.url}>
                  {social.label}
                </a>
              ))}
            </nav>
          ) : null}
        </div>
      </div>
    </section>
  );
}
