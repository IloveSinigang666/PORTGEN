import type { ProjectItem, ProjectsSection } from "@pf/schema";
import { AnimatedText } from "../motion/text";
import { motionSlotProps, type MotionSlotProps } from "../motion/attrs";
import type { SectionProps } from "../types";
import { sectionScaleStyle } from "../sections/scale";

export function Projects({ section, doc }: SectionProps<ProjectsSection>) {
  const { content, layout } = section;
  const motion = (slot: string) => motionSlotProps(section, slot, doc);

  return (
    <section
      id="projects"
      className={`pf-section pf-projects pf-projects--${layout}`}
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

        <div className="pf-projects__grid">
          {content.items.map((item, index) => (
            <ProjectCard
              key={`${item.title}:${index}`}
              item={item}
              motion={motion}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

interface CardProps {
  item: ProjectItem;
  motion: (slot: string) => MotionSlotProps;
}

function ProjectCard({ item, motion }: CardProps) {
  return (
    <article
      className={`pf-card${item.featured ? " pf-card--featured" : ""}`}
      {...motion("card")}
    >
      {item.image ? (
        <img
          className="pf-card__image"
          src={item.image}
          alt={item.title}
          loading="lazy"
          {...motion("cardImage")}
        />
      ) : (
        <div className="pf-card__fallback" aria-hidden="true" {...motion("cardImage")} />
      )}

      <div className="pf-card__body">
        <h3 {...motion("cardTitle")}>{item.title}</h3>

        {item.description ? <p className="pf-card__description">{item.description}</p> : null}

        {item.tags.length > 0 ? (
          <div className="pf-card__tags" {...motion("cardTag")}>
            {item.tags.map((tag, index) => (
              <span key={`${tag}:${index}`} className="pf-chip">
                {tag}
              </span>
            ))}
          </div>
        ) : null}

        {item.links.length > 0 ? (
          <div className="pf-card__links">
            {item.links.map((link, index) => (
              <a key={`${link.href}:${index}`} href={link.href}>
                {link.label} →
              </a>
            ))}
          </div>
        ) : null}
      </div>
    </article>
  );
}
