"use client";

import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { SECTION_TYPES, type SectionType } from "@pf/schema";
import { useEditorStore } from "@/lib/store/editor";

const TYPE_LABELS: Record<SectionType, string> = {
  hero: "Hero",
  about: "About",
  projects: "Projects",
  skills: "Skills",
  experience: "Experience",
  contact: "Contact",
};

export function SectionList() {
  const doc = useEditorStore((state) => state.doc);
  const selectedId = useEditorStore((state) => state.selectedSectionId);
  const selectSection = useEditorStore((state) => state.selectSection);
  const moveSection = useEditorStore((state) => state.moveSection);
  const addSection = useEditorStore((state) => state.addSection);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const fromIndex = doc.sections.findIndex((section) => section.id === active.id);
    const toIndex = doc.sections.findIndex((section) => section.id === over.id);
    moveSection(fromIndex, toIndex);
  }

  return (
    <aside className="flex w-60 shrink-0 flex-col border-r border-ink-700 bg-ink-900">
      <div className="border-b border-ink-700 px-3 py-2 text-xs font-semibold tracking-wide text-neutral-500 uppercase">
        Sections
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext
            items={doc.sections.map((section) => section.id)}
            strategy={verticalListSortingStrategy}
          >
            <ul className="space-y-1.5">
              {doc.sections.map((section, index) => (
                <SortableSection
                  key={section.id}
                  id={section.id}
                  label={TYPE_LABELS[section.type]}
                  sublabel={section.layout}
                  hidden={!section.visible}
                  selected={section.id === selectedId}
                  index={index}
                  onSelect={() => selectSection(section.id)}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      </div>

      <div className="border-t border-ink-700 p-2">
        <p className="mb-1.5 px-1 text-[10px] font-semibold tracking-wide text-neutral-600 uppercase">
          Add section
        </p>
        <div className="grid grid-cols-3 gap-1.5">
          {SECTION_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => addSection(type)}
              className="rounded-md border border-ink-700 px-1 py-1.5 text-[11px] text-neutral-300 transition hover:border-brand-500 hover:text-brand-400"
            >
              + {TYPE_LABELS[type]}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}

function SortableSection({
  id,
  label,
  sublabel,
  hidden,
  selected,
  index,
  onSelect,
}: {
  id: string;
  label: string;
  sublabel: string;
  hidden: boolean;
  selected: boolean;
  index: number;
  onSelect: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
  });
  const removeSection = useEditorStore((state) => state.removeSection);
  const duplicateSection = useEditorStore((state) => state.duplicateSection);

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={isDragging ? "relative z-10 opacity-80" : "relative"}
    >
      <div
        className={`flex items-center gap-1 rounded-lg border px-2 py-1.5 transition ${
          selected
            ? "border-brand-500 bg-brand-500/10"
            : "border-ink-700 bg-ink-900/40 hover:border-neutral-600"
        } ${hidden ? "opacity-50" : ""}`}
      >
        <button
          type="button"
          aria-label={`Reorder ${label}`}
          {...attributes}
          {...listeners}
          className="cursor-grab touch-none px-0.5 text-neutral-600 hover:text-neutral-300 active:cursor-grabbing"
        >
          ⠿
        </button>

        <button type="button" onClick={onSelect} className="min-w-0 flex-1 text-left">
          <span className="block truncate text-xs font-medium text-neutral-200">
            {index + 1}. {label}
            {hidden ? " (hidden)" : ""}
          </span>
          <span className="block truncate text-[10px] text-neutral-600">{sublabel}</span>
        </button>

        <button
          type="button"
          aria-label={`Duplicate ${label}`}
          title="Duplicate"
          onClick={() => duplicateSection(id)}
          className="px-1 text-xs text-neutral-600 transition hover:text-neutral-300"
        >
          ⧉
        </button>
        <button
          type="button"
          aria-label={`Delete ${label}`}
          title="Delete"
          onClick={() => {
            if (window.confirm(`Delete the ${label} section? You can undo this.`)) {
              removeSection(id);
            }
          }}
          className="px-1 text-xs text-neutral-600 transition hover:text-red-400"
        >
          ×
        </button>
      </div>
    </li>
  );
}
