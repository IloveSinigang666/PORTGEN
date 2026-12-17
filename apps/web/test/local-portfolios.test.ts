import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createEmptyDocument } from "@pf/schema";
import {
  createLocalPortfolio,
  deleteLocalPortfolio,
  listLocalPortfolios,
  loadLocalPortfolio,
  saveLocalPortfolio,
} from "@/lib/local-portfolios";

/** vitest runs in a node environment; inject a minimal Storage stand-in. */
class MemoryStorage implements Storage {
  private map = new Map<string, string>();
  get length(): number {
    return this.map.size;
  }
  clear(): void {
    this.map.clear();
  }
  getItem(key: string): string | null {
    return this.map.has(key) ? (this.map.get(key) as string) : null;
  }
  key(index: number): string | null {
    return [...this.map.keys()][index] ?? null;
  }
  removeItem(key: string): void {
    this.map.delete(key);
  }
  setItem(key: string, value: string): void {
    this.map.set(key, String(value));
  }
}

type StorageGlobal = { localStorage?: Storage };

beforeEach(() => {
  (globalThis as StorageGlobal).localStorage = new MemoryStorage();
});

afterEach(() => {
  delete (globalThis as StorageGlobal).localStorage;
});

describe("local portfolio storage (guest-first)", () => {
  it("creates, lists, loads and saves round-trip", () => {
    const doc = createEmptyDocument();
    const meta = createLocalPortfolio({
      templateId: "minimal",
      title: "Test portfolio",
      doc,
    });

    expect(listLocalPortfolios()).toHaveLength(1);
    expect(listLocalPortfolios()[0]?.title).toBe("Test portfolio");

    const loaded = loadLocalPortfolio(meta.id);
    expect(loaded?.doc).toEqual(doc);
    expect(loaded?.meta.templateId).toBe("minimal");
  });

  it("saveLocalPortfolio updates title and index metadata", () => {
    const meta = createLocalPortfolio({
      templateId: "minimal",
      title: "Old title",
      doc: createEmptyDocument(),
    });

    saveLocalPortfolio(meta.id, createEmptyDocument(), "New title", true);

    const list = listLocalPortfolios();
    expect(list).toHaveLength(1);
    expect(list[0]?.title).toBe("New title");
  });

  it("deletes both the index entry and the payload", () => {
    const meta = createLocalPortfolio({
      templateId: "minimal",
      title: "Gone",
      doc: createEmptyDocument(),
    });

    deleteLocalPortfolio(meta.id);

    expect(listLocalPortfolios()).toHaveLength(0);
    expect(loadLocalPortfolio(meta.id)).toBeNull();
  });

  it("returns null for corrupt payloads instead of crashing", () => {
    const meta = createLocalPortfolio({
      templateId: "minimal",
      title: "Broken",
      doc: createEmptyDocument(),
    });

    localStorage.setItem(`pf:portfolio:${meta.id}`, "{not json");

    expect(loadLocalPortfolio(meta.id)).toBeNull();
  });

  it("lists nothing when storage is unavailable (SSR / node)", () => {
    delete (globalThis as StorageGlobal).localStorage;
    expect(listLocalPortfolios()).toEqual([]);
  });
});
