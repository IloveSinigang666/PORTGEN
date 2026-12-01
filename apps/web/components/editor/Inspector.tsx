"use client";

import { useEditorStore } from "@/lib/store/editor";
import { ContentTab } from "./tabs/content-tab";
import { StyleTab } from "./tabs/style-tab";
import { MotionTab } from "./tabs/motion-tab";
import { IntroTab } from "./tabs/intro-tab";
import { EffectsTab } from "./tabs/effects-tab";

const TABS = [
  { id: "content", label: "Content" },
  { id: "style", label: "Style" },
  { id: "motion", label: "Motion" },
  { id: "intro", label: "Intro" },
  { id: "effects", label: "FX" },
] as const;

export function Inspector() {
  const activeTab = useEditorStore((state) => state.activeTab);
  const setActiveTab = useEditorStore((state) => state.setActiveTab);
  const selectedId = useEditorStore((state) => state.selectedSectionId);

  return (
    <aside className="flex w-80 shrink-0 flex-col border-l border-ink-700 bg-ink-900">
      <div className="flex items-center justify-between border-b border-ink-700 px-3 py-2">
        <div className="flex gap-1">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                activeTab === tab.id
                  ? "bg-brand-500/15 text-brand-400"
                  : "text-neutral-400 hover:text-neutral-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        {selectedId ? (
          <span
            className="font-mono text-[10px] text-neutral-600"
            title={selectedId}
          >
            {selectedId.slice(0, 8)}
          </span>
        ) : null}
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        {activeTab === "content" ? <ContentTab /> : null}
        {activeTab === "style" ? <StyleTab /> : null}
        {activeTab === "motion" ? <MotionTab /> : null}
        {activeTab === "intro" ? <IntroTab /> : null}
        {activeTab === "effects" ? <EffectsTab /> : null}
      </div>
    </aside>
  );
}
