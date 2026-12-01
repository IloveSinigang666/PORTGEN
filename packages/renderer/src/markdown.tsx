import { Fragment, type ReactNode } from "react";

/**
 * Markdown-lite (plan §6.7): `**bold**`, `*italic*`, `` `code` `` and
 * `[text](url)`, dash lists, numbered lists, paragraphs.
 *
 * Security model (plan risk 9): there is no HTML passthrough anywhere — the
 * parser returns React elements, so user input can never become markup. Link
 * hrefs are scheme-checked below.
 */

const INLINE_SPLIT = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]*\]\([^()]*\))/g;
const LINK = /^\[([^\]]*)\]\(([^()]*)\)$/;
const SAFE_HREF = /^(?:https?:|mailto:|tel:|#|\/|\.\/)/i;

export function isSafeHref(href: string): boolean {
  return SAFE_HREF.test(href);
}

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  return text
    .split(INLINE_SPLIT)
    .filter((part) => part !== "")
    .map((part, index) => {
      const key = `${keyPrefix}:${index}`;

      if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
        return <strong key={key}>{part.slice(2, -2)}</strong>;
      }

      if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
        return <em key={key}>{part.slice(1, -1)}</em>;
      }

      if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
        return <code key={key}>{part.slice(1, -1)}</code>;
      }

      const link = LINK.exec(part);
      if (link && isSafeHref(link[2]!)) {
        return (
          <a key={key} className="pf-link" href={link[2]}>
            {link[1]}
          </a>
        );
      }

      return <Fragment key={key}>{part}</Fragment>;
    });
}

function isListBlock(block: string, marker: RegExp): boolean {
  const lines = block.split("\n").filter((line) => line.trim() !== "");
  return lines.length > 0 && lines.every((line) => marker.test(line.trim()));
}

const DASH_LIST = /^-\s+/;
const NUMBERED_LIST = /^\d+[.)]\s+/;

function ListBlock({ block, ordered, listKey }: { block: string; ordered: boolean; listKey: string }) {
  const marker = ordered ? NUMBERED_LIST : DASH_LIST;
  const items = block
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "")
    .map((line) => line.replace(marker, ""));

  const children = items.map((item, index) => (
    <li key={`${listKey}:li:${index}`}>{renderInline(item, `${listKey}:li:${index}`)}</li>
  ));

  return ordered ? <ol>{children}</ol> : <ul>{children}</ul>;
}

/** Renders markdown-lite text as React elements. Returns null for empty input. */
export function renderMarkdown(source: string): ReactNode {
  const blocks = source
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter((block) => block !== "");

  if (blocks.length === 0) return null;

  return (
    <>
      {blocks.map((block, index) => {
        const key = `md:${index}`;
        if (isListBlock(block, DASH_LIST)) {
          return <ListBlock key={key} block={block} ordered={false} listKey={key} />;
        }
        if (isListBlock(block, NUMBERED_LIST)) {
          return <ListBlock key={key} block={block} ordered listKey={key} />;
        }
        return <p key={key}>{renderInline(block, key)}</p>;
      })}
    </>
  );
}
