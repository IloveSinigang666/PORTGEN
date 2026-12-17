import { googleFontsHref, themeFontKeys, themeToCss } from "@pf/schema";
import type { PortfolioDocument } from "@pf/schema";
import { Intro } from "./intro/Intro";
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
  return (
    <div
      className="pf-document"
      data-pf-theme-mode={doc.theme.mode}
      data-pf-mode={mode}
      data-pf-effects={JSON.stringify(doc.effects)}
    >
      <DocumentStyles doc={doc} />

      {/*
        No-JS guarantee (plan §8.1 / §9.3): motion CSS hides `[data-pf-motion]`
        elements only when this class is present, and the intro overlay only
        shows for `html.pf-js`. The force-hide timeout is the independent
        backstop — it must not depend on any other code path (§9.3.4).
      */}
      <script
        dangerouslySetInnerHTML={{
          __html: bootstrapScript(doc.intro.enabled ? doc.intro.maxDuration + 500 : 0),
        }}
      />

      <Intro intro={doc.intro} doc={doc} />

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
 * First inline script: claims `pf-js` (unhiding motion end-states and the
 * intro) and arms the intro force-hide backstop. Deliberately tiny and
 * dependency-free (§9.3).
 */
function bootstrapScript(forceHideAfterMs: number): string {
  const claim = "document.documentElement.classList.add('pf-js');";
  if (forceHideAfterMs <= 0) return claim;
  return (
    `${claim}` +
    // The force-hide backstop must scope itself to ITS OWN document instance.
    // Stale timers from a previous mount (the editor replay remounts the
    // whole tree, and timers cannot be cancelled) would otherwise hide the
    // fresh overlay mid-play through the shared #pf-intro id. The IIFE keeps
    // `d` per script; the captured subtree is detached after unmount, so a
    // stale timer ends up querying a dead tree — harmless.
    `(function(){var d=document.currentScript&&document.currentScript.closest(".pf-document");` +
    `setTimeout(function(){` +
    `var i=d?d.querySelector("#pf-intro"):null;` +
    `if(i){i.classList.add("pf-intro--hidden");i.classList.remove("pf-intro--revealing");}` +
    `var m=d?d.querySelector("main"):null;` +
    `if(m){m.removeAttribute("inert");}` +
    `}, ${Math.round(forceHideAfterMs)});})();`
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
        dangerouslySetInnerHTML={{ __html: css }}
      />
    </>
  );
}
