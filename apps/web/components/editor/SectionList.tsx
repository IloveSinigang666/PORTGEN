"use client";

import { useState, type ReactElement } from "react";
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
  poster: "Poster",
};

/** Per-type accent + tiny geometric icon (dependency-free). */
const TYPE_STYLE: Record<SectionType, { color: string; icon: ReactElement }> = {
  hero: {
    color: "#7c5cff",
    icon: <path d="M3 13h18M6 13V7h5v6M13 13V9h5v4" strokeLinecap="round" strokeLinejoin="round" />,
  },
  about: {
    color: "#22d3ee",
    icon: <path d="M12 11v6M12 7.5v.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" strokeLinecap="round" strokeLinejoin="round" />,
  },
  projects: {
    color: "#f59e0b",
    icon: <path d="M3 7h4l2-2h6l2 2h4v12H3V7ZM9 13a3 3 0 1 0 6 0 3 3 0 0 0-6 0Z" strokeLinecap="round" strokeLinejoin="round" />,
  },
  skills: {
    color: "#34d399",
    icon: <path d="M12 3l2.4 4.9L20 8.6l-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.6-.7L12 3Z" strokeLinecap="round" strokeLinejoin="round" />,
  },
  experience: {
    color: "#f472b6",
    icon: <path d="M4 7h16v13H4V7ZM9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M4 12h16" strokeLinecap="round" strokeLinejoin="round" />,
  },
  contact: {
    color: "#60a5fa",
    icon: <path d="M4 6h16v12H4V6Zm0 1l8 6 8-6" strokeLinecap="round" strokeLinejoin="round" />,
  },
  poster: {
    color: "#f97316",
    icon: <path d="M4 4h16v16H4V4Zm5 5h6M9 13h6M9 16h4" strokeLinecap="round" strokeLinejoin="round" />,
  },
};

export function SectionList() {
  const doc = useEditorStore((state) => state.doc);
  const selectedId = useEditorStore((state) => state.selectedSectionId);
  const selectSection = useEditorStore((state) => state.selectSection);
  const moveSection = useEditorStore((state) => state.moveSection);
  const addSection = useEditorStore((state) => state.addSection);
  const [adding, setAdding] = useState(false);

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
    <aside className="flex w-[272px] shrink-0 flex-col border-r border-line bg-panel">
      <div className="border-b border-line px-4 py-3 text-[13px] font-semibold text-fg">
        Sections
        <span className="ml-1.5 text-xs font-normal text-fg-faint">{doc.sections.length}</span>
      </div>

      <div className="flex-1 overflow-y-auto p-2.5">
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
                  type={section.type}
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

      <div className="border-t border-line p-2.5">
        {adding ? (
          <div className="grid grid-cols-2 gap-1.5">
            {SECTION_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => {
                  addSection(type);
                  setAdding(false);
                }}
                className="flex items-center gap-1.5 rounded-lg border border-line bg-card px-2 py-2 text-xs text-fg transition hover:border-brand-500 hover:bg-card-hover"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={TYPE_STYLE[type].color} strokeWidth="2" aria-hidden="true">
                  {TYPE_STYLE[type].icon}
                </svg>
                {TYPE_LABELS[type]}
              </button>
            ))}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-line py-2.5 text-[13px] font-medium text-fg-muted transition hover:border-brand-500 hover:text-brand-500"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Add section
          </button>
        )}
      </div>
    </aside>
  );
}

function SortableSection({
  id,
  type,
  label,
  sublabel,
  hidden,
  selected,
  index,
  onSelect,
}: {
  id: string;
  type: SectionType;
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
  const patchSection = useEditorStore((state) => state.patchSection);
  const style = TYPE_STYLE[type];

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={isDragging ? "relative z-10 opacity-80" : "relative"}
    >
      <div
        className={`group flex items-center gap-2 rounded-xl border px-2 py-2 transition ${
          selected
            ? "border-brand-500 bg-accent-soft"
            : "border-line bg-card hover:border-line-strong hover:bg-card-hover"
        } ${hidden ? "opacity-50" : ""}`}
      >
        <button
          type="button"
          aria-label={`Reorder ${label}`}
          {...attributes}
          {...listeners}
          className="cursor-grab touch-none text-fg-faint opacity-0 transition group-hover:opacity-100 hover:text-fg active:cursor-grabbing focus-visible:opacity-100"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <circle cx="9" cy="6" r="1.6" />
            <circle cx="15" cy="6" r="1.6" />
            <circle cx="9" cy="12" r="1.6" />
            <circle cx="15" cy="12" r="1.6" />
            <circle cx="9" cy="18" r="1.6" />
            <circle cx="15" cy="18" r="1.6" />
          </svg>
        </button>

        <span
          aria-hidden="true"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
          style={{ backgroundColor: `${style.color}1f`, color: style.color }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {style.icon}
          </svg>
        </span>

        <button type="button" onClick={onSelect} className="min-w-0 flex-1 text-left">
          <span className="block truncate text-[13px] font-medium text-fg">
            {index + 1}. {label}
            {hidden ? <span className="font-normal text-fg-faint"> (hidden)</span> : ""}
          </span>
          <span className="block truncate text-[11px] text-fg-faint">{sublabel}</span>
        </button>

        <span className="flex items-center opacity-0 transition group-hover:opacity-100 focus-within:opacity-100">
          <button
            type="button"
            aria-label={hidden ? `Show ${label}` : `Hide ${label}`}
            title={hidden ? "Show" : "Hide"}
            onClick={() =>
              patchSection(id, (draft) => void (draft.visible = hidden), `section:${id}:visible`)
            }
            className="px-1 text-fg-faint transition hover:text-fg"
          >
            {hidden ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" />
                <circle cx="12" cy="12" r="2.5" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" />
                <path d="M4 4l16 16" />
              </svg>
            )}
          </button>
          <button
            type="button"
            aria-label={`Duplicate ${label}`}
            title="Duplicate"
            onClick={() => duplicateSection(id)}
            className="px-1 text-fg-faint transition hover:text-fg"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="9" y="9" width="11" height="11" rx="2" />
              <path d="M5 15V5a2 2 0 0 1 2-2h10" />
            </svg>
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
            className="px-1 text-fg-faint transition hover:text-red-400"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13M10 11v6M14 11v6" />
            </svg>
          </button>
        </span>
      </div>
    </li>
  );
}
