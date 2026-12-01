import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { isSafeHref, renderMarkdown } from "../src/markdown";

const html = (source: string): string => renderToStaticMarkup(<>{renderMarkdown(source)}</>);

describe("markdown-lite", () => {
  it("renders paragraphs", () => {
    expect(html("First paragraph.\n\nSecond paragraph.")).toContain("<p>Second paragraph.</p>");
  });

  it("renders bold, italic and inline code", () => {
    const out = html("**bold** and *italic* and `code`");
    expect(out).toContain("<strong>bold</strong>");
    expect(out).toContain("<em>italic</em>");
    expect(out).toContain("<code>code</code>");
  });

  it("renders safe links", () => {
    expect(html("[site](https://example.com)")).toContain(
      '<a class="pf-link" href="https://example.com">site</a>',
    );
  });

  it("never emits a javascript: href", () => {
    const out = html("[click](javascript:alert(1))");
    expect(out).not.toContain('href="javascript:');
    expect(out).not.toContain("<a");
    expect(out).toContain("click"); // label survives as text
  });

  it("isSafeHref accepts only sane schemes", () => {
    expect(isSafeHref("https://example.com")).toBe(true);
    expect(isSafeHref("mailto:a@b.c")).toBe(true);
    expect(isSafeHref("#anchor")).toBe(true);
    expect(isSafeHref("/relative")).toBe(true);
    expect(isSafeHref("data:text/html,<script>")).toBe(false);
    expect(isSafeHref("vbscript:x")).toBe(false);
  });

  it("renders dash lists", () => {
    const out = html("- one\n- two");
    expect(out).toContain("<ul>");
    expect(out).toContain("<li>two</li>");
  });

  it("renders numbered lists", () => {
    expect(html("1. one\n2. two")).toContain("<ol>");
  });

  it("returns null for empty input", () => {
    expect(renderMarkdown("")).toBeNull();
    expect(renderMarkdown("   \n  ")).toBeNull();
  });

  it("does not interpret HTML", () => {
    expect(html("<img src=x onerror=alert(1)>")).not.toContain("<img");
  });
});
