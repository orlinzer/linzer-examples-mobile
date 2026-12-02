import { describe, expect, it } from "vitest";
import { LocalGroceryRepository } from "./grocery-repository";
import { InMemoryStorageAdapter } from "./storage-adapter";

describe("LocalGroceryRepository", () => {
  it("seeds demo items on first launch and persists updates", async () => {
    const storage = new InMemoryStorageAdapter();
    const repo = new LocalGroceryRepository(storage);

    const initial = await repo.loadItems();
    expect(initial.length).toBeGreaterThan(0);

    const trimmed = initial.slice(0, 2);
    await repo.saveItems(trimmed);

    const reloaded = await repo.loadItems();
    expect(reloaded).toHaveLength(2);
  });

  it("recovers gracefully from corrupt storage JSON", async () => {
    const storage = new InMemoryStorageAdapter();
    await storage.setItem("linzer.smart-grocery.items.v1", "{not valid json");

    const repo = new LocalGroceryRepository(storage);
    const items = await repo.loadItems();
    expect(items.length).toBeGreaterThan(0);
  });

  it("restores demo items on resetToDemo", async () => {
    const storage = new InMemoryStorageAdapter();
    const repo = new LocalGroceryRepository(storage);
    await repo.saveItems([]);

    expect(await repo.loadItems()).toHaveLength(0);
    const restored = await repo.resetToDemo();
    expect(restored.length).toBeGreaterThan(0);
  });
});
