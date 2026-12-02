import type { CSSProperties } from "react";
import type { PosterElement, PosterSection } from "@pf/schema";
import { sectionScaleStyle } from "./scale";
import type { SectionProps } from "../types";

/**
 * Free-form poster section (plan §7.9): absolutely positioned elements on a
 * fixed-aspect canvas. Percent-based geometry + container-query font sizes
 * keep the whole composition scaling with the viewport — poster semantics,
 * not flow content.
 */
export function Poster({ section }: SectionProps<PosterSection>) {
  const { content } = section;
  const aspectStyle: CSSProperties | undefined =
    content.aspect === "full" ? { height: "min(80vh, 56vw)" } : { aspectRatio: content.aspect.replace("/", " / ") };

  return (
    <section
      className={`pf-section pf-poster pf-poster--canvas`}
      data-pf-section-id={section.id}
      data-pf-theme-override={
        section.themeOverride ? JSON.stringify(section.themeOverride) : undefined
      }
      style={sectionScaleStyle(section)}
    >
      <div className="pf-container">
        <div
          className={`pf-poster__canvas pf-poster--bg-${content.background}`}
          data-pf-aspect={content.aspect}
          style={aspectStyle}
        >
          {content.elements.map((element) => (
            <PosterElementView key={element.id} element={element} />
          ))}
        </div>
      </div>
    </section>
  );
}

function PosterElementView({ element: el }: { element: PosterElement }) {
  const style: CSSProperties = {
    left: `${el.x}%`,
    top: `${el.y}%`,
    width: `${el.w}%`,
    height: `${el.h}%`,
    zIndex: el.z + 1,
    fontSize: `${el.fontSize}cqw`,
    color: el.color,
    background: el.background,
    borderRadius: el.radius !== undefined ? `${el.radius}px` : undefined,
    fontWeight: el.bold ? 700 : undefined,
    fontStyle: el.italic ? "italic" : undefined,
    textAlign: el.align,
  };

  if (el.kind === "image") {
    return (
      <div className="pf-poster__el pf-poster__el--image" data-pf-el-id={el.id} style={style}>
        {el.src ? <img src={el.src} alt="" loading="lazy" /> : null}
        <span className="pf-poster-el__handle" />
      </div>
    );
  }

  if (el.kind === "button") {
    const label = <span className="pf-poster__btn">{el.text}</span>;
    return (
      <div className="pf-poster__el pf-poster__el--button" data-pf-el-id={el.id} style={style}>
        {el.href ? <a href={el.href}>{label}</a> : label}
        <span className="pf-poster-el__handle" />
      </div>
    );
  }

  return (
    <div
      className={`pf-poster__el pf-poster__el--${el.kind}`}
      data-pf-el-id={el.id}
      style={style}
    >
      {el.text}
      <span className="pf-poster-el__handle" />
    </div>
  );
}
