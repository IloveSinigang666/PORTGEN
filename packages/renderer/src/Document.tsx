import { googleFontsHref, themeFontKeys, themeToCss } from "@pf/schema";
import type { PortfolioDocument } from "@pf/schema";
import { rendererCss, TOKEN_PROPERTIES_CSS } from "./styles";
import { SectionSwitch } from "./SectionSwitch";
import type { DocumentProps } from "./types";

/**
 * The single visual implementation of a portfolio (plan §1).
 *
 * The same component renders the editor preview and the exported HTML; there
 * is no second styling path anywhere in the product.
 */
export function Document({ doc, mode = "export" }: DocumentProps) {
  const fontsHref = googleFontsHref(themeFontKeys(doc.theme));

  return (
    <div className="pf-document" data-pf-theme-mode={doc.theme.mode} data-pf-mode={mode}>
      <DocumentStyles doc={doc} />

      {/*
        No-JS guarantee (plan §8.1 / §9.3): motion CSS hides `[data-pf-motion]`
        elements only when this class is present. If JavaScript never runs,
        the selector `html:not(.pf-js) …` keeps everything visible.
      */}
      <script
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{
          __html: "document.documentElement.classList.add('pf-js');",
        }}
      />

      <main>
        {doc.sections
          .filter((section) => section.visible)
          .map((section) => (
            <SectionSwitch key={section.id} section={section} doc={doc} mode={mode} />
          ))}
      </main>

      <footer className="pf-footer">
        <div className="pf-container pf-footer__inner">
          <span className="pf-muted">
            {doc.meta.name}
            {doc.meta.role ? ` · ${doc.meta.role}` : ""}
          </span>
          <nav aria-label="Social links" style={{ display: "flex", gap: "1.2rem" }}>
            {doc.meta.socials.map((social, index) => (
              <a key={`${social.url}:${index}`} href={social.url}>
                {social.label}
              </a>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}

/**
 * Injects the renderer stylesheet plus the document's own token values.
 * Self-injection is deliberate (plan §7.2): the preview, the hosted page and
 * the exported file all receive byte-identical CSS with zero bundler magic.
 */
export function DocumentStyles({ doc }: { doc: PortfolioDocument }) {
  const css = `${TOKEN_PROPERTIES_CSS}\n${rendererCss()}\n${themeToCss(doc.theme)}`;
  const fontsHref = googleFontsHref(themeFontKeys(doc.theme));

  return (
    <>
      {fontsHref ? (
        <>
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
          <link rel="stylesheet" href={fontsHref} />
        </>
      ) : null}
      <style
        data-pf-styles
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: css }}
      />
    </>
  );
}
