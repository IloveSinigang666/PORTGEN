import type { HeroSection } from "@pf/schema";
import { AnimatedText } from "../motion/text";
import { motionSlotProps } from "../motion/attrs";
import type { SectionProps } from "../types";
import { sectionScaleStyle } from "../sections/scale";

/** Deterministic initials from the document name (R8: no randomness). */
function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]!.toUpperCase())
    .join("");
}

const BG_CLASS: Record<HeroSection["content"]["background"], string | null> = {
  none: null,
  gradient: "pf-hero__bg--gradient",
  grid: "pf-hero__bg--grid",
  noise: "pf-hero__bg--noise",
  image: "",
};

export function Hero({ section, doc }: SectionProps<HeroSection>) {
  const { content, layout } = section;
  const motion = (slot: string) => motionSlotProps(section, slot, doc);

  const bgClass = BG_CLASS[content.background];
  const showImageBg = content.background === "image" && Boolean(content.backgroundImage);

  return (
    <section
      className={`pf-section pf-hero pf-hero--${layout}`}
      data-pf-section-id={section.id}
      data-pf-theme-override={
        section.themeOverride ? JSON.stringify(section.themeOverride) : undefined
      }
      style={sectionScaleStyle(section)}
      data-pf-align={section.align}
      data-pf-image-position={section.imagePosition}
    >
      {bgClass !== null ? (
        <div
          aria-hidden="true"
          className={`pf-hero__bg${bgClass ? ` ${bgClass}` : ""}`}
          {...(showImageBg
            ? { style: { backgroundImage: `url("${content.backgroundImage}")` } }
            : {})}
          {...motion("background")}
        />
      ) : null}

      <div className="pf-container pf-hero__inner">
        <div className="pf-hero__text">
          {content.eyebrow ? (
            <p className="pf-eyebrow pf-hero__eyebrow" {...motion("headline")}>
              {content.eyebrow}
            </p>
          ) : null}

          <h1>
            <AnimatedText text={content.headline} section={section} slot="headline" doc={doc} />
          </h1>

          {content.subhead ? (
            <p className="pf-hero__subhead">
              <AnimatedText text={content.subhead} section={section} slot="subhead" doc={doc} />
            </p>
          ) : null}

          {content.ctas.length > 0 ? (
            <div className="pf-hero__ctas" {...motion("cta")}>
              {content.ctas.map((cta, index) => (
                <a
                  key={`${cta.href}:${index}`}
                  className={index === 0 ? "pf-btn pf-btn--primary" : "pf-btn pf-btn--ghost"}
                  href={cta.href}
                >
                  {cta.label}
                </a>
              ))}
            </div>
          ) : null}
        </div>

        <div {...motion("avatar")}>
          {content.avatar ? (
            <img
              className="pf-hero__avatar"
              src={content.avatar}
              alt={doc.meta.name}
              loading="eager"
            />
          ) : (
            <div className="pf-hero__avatar pf-hero__avatar--initials" aria-hidden="true">
              {initialsOf(doc.meta.name) || "•"}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
