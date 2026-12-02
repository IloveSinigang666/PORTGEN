"use client";

import {
  SOCIAL_LABELS,
  type AboutSection,
  type ContactSection,
  type ExperienceSection,
  type HeroSection,
  type PortfolioDocument,
  type PosterElement,
  type PosterSection,
  type ProjectsSection,
  type Section,
  type SkillsSection,
} from "@pf/schema";
import { useEditorStore } from "@/lib/store/editor";
import { Slider } from "@/components/ui/Slider";
import { SwatchField } from "@/components/ui/SwatchField";
import {
  Field,
  ItemCard,
  ListShell,
  Select,
  TextArea,
  TextInput,
  Toggle,
} from "../fields";

type PatchSection = (
  id: string,
  patch: (draft: Section) => void,
  coalesceKey?: string,
) => void;

function makePatch<T extends Section>(
  patchSection: PatchSection,
  section: T,
): (mutate: (draft: T) => void, key: string) => void {
  return (mutate, key) => patchSection(section.id, (draft) => mutate(draft as T), key);
}

const SIZE_MIN = 75;
const SIZE_MAX = 150;

const ALIGN_OPTIONS = [
  { value: "left", label: "Left" },
  { value: "center", label: "Center" },
  { value: "right", label: "Right" },
] as const;

const DENSITY_OPTIONS = [
  { value: "compact", label: "Compact" },
  { value: "normal", label: "Normal" },
  { value: "airy", label: "Airy" },
] as const;

const IMAGE_POSITION_OPTIONS = [
  { value: "left", label: "Left" },
  { value: "right", label: "Right" },
  { value: "top", label: "Above" },
] as const;

/**
 * Level-1 placement (plan §7.7): alignment, density, content width and —
 * where a section has one image — its position. All optional; unset values
 * inherit the theme.
 */
function PlacementGroup<T extends Section>({
  section,
  patch,
}: {
  section: T;
  patch: (mutate: (draft: T) => void, key: string) => void;
}) {
  const theme = useEditorStore((state) => state.doc.theme);

  return (
    <div className="rounded-xl border border-line bg-card/40 p-3">
      <p className="mb-2.5 text-[11px] font-semibold tracking-wide text-fg-faint uppercase">
        Placement
      </p>
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <Field label="Align">
            <Select
              value={section.align ?? "left"}
              options={ALIGN_OPTIONS}
              onChange={(value) =>
                patch((draft) => {
                  draft.align = value === "left" ? undefined : value;
                }, "placement:align")
              }
            />
          </Field>
          <Field label="Spacing">
            <Select
              value={section.density ?? "normal"}
              options={DENSITY_OPTIONS}
              onChange={(value) =>
                patch((draft) => {
                  draft.density = value === "normal" ? undefined : value;
                }, "placement:density")
              }
            />
          </Field>
        </div>

        {section.type === "about" ? (
          <Field label="Image position">
            <Select
              value={section.imagePosition ?? "left"}
              options={IMAGE_POSITION_OPTIONS}
              onChange={(value) =>
                patch((draft) => {
                  draft.imagePosition = value === "left" ? undefined : value;
                }, "placement:image-position")
              }
            />
          </Field>
        ) : null}

        <div>
          <span className="mb-1 flex items-center justify-between">
            <span className="text-[13px] font-medium text-fg">Content width</span>
            {section.width !== undefined ? (
              <button
                type="button"
                onClick={() =>
                  patch((draft) => {
                    draft.width = undefined;
                  }, "placement:width:reset")
                }
                className="text-[11px] text-fg-faint transition hover:text-fg"
              >
                Reset
              </button>
            ) : null}
          </span>
          <Slider
            ariaLabel="Content width"
            value={section.width ?? theme.maxWidth}
            min={720}
            max={1440}
            step={20}
            onChange={(value) =>
              patch((draft) => {
                draft.width = value;
              }, "placement:width")
            }
            format={(value) => `${value}px`}
          />
        </div>
      </div>
    </div>
  );
}

/**
 * Per-section text sizing (plan §7.6): multipliers over the theme's type
 * scale, applied by the renderer as CSS custom properties on the section.
 * 100% = template default; exact values typable in the numeric inputs.
 */
function TextSizeGroup<T extends Section>({
  section,
  patch,
}: {
  section: T;
  patch: (mutate: (draft: T) => void, key: string) => void;
}) {
  const ts = section.typeScale;
  const heading = Math.round((ts?.heading ?? 1) * 100);
  const body = Math.round((ts?.body ?? 1) * 100);

  function set(axis: "heading" | "body", percent: number): void {
    patch(
      (draft) => {
        draft.typeScale = { ...draft.typeScale, [axis]: percent / 100 };
      },
      `typescale:${axis}`,
    );
  }

  function reset(axis: "heading" | "body"): void {
    patch(
      (draft) => {
        const next = { ...draft.typeScale };
        delete next[axis];
        draft.typeScale = next;
      },
      `typescale:${axis}:reset`,
    );
  }

  return (
    <div className="rounded-xl border border-line bg-card/40 p-3">
      <p className="mb-2.5 text-[11px] font-semibold tracking-wide text-fg-faint uppercase">
        Text size
      </p>
      <div className="space-y-3">
        <div>
          <span className="mb-1 flex items-center justify-between">
            <span className="text-[13px] font-medium text-fg">Heading</span>
            {ts?.heading !== undefined ? (
              <button
                type="button"
                onClick={() => reset("heading")}
                className="text-[11px] text-fg-faint transition hover:text-fg"
              >
                Reset
              </button>
            ) : null}
          </span>
          <Slider
            ariaLabel="Heading size"
            value={heading}
            min={SIZE_MIN}
            max={SIZE_MAX}
            step={5}
            onChange={(value) => set("heading", value)}
            format={(value) => `${value}%`}
          />
        </div>
        <div>
          <span className="mb-1 flex items-center justify-between">
            <span className="text-[13px] font-medium text-fg">Body</span>
            {ts?.body !== undefined ? (
              <button
                type="button"
                onClick={() => reset("body")}
                className="text-[11px] text-fg-faint transition hover:text-fg"
              >
                Reset
              </button>
            ) : null}
          </span>
          <Slider
            ariaLabel="Body size"
            value={body}
            min={SIZE_MIN}
            max={SIZE_MAX}
            step={5}
            onChange={(value) => set("body", value)}
            format={(value) => `${value}%`}
          />
        </div>
      </div>
    </div>
  );
}

const csv = {
  join: (values: string[]) => values.join(", "),
  split: (value: string) =>
    value
      .split(",")
      .map((entry) => entry.trim())
      .filter(Boolean),
};

const lines = {
  join: (values: string[]) => values.join("\n"),
  split: (value: string) => value.split("\n").map((entry) => entry.trim()).filter(Boolean),
};

export function ContentTab() {
  const doc = useEditorStore((state) => state.doc);
  const selectedId = useEditorStore((state) => state.selectedSectionId);
  const selectedSlot = useEditorStore((state) => state.selectedSlot);
  const selectSlot = useEditorStore((state) => state.selectSlot);
  const patchSection = useEditorStore((state) => state.patchSection);

  const section = doc.sections.find((entry) => entry.id === selectedId) ?? null;

  if (!section) {
    return (
      <p className="rounded-lg border border-dashed border-line p-4 text-center text-sm text-fg-faint">
        Select a section on the canvas or in the list to edit its content.
      </p>
    );
  }

  const nudgeBar = selectedSlot ? (
    <div className="flex items-center justify-between gap-2 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-2 text-xs">
      <span className="text-fg">
        Nudging <span className="font-mono">{selectedSlot}</span>
        {section.slotOffsets?.[selectedSlot] ? "" : " — drag it in the canvas or use arrow keys"}
      </span>
      {section.slotOffsets?.[selectedSlot] ? (
        <button
          type="button"
          onClick={() =>
            patchSection(
              section.id,
              (draft) => {
                const next = { ...draft.slotOffsets };
                delete next[selectedSlot];
                draft.slotOffsets = next;
              },
              `slot-offset-reset:${selectedSlot}`,
            )
          }
          className="shrink-0 text-[11px] text-fg-muted underline-offset-2 transition hover:text-fg hover:underline"
        >
          Reset position
        </button>
      ) : (
        <button
          type="button"
          onClick={() => selectSlot(null)}
          className="shrink-0 text-[11px] text-fg-muted underline-offset-2 transition hover:text-fg hover:underline"
        >
          Done
        </button>
      )}
    </div>
  ) : null;

  switch (section.type) {
    case "hero":
      return (
        <ContentStack nudgeBar={nudgeBar}>
          <HeroEditor section={section} patch={makePatch(patchSection, section)} doc={doc} />
        </ContentStack>
      );
    case "about":
      return (
        <ContentStack nudgeBar={nudgeBar}>
          <AboutEditor section={section} patch={makePatch(patchSection, section)} />
        </ContentStack>
      );
    case "projects":
      return (
        <ContentStack nudgeBar={nudgeBar}>
          <ProjectsEditor section={section} patch={makePatch(patchSection, section)} />
        </ContentStack>
      );
    case "skills":
      return (
        <ContentStack nudgeBar={nudgeBar}>
          <SkillsEditor section={section} patch={makePatch(patchSection, section)} />
        </ContentStack>
      );
    case "experience":
      return (
        <ContentStack nudgeBar={nudgeBar}>
          <ExperienceEditor section={section} patch={makePatch(patchSection, section)} />
        </ContentStack>
      );
    case "contact":
      return (
        <ContentStack nudgeBar={nudgeBar}>
          <ContactEditor section={section} patch={makePatch(patchSection, section)} />
        </ContentStack>
      );
    case "poster":
      return (
        <ContentStack nudgeBar={nudgeBar}>
          <PosterEditor section={section} patch={makePatch(patchSection, section)} />
        </ContentStack>
      );
    default: {
      const exhaustive: never = section;
      void exhaustive;
      return null;
    }
  }
}

function ContentStack({ nudgeBar, children }: { nudgeBar: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="space-y-3">
      {nudgeBar}
      {children}
    </div>
  );
}

/* ---------------------------------- hero ---------------------------------- */

const BG_OPTIONS = [
  { value: "none", label: "None" },
  { value: "gradient", label: "Gradient glow" },
  { value: "grid", label: "Grid lines" },
  { value: "noise", label: "Noise texture" },
  { value: "image", label: "Image" },
] as const;

function HeroEditor({
  section,
  patch,
  doc,
}: {
  section: HeroSection;
  patch: (mutate: (draft: HeroSection) => void, key: string) => void;
  doc: PortfolioDocument;
}) {
  const { content } = section;
  return (
    <div className="space-y-3.5">
      <TextSizeGroup section={section} patch={patch} />
        <PlacementGroup section={section} patch={patch} />
      <Field label="Eyebrow" hint="small line above the headline">
        <TextInput
          value={content.eyebrow}
          maxLength={60}
          onChange={(event) => patch((draft) => void (draft.content.eyebrow = event.target.value), "hero:eyebrow")}
        />
      </Field>

      <Field label="Headline" hint={`${content.headline.length}/120`}>
        <TextArea
          rows={2}
          value={content.headline}
          maxLength={120}
          onChange={(event) => patch((draft) => void (draft.content.headline = event.target.value), "hero:headline")}
        />
      </Field>

      <Field label="Subheadline" hint={`${content.subhead.length}/280`}>
        <TextArea
          rows={3}
          value={content.subhead}
          maxLength={280}
          onChange={(event) => patch((draft) => void (draft.content.subhead = event.target.value), "hero:subhead")}
        />
      </Field>

      <ListShell
        label="Buttons"
        count={content.ctas.length}
        max={3}
        onAdd={() => patch((draft) => void draft.content.ctas.push({ label: "New button", href: "#projects" }), "hero:ctas-add")}
      >
        {content.ctas.map((cta, index) => (
          <ItemCard
            key={index}
            title={cta.label || "Untitled button"}
            onRemove={() => patch((draft) => void draft.content.ctas.splice(index, 1), "hero:ctas-remove")}
            onMoveUp={index > 0 ? () => patch((draft) => { const [item] = draft.content.ctas.splice(index, 1); draft.content.ctas.splice(index - 1, 0, item!); }, "hero:ctas-move") : undefined}
            onMoveDown={index < content.ctas.length - 1 ? () => patch((draft) => { const [item] = draft.content.ctas.splice(index, 1); draft.content.ctas.splice(index + 1, 0, item!); }, "hero:ctas-move") : undefined}
          >
            <Field label="Label">
              <TextInput
                value={cta.label}
                maxLength={40}
                onChange={(event) => patch((draft) => void (draft.content.ctas[index]!.label = event.target.value), `hero:cta${index}:label`)}
              />
            </Field>
            <Field label="Link" hint="#section, https://… or mailto:">
              <TextInput
                value={cta.href}
                onChange={(event) => patch((draft) => void (draft.content.ctas[index]!.href = event.target.value), `hero:cta${index}:href`)}
              />
            </Field>
          </ItemCard>
        ))}
      </ListShell>

      <Field label="Background">
        <Select
          value={content.background}
          options={BG_OPTIONS}
          onChange={(value) => patch((draft) => void (draft.content.background = value), "hero:background")}
        />
      </Field>

      {content.background === "image" ? (
        <Field label="Background image URL">
          <TextInput
            value={content.backgroundImage ?? ""}
            placeholder="https://…"
            onChange={(event) => patch((draft) => { const value = event.target.value; draft.content.backgroundImage = value || undefined; }, "hero:bg-image")}
          />
        </Field>
      ) : null}

      <Field label="Photo URL" hint={`falls back to "${doc.meta.name ? initialsOf(doc.meta.name) : "•"}" initials`}>
        <TextInput
          value={content.avatar ?? ""}
          placeholder="https://…"
          onChange={(event) => patch((draft) => { const value = event.target.value; draft.content.avatar = value || undefined; }, "hero:avatar")}
        />
      </Field>
    </div>
  );
}

function initialsOf(name: string): string {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0]!.toUpperCase()).join("");
}

/* ---------------------------------- about --------------------------------- */

function AboutEditor({
  section,
  patch,
}: {
  section: AboutSection;
  patch: (mutate: (draft: AboutSection) => void, key: string) => void;
}) {
  const { content } = section;
  return (
    <div className="space-y-3.5">
      <TextSizeGroup section={section} patch={patch} />
        <PlacementGroup section={section} patch={patch} />
      <Field label="Heading">
        <TextInput
          value={content.heading}
          maxLength={80}
          onChange={(event) => patch((draft) => void (draft.content.heading = event.target.value), "about:heading")}
        />
      </Field>

      <Field label="Body" hint="**bold** *italic* `code` [links](https://…) - lists">
        <TextArea
          rows={8}
          value={content.body}
          onChange={(event) => patch((draft) => void (draft.content.body = event.target.value), "about:body")}
        />
      </Field>

      <ListShell
        label="Highlights"
        count={content.highlights.length}
        max={8}
        onAdd={() => patch((draft) => void draft.content.highlights.push("New highlight"), "about:highlights-add")}
      >
        {content.highlights.map((highlight, index) => (
          <div key={index} className="flex items-center gap-2">
            <TextInput
              value={highlight}
              maxLength={120}
              onChange={(event) => patch((draft) => void (draft.content.highlights[index] = event.target.value), `about:hl${index}`)}
            />
            <button
              type="button"
              aria-label="Remove highlight"
              onClick={() => patch((draft) => void draft.content.highlights.splice(index, 1), "about:highlights-remove")}
              className="h-8 w-8 shrink-0 rounded border border-line text-xs text-red-400 transition hover:border-red-500"
            >
              ×
            </button>
          </div>
        ))}
      </ListShell>

      <Field label="Image URL" hint="optional">
        <TextInput
          value={content.image ?? ""}
          placeholder="https://…"
          onChange={(event) => patch((draft) => { const value = event.target.value; draft.content.image = value || undefined; }, "about:image")}
        />
      </Field>
    </div>
  );
}

/* -------------------------------- projects -------------------------------- */

function ProjectsEditor({
  section,
  patch,
}: {
  section: ProjectsSection;
  patch: (mutate: (draft: ProjectsSection) => void, key: string) => void;
}) {
  const { content } = section;
  return (
    <div className="space-y-3.5">
      <TextSizeGroup section={section} patch={patch} />
        <PlacementGroup section={section} patch={patch} />
      <Field label="Heading">
        <TextInput
          value={content.heading}
          maxLength={80}
          onChange={(event) => patch((draft) => void (draft.content.heading = event.target.value), "projects:heading")}
        />
      </Field>

      <ListShell
        label="Projects"
        count={content.items.length}
        max={24}
        onAdd={() =>
          patch(
            (draft) =>
              void draft.content.items.push({
                title: "New project",
                description: "",
                tags: [],
                links: [],
                featured: false,
              }),
            "projects:items-add",
          )
        }
      >
        {content.items.map((item, index) => (
          <ItemCard
            key={index}
            title={item.title || `Project ${index + 1}`}
            onRemove={() => patch((draft) => void draft.content.items.splice(index, 1), "projects:items-remove")}
            onMoveUp={index > 0 ? () => patch((draft) => { const [moved] = draft.content.items.splice(index, 1); draft.content.items.splice(index - 1, 0, moved!); }, "projects:items-move") : undefined}
            onMoveDown={index < content.items.length - 1 ? () => patch((draft) => { const [moved] = draft.content.items.splice(index, 1); draft.content.items.splice(index + 1, 0, moved!); }, "projects:items-move") : undefined}
          >
            <Field label="Title">
              <TextInput
                value={item.title}
                maxLength={120}
                onChange={(event) => patch((draft) => void (draft.content.items[index]!.title = event.target.value), `projects:p${index}:title`)}
              />
            </Field>
            <Field label="Description" hint={`${item.description.length}/400`}>
              <TextArea
                rows={3}
                maxLength={400}
                value={item.description}
                onChange={(event) => patch((draft) => void (draft.content.items[index]!.description = event.target.value), `projects:p${index}:description`)}
              />
            </Field>
            <Field label="Tags" hint="comma separated">
              <TextInput
                value={csv.join(item.tags)}
                placeholder="React, Design"
                onChange={(event) => patch((draft) => void (draft.content.items[index]!.tags = csv.split(event.target.value)), `projects:p${index}:tags`)}
              />
            </Field>
            <Field label="Image URL" hint="optional — gradient placeholder otherwise">
              <TextInput
                value={item.image ?? ""}
                placeholder="https://…"
                onChange={(event) => patch((draft) => { const value = event.target.value; draft.content.items[index]!.image = value || undefined; }, `projects:p${index}:image`)}
              />
            </Field>

            <ListShell
              label="Links"
              count={item.links.length}
              max={4}
              onAdd={() => patch((draft) => void draft.content.items[index]!.links.push({ label: "View", href: "https://" }), `projects:p${index}:links-add`)}
            >
              {item.links.map((link, linkIndex) => (
                <div key={linkIndex} className="flex items-center gap-2">
                  <TextInput
                    value={link.label}
                    maxLength={40}
                    className="w-24 shrink-0"
                    onChange={(event) => patch((draft) => void (draft.content.items[index]!.links[linkIndex]!.label = event.target.value), `projects:p${index}:l${linkIndex}:label`)}
                  />
                  <TextInput
                    value={link.href}
                    onChange={(event) => patch((draft) => void (draft.content.items[index]!.links[linkIndex]!.href = event.target.value), `projects:p${index}:l${linkIndex}:href`)}
                  />
                  <button
                    type="button"
                    aria-label="Remove link"
                    onClick={() => patch((draft) => void draft.content.items[index]!.links.splice(linkIndex, 1), `projects:p${index}:links-remove`)}
                    className="h-8 w-8 shrink-0 rounded border border-line text-xs text-red-400 transition hover:border-red-500"
                  >
                    ×
                  </button>
                </div>
              ))}
            </ListShell>

            <Toggle
              checked={item.featured}
              label="Featured (larger in bento layouts)"
              onChange={(checked) => patch((draft) => void (draft.content.items[index]!.featured = checked), `projects:p${index}:featured`)}
            />
          </ItemCard>
        ))}
      </ListShell>
    </div>
  );
}

/* --------------------------------- skills --------------------------------- */

function SkillsEditor({
  section,
  patch,
}: {
  section: SkillsSection;
  patch: (mutate: (draft: SkillsSection) => void, key: string) => void;
}) {
  const { content } = section;
  return (
    <div className="space-y-3.5">
      <TextSizeGroup section={section} patch={patch} />
        <PlacementGroup section={section} patch={patch} />
      <Field label="Heading">
        <TextInput
          value={content.heading}
          maxLength={80}
          onChange={(event) => patch((draft) => void (draft.content.heading = event.target.value), "skills:heading")}
        />
      </Field>

      <ListShell
        label="Groups"
        count={content.groups.length}
        max={8}
        onAdd={() => patch((draft) => void draft.content.groups.push({ label: "New group", items: [] }), "skills:groups-add")}
      >
        {content.groups.map((group, index) => (
          <ItemCard
            key={index}
            title={group.label || `Group ${index + 1}`}
            onRemove={() => patch((draft) => void draft.content.groups.splice(index, 1), "skills:groups-remove")}
            onMoveUp={index > 0 ? () => patch((draft) => { const [moved] = draft.content.groups.splice(index, 1); draft.content.groups.splice(index - 1, 0, moved!); }, "skills:groups-move") : undefined}
            onMoveDown={index < content.groups.length - 1 ? () => patch((draft) => { const [moved] = draft.content.groups.splice(index, 1); draft.content.groups.splice(index + 1, 0, moved!); }, "skills:groups-move") : undefined}
          >
            <Field label="Group label">
              <TextInput
                value={group.label}
                maxLength={60}
                onChange={(event) => patch((draft) => void (draft.content.groups[index]!.label = event.target.value), `skills:g${index}:label`)}
              />
            </Field>
            <Field label="Skills" hint="comma separated">
              <TextArea
                rows={2}
                value={csv.join(group.items)}
                onChange={(event) => patch((draft) => void (draft.content.groups[index]!.items = csv.split(event.target.value)), `skills:g${index}:items`)}
              />
            </Field>
          </ItemCard>
        ))}
      </ListShell>
    </div>
  );
}

/* ------------------------------- experience ------------------------------- */

function ExperienceEditor({
  section,
  patch,
}: {
  section: ExperienceSection;
  patch: (mutate: (draft: ExperienceSection) => void, key: string) => void;
}) {
  const { content } = section;
  return (
    <div className="space-y-3.5">
      <TextSizeGroup section={section} patch={patch} />
        <PlacementGroup section={section} patch={patch} />
      <Field label="Heading">
        <TextInput
          value={content.heading}
          maxLength={80}
          onChange={(event) => patch((draft) => void (draft.content.heading = event.target.value), "experience:heading")}
        />
      </Field>

      <ListShell
        label="Roles"
        count={content.items.length}
        max={20}
        onAdd={() =>
          patch(
            (draft) => void draft.content.items.push({ role: "New role", org: "", start: "", end: "", summary: "", bullets: [] }),
            "experience:items-add",
          )
        }
      >
        {content.items.map((item, index) => (
          <ItemCard
            key={index}
            title={item.role || `Role ${index + 1}`}
            onRemove={() => patch((draft) => void draft.content.items.splice(index, 1), "experience:items-remove")}
            onMoveUp={index > 0 ? () => patch((draft) => { const [moved] = draft.content.items.splice(index, 1); draft.content.items.splice(index - 1, 0, moved!); }, "experience:items-move") : undefined}
            onMoveDown={index < content.items.length - 1 ? () => patch((draft) => { const [moved] = draft.content.items.splice(index, 1); draft.content.items.splice(index + 1, 0, moved!); }, "experience:items-move") : undefined}
          >
            <div className="grid grid-cols-2 gap-2">
              <Field label="Role">
                <TextInput
                  value={item.role}
                  maxLength={120}
                  onChange={(event) => patch((draft) => void (draft.content.items[index]!.role = event.target.value), `experience:p${index}:role`)}
                />
              </Field>
              <Field label="Organisation">
                <TextInput
                  value={item.org}
                  maxLength={120}
                  onChange={(event) => patch((draft) => void (draft.content.items[index]!.org = event.target.value), `experience:p${index}:org`)}
                />
              </Field>
              <Field label="Start" hint="2022">
                <TextInput
                  value={item.start}
                  maxLength={24}
                  onChange={(event) => patch((draft) => void (draft.content.items[index]!.start = event.target.value), `experience:p${index}:start`)}
                />
              </Field>
              <Field label="End" hint="or Present">
                <TextInput
                  value={item.end}
                  maxLength={24}
                  onChange={(event) => patch((draft) => void (draft.content.items[index]!.end = event.target.value), `experience:p${index}:end`)}
                />
              </Field>
            </div>
            <Field label="Summary" hint="optional">
              <TextArea
                rows={2}
                maxLength={600}
                value={item.summary}
                onChange={(event) => patch((draft) => void (draft.content.items[index]!.summary = event.target.value), `experience:p${index}:summary`)}
              />
            </Field>
            <Field label="Bullets" hint="one per line">
              <TextArea
                rows={3}
                value={lines.join(item.bullets)}
                onChange={(event) => patch((draft) => void (draft.content.items[index]!.bullets = lines.split(event.target.value)), `experience:p${index}:bullets`)}
              />
            </Field>
          </ItemCard>
        ))}
      </ListShell>
    </div>
  );
}

/* ---------------------------------- poster -------------------------------- */

const POSTER_ASPECT_OPTIONS = [
  { value: "16/9", label: "16:9" },
  { value: "21/9", label: "21:9" },
  { value: "4/3", label: "4:3" },
  { value: "1/1", label: "1:1" },
  { value: "full", label: "Full height" },
] as const;

const POSTER_BG_OPTIONS = [
  { value: "surface", label: "Surface" },
  { value: "accent", label: "Accent" },
  { value: "gradient", label: "Gradient" },
] as const;

const POSTER_KIND_LABELS: Record<PosterElement["kind"], string> = {
  text: "Text",
  image: "Image",
  button: "Button",
  shape: "Shape",
};

function PosterEditor({
  section,
  patch,
}: {
  section: PosterSection;
  patch: (mutate: (draft: PosterSection) => void, key: string) => void;
}) {
  const selectedElement = useEditorStore((state) => state.selectedElement);
  const { content } = section;

  function updateElement(elId: string, mutate: (el: PosterElement) => void, key: string): void {
    patch((draft) => {
      const el = draft.content.elements.find((entry) => entry.id === elId);
      if (el) mutate(el);
    }, key);
  }

  function addElement(kind: PosterElement["kind"]): void {
    patch((draft) => {
      const base = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, kind };
      const defaults: Record<PosterElement["kind"], Partial<PosterElement>> = {
        text: { text: "New text", w: 50, h: 14, fontSize: 3, y: 10 },
        image: { src: "https://picsum.photos/seed/poster/900/600", w: 42, h: 46, y: 30 },
        button: { text: "Click me", href: "#projects", w: 22, h: 12, y: 70 },
        shape: { background: "#7c5cff", radius: 12, w: 26, h: 26, y: 45 },
      };
      draft.content.elements.push({ ...base, ...defaults[kind] } as PosterElement);
    }, `poster:add:${kind}`);
  }

  function removeElement(elId: string): void {
    patch((draft) => {
      draft.content.elements = draft.content.elements.filter((entry) => entry.id !== elId);
    }, "poster:remove");
    if (selectedElement === elId) useEditorStore.getState().selectElement(null);
  }

  function reorder(elId: string, direction: -1 | 1): void {
    patch((draft) => {
      const el = draft.content.elements.find((entry) => entry.id === elId);
      if (el) el.z = Math.max(0, Math.min(30, el.z + direction));
    }, `poster:z:${elId}`);
  }

  const selected = content.elements.find((entry) => entry.id === selectedElement) ?? null;

  return (
    <div className="space-y-3.5">
      <div className="grid grid-cols-2 gap-2">
        <Field label="Aspect">
          <Select
            value={content.aspect}
            options={POSTER_ASPECT_OPTIONS}
            onChange={(value) => patch((draft) => void (draft.content.aspect = value), "poster:aspect")}
          />
        </Field>
        <Field label="Backdrop">
          <Select
            value={content.background}
            options={POSTER_BG_OPTIONS}
            onChange={(value) => patch((draft) => void (draft.content.background = value), "poster:bg")}
          />
        </Field>
      </div>

      <p className="rounded-lg border border-line bg-card/60 p-2.5 text-[11px] leading-snug text-fg-faint">
        Drag elements on the canvas to move them; use the handle to resize.
        {selected ? " The selected element edits below." : ""}
      </p>

      <ListShell
        label="Elements"
        count={content.elements.length}
        max={24}
        onAdd={() => addElement("text")}
      >
        {content.elements.map((el) => (
          <ItemCard
            key={el.id}
            title={`${POSTER_KIND_LABELS[el.kind]}${selected?.id === el.id ? " (selected)" : ""}`}
            onRemove={() => removeElement(el.id)}
          >
            <div className="mb-2 flex gap-1.5">
              {(["text", "image", "button", "shape"] as const).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  onClick={() => addElement(kind)}
                  className="rounded-md border border-line px-2 py-0.5 text-[10px] text-fg-muted transition hover:border-brand-500 hover:text-brand-500"
                >
                  + {POSTER_KIND_LABELS[kind]}
                </button>
              ))}
            </div>

            {el.kind === "text" || el.kind === "button" ? (
              <Field label={el.kind === "button" ? "Label" : "Text"}>
                <TextArea
                  rows={2}
                  value={el.text ?? ""}
                  onChange={(event) => updateElement(el.id, (draft) => void (draft.text = event.target.value), `poster:${el.id}:text`)}
                />
              </Field>
            ) : null}

            {el.kind === "button" ? (
              <Field label="Link" hint="#section, https://… or mailto:">
                <TextInput
                  value={el.href ?? ""}
                  onChange={(event) => updateElement(el.id, (draft) => void (draft.href = event.target.value || undefined), `poster:${el.id}:href`)}
                />
              </Field>
            ) : null}

            {el.kind === "image" ? (
              <Field label="Image URL">
                <TextInput
                  value={el.src ?? ""}
                  placeholder="https://…"
                  onChange={(event) => updateElement(el.id, (draft) => void (draft.src = event.target.value || undefined), `poster:${el.id}:src`)}
                />
              </Field>
            ) : null}

            {el.kind === "text" || el.kind === "button" ? (
              <Field label="Font size" hint="scales with the poster">
                <Slider
                  ariaLabel="Font size"
                  value={el.fontSize}
                  min={0.5}
                  max={12}
                  step={0.1}
                  onChange={(value) => updateElement(el.id, (draft) => void (draft.fontSize = value), `poster:${el.id}:fontSize`)}
                  format={(value) => `${value.toFixed(1)}`}
                />
              </Field>
            ) : null}

            {el.kind === "shape" || el.kind === "button" ? (
              <SwatchField
                label="Fill"
                value={el.background ?? "#7c5cff"}
                onChange={(value) => updateElement(el.id, (draft) => void (draft.background = value), `poster:${el.id}:bg`)}
              />
            ) : null}

            {el.kind === "text" ? (
              <SwatchField
                label="Text colour"
                value={el.color ?? "#ffffff"}
                onChange={(value) => updateElement(el.id, (draft) => void (draft.color = value), `poster:${el.id}:color`)}
              />
            ) : null}

            <div className="flex items-center gap-1.5 text-[11px] text-fg-faint">
              <span>Layer</span>
              <button
                type="button"
                aria-label="Bring forward"
                onClick={() => reorder(el.id, 1)}
                className="rounded border border-line px-1.5 py-0.5 transition hover:border-line-strong"
              >
                ↑
              </button>
              <button
                type="button"
                aria-label="Send backward"
                onClick={() => reorder(el.id, -1)}
                className="rounded border border-line px-1.5 py-0.5 transition hover:border-line-strong"
              >
                ↓
              </button>
              <span className="ml-auto tabular-nums">
                {Math.round(el.x)},{Math.round(el.y)} · {Math.round(el.w)}×{Math.round(el.h)}
              </span>
            </div>
          </ItemCard>
        ))}
      </ListShell>
    </div>
  );
}

/* --------------------------------- contact -------------------------------- */

const SOCIAL_OPTIONS = SOCIAL_LABELS.map((label) => ({ value: label, label }));

function ContactEditor({
  section,
  patch,
}: {
  section: ContactSection;
  patch: (mutate: (draft: ContactSection) => void, key: string) => void;
}) {
  const { content } = section;
  return (
    <div className="space-y-3.5">
      <TextSizeGroup section={section} patch={patch} />
        <PlacementGroup section={section} patch={patch} />
      <Field label="Heading">
        <TextInput
          value={content.heading}
          maxLength={80}
          onChange={(event) => patch((draft) => void (draft.content.heading = event.target.value), "contact:heading")}
        />
      </Field>
      <Field label="Blurb">
        <TextArea
          rows={3}
          maxLength={400}
          value={content.blurb}
          onChange={(event) => patch((draft) => void (draft.content.blurb = event.target.value), "contact:blurb")}
        />
      </Field>
      <Field label="Email" hint="renders as a button">
        <TextInput
          type="email"
          value={content.email}
          onChange={(event) => patch((draft) => void (draft.content.email = event.target.value), "contact:email")}
        />
      </Field>

      <ListShell
        label="Social links"
        count={content.socials.length}
        max={8}
        onAdd={() => patch((draft) => void draft.content.socials.push({ label: "GitHub", url: "https://" }), "contact:socials-add")}
      >
        {content.socials.map((social, index) => (
          <ItemCard
            key={index}
            title={social.label}
            onRemove={() => patch((draft) => void draft.content.socials.splice(index, 1), "contact:socials-remove")}
          >
            <Field label="Platform">
              <Select
                value={social.label}
                options={SOCIAL_OPTIONS}
                onChange={(value) => patch((draft) => void (draft.content.socials[index]!.label = value), `contact:s${index}:label`)}
              />
            </Field>
            <Field label="URL">
              <TextInput
                value={social.url}
                onChange={(event) => patch((draft) => void (draft.content.socials[index]!.url = event.target.value), `contact:s${index}:url`)}
              />
            </Field>
          </ItemCard>
        ))}
      </ListShell>
    </div>
  );
}
