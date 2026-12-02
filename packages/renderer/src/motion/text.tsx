import type { CSSProperties, ReactNode } from "react";
import type { PortfolioDocument, Section } from "@pf/schema";
import { motionSlotProps } from "./attrs";
import { SPLIT_PRESETS } from "./registry";

/**
 * Build-time text splitting (plan §8.1).
 *
 * Split presets render their text as per-char/word spans when the document is
 * *generated*, so the exported HTML needs no JS for structure. The full string
 * stays available to screen readers via `aria-label`; the visible fragments
 * are `aria-hidden`. Without JavaScript the fragments render fully visible
 * (see the `html:not(.pf-js)` safety net in motion.css).
 */

const CHAR_SPLIT: ReadonlySet<string> = new Set([
  "split-stagger",
  "wave",
  "blur-stagger",
  "typewriter",
  "scramble",
  "letter-drop",
]);

export interface AnimatedTextProps {
  text: string;
  section: Section;
  slot: string;
  doc: PortfolioDocument;
  className?: string;
}

export function AnimatedText({ text, section, slot, doc, className }: AnimatedTextProps) {
  const ref = doc.motion.intensity === "off" ? undefined : section.motions.find((m) => m.target === slot);
  const props = motionSlotProps(section, slot, doc);

  if (!ref) {
    // No motion: still carry the slot identity + positional nudge when set.
    if (props.style) {
      return (
        <span className={className} {...props}>
          {text}
        </span>
      );
    }
    return className ? <span className={className}>{text}</span> : <>{text}</>;
  }

  // marquee duplicates its content so the loop is seamless
  if (ref.preset === "marquee") {
    return (
      <span className={className} {...props}>
        <span className="pf-marquee__track">
          {text}
          <span aria-hidden="true">{`  ${text}`}</span>
        </span>
      </span>
    );
  }

  // glitch needs its own text for the ::before/::after pseudo elements
  if (ref.preset === "glitch-rgb") {
    return (
      <span className={className} data-pf-text={text} {...props}>
        {text}
      </span>
    );
  }

  if (CHAR_SPLIT.has(ref.preset)) {
    return (
      <span className={className} aria-label={text} data-pf-split-root {...props}>
        <span aria-hidden="true">{renderCharSpans(text)}</span>
      </span>
    );
  }

  if (ref.preset === "word-stagger" || ref.preset === "word-cascade") {
    return (
      <span className={className} aria-label={text} data-pf-split-root {...props}>
        <span aria-hidden="true">{renderWordSpans(text)}</span>
      </span>
    );
  }

  return (
    <span className={className} {...props}>
      {text}
    </span>
  );
}

function renderCharSpans(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let index = 0;
  const words = text.split(" ");

  words.forEach((word, wordIndex) => {
    if (wordIndex > 0) {
      nodes.push(" ");
      index += 1;
    }
    const chars: ReactNode[] = [];
    for (const char of word) {
      chars.push(
        <span
          key={index}
          data-pf-split-char="char"
          style={{ "--pf-i": index } as CSSProperties}
        >
          {char}
        </span>,
      );
      index += 1;
    }
    // Chromium allows line breaks between adjacent inline-blocks, which would
    // split words mid-way ("tha|t"). The nowrap wrapper keeps breaks at word
    // boundaries only. Distinct attribute on purpose: [data-pf-split-word]
    // carries word-stagger's opacity/transform (see styles/motion.ts).
    nodes.push(
      <span key={`w-${wordIndex}`} data-pf-split-wordwrap="">
        {chars}
      </span>,
    );
  });

  return nodes;
}

function renderWordSpans(text: string): ReactNode[] {
  return text.split(" ").map((word, index) => (
    <span key={index}>
      <span data-pf-split-word="word" style={{ "--pf-i": index } as CSSProperties}>
        {word}
      </span>
      {index < text.split(" ").length - 1 ? " " : ""}
    </span>
  ));
}

/** Presets whose markup is split spans (sections consult this). */
export function isSplitPreset(presetId: string | undefined): boolean {
  return presetId !== undefined && SPLIT_PRESETS.has(presetId as never);
}
