import { TOKEN_DEFAULTS_CSS, TOKEN_PROPERTIES_CSS } from "./tokens";
import { BASE_CSS } from "./base";
import { COMPONENTS_CSS } from "./components";
import { MOTION_CSS } from "./motion";

export { TOKEN_DEFAULTS_CSS, TOKEN_PROPERTIES_CSS } from "./tokens";
export { BASE_CSS } from "./base";
export { COMPONENTS_CSS } from "./components";
export { MOTION_CSS } from "./motion";

/**
 * The complete renderer stylesheet, in cascade order:
 * properties → defaults → base → components → motion.
 *
 * `DocumentStyles` appends the document's own `:root` token block after this,
 * so theme values always override the defaults above.
 */
export function rendererCss(): string {
  return [
    TOKEN_PROPERTIES_CSS,
    TOKEN_DEFAULTS_CSS,
    BASE_CSS,
    COMPONENTS_CSS,
    MOTION_CSS,
  ].join("\n");
}
