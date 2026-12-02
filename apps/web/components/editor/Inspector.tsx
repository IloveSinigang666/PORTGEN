"use client";

import type { ReactElement } from "react";
import { useEditorStore } from "@/lib/store/editor";
import { ContentTab } from "./tabs/content-tab";
import { StyleTab } from "./tabs/style-tab";
import { MotionTab } from "./tabs/motion-tab";
import { IntroTab } from "./tabs/intro-tab";
import { EffectsTab } from "./tabs/effects-tab";

const TAB_ICONS: Record<string, ReactElement> = {
  content: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 6h16M4 12h10M4 18h13" />
    </svg>
  ),
  style: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-.7-1.8-.7-2.8c0-1.2.9-2.2 2.2-2.2H18a3.5 3.5 0 0 0 3-3.5C21 6.6 16.9 3 12 3Z" />
      <circle cx="7.5" cy="11" r="1" fill="currentColor" stroke="none" />
      <circle cx="11" cy="7.5" r="1" fill="currentColor" stroke="none" />
      <circle cx="15.5" cy="8.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  ),
  motion: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M13 2 4.5 13.5H11L9.5 22 19 10h-6.5L13 2Z" />
    </svg>
  ),
  intro: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M10 9.5l5 2.5-5 2.5v-5Z" />
    </svg>
  ),
  effects: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3ZM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" />
    </svg>
  ),
};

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
    <aside className="flex w-80 shrink-0 flex-col border-l border-line bg-panel">
      <div className="flex items-center justify-between border-b border-line pr-3">
        <div role="tablist" aria-label="Inspector panels" className="flex">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center gap-1.5 px-2.5 py-3 text-xs font-medium transition ${
                  active ? "text-fg" : "text-fg-faint hover:text-fg-muted"
                }`}
              >
                {TAB_ICONS[tab.id]}
                {tab.label}
                {active ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-brand-500"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
        {selectedId ? (
          <span
            className="font-mono text-[10px] text-fg-faint"
            title={selectedId}
          >
            {selectedId.slice(0, 8)}
          </span>
        ) : null}
      </div>

      <div className="flex-1 overflow-y-auto p-3.5">
        {activeTab === "content" ? <ContentTab /> : null}
        {activeTab === "style" ? <StyleTab /> : null}
        {activeTab === "motion" ? <MotionTab /> : null}
        {activeTab === "intro" ? <IntroTab /> : null}
        {activeTab === "effects" ? <EffectsTab /> : null}
      </div>
    </aside>
  );
}
