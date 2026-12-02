import type { AboutSection } from "@pf/schema";
import { renderMarkdown } from "../markdown";
import { AnimatedText } from "../motion/text";
import { countAttrs, formatStat } from "../motion/numbers";
import { motionSlotProps, type MotionSlotProps } from "../motion/attrs";
import type { SectionProps } from "../types";
import { sectionScaleStyle } from "../sections/scale";

export function About({ section, doc }: SectionProps<AboutSection>) {
  const { content, layout } = section;
  const motion = (slot: string) => motionSlotProps(section, slot, doc);
  const body = renderMarkdown(content.body);
  const statPreset = section.motions.find((ref) => ref.target === "stat")?.preset;
  const statsMotion = statPreset === "stats-stagger" ? motion("stat") : {};

  return (
    <section
      className={`pf-section pf-section--about pf-about pf-about--${layout}`}
      data-pf-section-id={section.id}
      data-pf-theme-override={
        section.themeOverride ? JSON.stringify(section.themeOverride) : undefined
      }
      style={sectionScaleStyle(section)}
      data-pf-align={section.align}
      data-pf-image-position={section.imagePosition}
    >
      <div className="pf-container pf-about__inner">
        {content.image ? (
          <div {...motion("image")}>
            <img className="pf-about__image" src={content.image} alt="" loading="lazy" />
          </div>
        ) : null}

        <div>
          <h2 className="pf-heading">
            <AnimatedText text={content.heading} section={section} slot="heading" doc={doc} />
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

          {content.stats.length > 0 ? (
            <div className="pf-stats" {...statsMotion}>
              {content.stats.map((stat, index) => (
                <StatBlock
                  key={`${stat.label}:${index}`}
                  stat={stat}
                  preset={statPreset}
                  motion={motion}
                />
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function StatBlock({
  stat,
  preset,
  motion,
}: {
  stat: AboutSection["content"]["stats"][number];
  preset: string | undefined;
  motion: (slot: string) => MotionSlotProps;
}) {
  const value = <span className="pf-stat__value">{formatStat(stat)}</span>;

  if (preset === "progress-ring") {
    const clamped = Math.max(0, Math.min(100, stat.value));
    const circumference = 2 * Math.PI * 20;
    return (
      <div className="pf-stat" {...motion("stat")}>
        <span
          className="pf-ring"
          data-pf-count={stat.value}
          data-pf-motion="progress-ring"
          data-pf-trigger="scroll"
          style={{ "--pf-duration": "1400ms" } as React.CSSProperties}
        >
          <svg viewBox="0 0 44 44" aria-hidden="true">
            <circle className="pf-ring__track" cx="22" cy="22" r="20" />
            <circle
              className="pf-ring__value"
              cx="22"
              cy="22"
              r="20"
              data-circumference={circumference}
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - clamped / 100)}
            />
          </svg>
          <span className="pf-ring__num" aria-hidden="true">
            {formatStat(stat)}
          </span>
        </span>
        <span className="pf-stat__label">{stat.label}</span>
      </div>
    );
  }

  if (
    preset === "count-up" ||
    preset === "count-down" ||
    preset === "odometer" ||
    preset === "digit-scramble"
  ) {
    return (
      <div className="pf-stat" {...motion("stat")}>
        <span
          className="pf-stat__value"
          data-pf-motion={preset}
          data-pf-trigger="scroll"
          data-pf-easing="expo-out"
          {...countAttrs(stat, preset === "count-down" ? "down" : "up")}
        >
          {formatStat(stat)}
        </span>
        <span className="pf-stat__label">{stat.label}</span>
      </div>
    );
  }

  return (
    <div className="pf-stat">
      {value}
      <span className="pf-stat__label">{stat.label}</span>
    </div>
  );
}
