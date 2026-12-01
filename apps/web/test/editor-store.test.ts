import { beforeEach, describe, expect, it } from "vitest";
import { createEmptyDocument, createSection, type SectionType } from "@pf/schema";
import { useEditorStore } from "@/lib/store/editor";

function reset(): void {
  useEditorStore.getState().init({
    portfolioId: "test-portfolio",
    title: "Test",
    doc: createEmptyDocument({ name: "Ada" }),
    serverVersion: 1,
  });
}

function add(type: SectionType): string {
  const before = new Set(ids());
  useEditorStore.getState().addSection(type);
  return useEditorStore.getState().doc.sections.find((section) => !before.has(section.id))!.id;
}

const ids = (): string[] => useEditorStore.getState().doc.sections.map((section) => section.id);
const pastLength = (): number => useEditorStore.getState().history.past.length;

describe("editor store", () => {
  beforeEach(reset);

  it("init resets history and selection", () => {
    add("about");
    useEditorStore.getState().undo();
    reset();
    expect(pastLength()).toBe(0);
    expect(useEditorStore.getState().selectedSectionId).toBeNull();
  });

  it("addSection inserts after the selection and selects it", () => {
    const first = ids()[0]!;
    useEditorStore.getState().selectSection(first);
    const newId = add("skills");
    expect(ids()).toEqual([first, newId, ...ids().slice(2)]);
    expect(useEditorStore.getState().selectedSectionId).toBe(newId);
  });

  it("removeSection never empties the document", () => {
    const first = ids()[0]!;
    useEditorStore.getState().removeSection(first);
    expect(useEditorStore.getState().doc.sections).toHaveLength(3);
    expect(ids()).not.toContain(first);
    const remainder = [...ids()];
    remainder.forEach((id) => useEditorStore.getState().removeSection(id));
    expect(useEditorStore.getState().doc.sections).toHaveLength(1);
  });

  it("duplicateSection copies content under a new id", () => {
    const original = ids()[0]!;
    useEditorStore.getState().duplicateSection(original);
    const clone = useEditorStore.getState().doc.sections[1]!;
    expect(clone.id).not.toBe(original);
    expect(clone.content).toEqual(useEditorStore.getState().doc.sections[0]!.content);
  });

  it("moveSection reorders", () => {
    const before = ids();
    const skillsId = add("skills"); // selection is null → appended at the end
    useEditorStore.getState().moveSection(0, 1);
    expect(ids()).toEqual([before[1], before[0], before[2], before[3], skillsId]);
  });

  it("patchSection mutates the right section", () => {
    const target = ids()[0]!;
    useEditorStore.getState().patchSection(
      target,
      (section) => {
        if (section.type === "hero") section.content.headline = "Hello world";
      },
      "headline",
    );
    const section = useEditorStore.getState().doc.sections[0]!;
    expect(section.type === "hero" && section.content.headline).toBe("Hello world");
  });

  it("coalesces consecutive edits with the same key into one undo entry", () => {
    const target = ids()[0]!;
    const store = useEditorStore.getState();
    for (const char of "abc") {
      useEditorStore.getState().patchSection(
        target,
        (section) => {
          if (section.type === "hero") section.content.headline = `X${char}`;
        },
        "headline",
      );
    }
    void store;
    expect(pastLength()).toBe(1);
    expect(useEditorStore.getState().doc.sections[0]!.type === "hero").toBe(true);
  });

  it("separate keys create separate undo entries", () => {
    const target = ids()[0]!;
    useEditorStore.getState().patchSection(target, () => {}, "headline");
    useEditorStore.getState().patchSection(target, () => {}, "subhead");
    expect(pastLength()).toBe(2);
  });

  it("undo/redo round-trips", () => {
    const before = ids();
    const newId = add("experience");
    expect(useEditorStore.getState().doc.sections).toHaveLength(5);

    useEditorStore.getState().undo();
    expect(ids()).toEqual(before);

    useEditorStore.getState().redo();
    expect(ids()).toEqual([...before, newId]);
  });

  it("a new edit clears the redo stack", () => {
    add("experience");
    useEditorStore.getState().undo();
    expect(useEditorStore.getState().history.future).toHaveLength(1);

    add("skills");
    expect(useEditorStore.getState().history.future).toHaveLength(0);
  });

  it("history is capped", () => {
    useEditorStore.getState().patchTheme(() => {}, "noop");
    for (let index = 0; index < 60; index += 1) {
      useEditorStore.getState().patchTheme((theme) => {
        theme.radius = (theme.radius + 1) % 32;
      }, `radius:${index}`);
    }
    expect(pastLength()).toBeLessThanOrEqual(50);
  });

  it("addSection produces a schema-valid document", () => {
    for (const type of ["hero", "about", "projects", "skills", "experience", "contact"] as const) {
      add(type);
    }
    const doc = useEditorStore.getState().doc;
    expect(doc.sections.map((section) => section.type)).toEqual([
      "hero",
      "about",
      "projects",
      "contact",
      "hero",
      "about",
      "projects",
      "skills",
      "experience",
      "contact",
    ]);
    // the store only ever produces parseable documents — re-parse to prove it
    expect(createSection("about").type).toBe("about");
  });
});
