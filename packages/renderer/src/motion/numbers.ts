import type { Stat } from "@pf/schema";

/**
 * Number formatting (plan §8.5). Pure and deterministic (R8) so the static
 * markup in every export target is byte-identical.
 */

const FORMATTERS = new Map<string, Intl.NumberFormat>();

function formatterFor(decimals: number): Intl.NumberFormat {
  const key = String(decimals);
  let formatter = FORMATTERS.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    FORMATTERS.set(key, formatter);
  }
  return formatter;
}

/** `"$"`-style prefix + grouped digits + suffix, e.g. `"120+"`, `"$4.5k"`. */
export function formatStat(stat: Stat): string {
  const digits = formatterFor(stat.decimals).format(stat.value);
  return `${stat.prefix}${digits}${stat.suffix}`;
}

export interface CountAttrs {
  "data-pf-count": string;
  "data-pf-prefix": string;
  "data-pf-suffix": string;
  "data-pf-decimals": string;
  "data-pf-direction": "up" | "down";
}

/**
 * Attributes the runtime needs to animate a counter. The FINAL formatted value
 * stays as the element's text so SEO, no-JS and reduced-motion all read `120+`.
 */
export function countAttrs(stat: Stat, direction: "up" | "down" = "up"): CountAttrs {
  return {
    "data-pf-count": String(stat.value),
    "data-pf-prefix": stat.prefix,
    "data-pf-suffix": stat.suffix,
    "data-pf-decimals": String(stat.decimals),
    "data-pf-direction": direction,
  };
}
