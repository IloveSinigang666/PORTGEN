/**
 * Animatable slots per section type (plan §7.4).
 *
 * Motion targets must be one of these values, so the editor can never attach
 * "marquee" to a slot that does not exist in the markup.
 */
export const SLOTS = {
  hero: ["headline", "subhead", "cta", "avatar", "background"] as const,
  about: ["heading", "body", "image", "stat"] as const,
  projects: ["heading", "card", "cardImage", "cardTitle", "cardTag"] as const,
  skills: ["heading", "group", "chip", "bar"] as const,
  experience: ["heading", "item", "company", "bullet"] as const,
  contact: ["heading", "blurb", "email", "social"] as const,
  // Poster elements position themselves freely (§7.9) — no flow slots.
  poster: [] as const,
  document: ["intro", "nav", "footer"] as const,
} as const;

export type SlotOwner = keyof typeof SLOTS;
export type SlotName = (typeof SLOTS)[SlotOwner][number];

export function slotsFor(owner: SlotOwner): readonly string[] {
  return SLOTS[owner];
}
