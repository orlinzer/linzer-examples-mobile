import { createSeedItems } from "@/domain/seed";
import type { GroceryItem } from "@/domain/types";
import { isAisleCategory } from "@/domain/validation";
import type { KeyValueStorage } from "./storage-adapter";

const STORAGE_KEY = "linzer.smart-grocery.items.v1";

export interface GroceryRepository {
  loadItems(): Promise<GroceryItem[]>;
  saveItems(items: GroceryItem[]): Promise<void>;
  resetToDemo(): Promise<GroceryItem[]>;
}

function isValidGroceryItem(value: unknown): value is GroceryItem {
  if (!value || typeof value !== "object") {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.name === "string" &&
    typeof candidate.quantity === "number" &&
    typeof candidate.unit === "string" &&
    typeof candidate.aisle === "string" &&
    isAisleCategory(candidate.aisle) &&
    typeof candidate.checked === "boolean" &&
    typeof candidate.notes === "string" &&
    typeof candidate.createdAt === "string" &&
    typeof candidate.updatedAt === "string"
  );
}

export class LocalGroceryRepository implements GroceryRepository {
  private readonly storage: KeyValueStorage;

  constructor(storage: KeyValueStorage) {
    this.storage = storage;
  }

  async loadItems(): Promise<GroceryItem[]> {
    const raw = await this.storage.getItem(STORAGE_KEY);
    if (raw !== null) {
      try {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.every(isValidGroceryItem)) {
          return parsed;
        }
      } catch {
        // Corrupt local storage payload falls back to seed data below.
      }
    }

    const seed = createSeedItems();
    await this.saveItems(seed);
    return seed;
  }

  async saveItems(items: GroceryItem[]): Promise<void> {
    await this.storage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  async resetToDemo(): Promise<GroceryItem[]> {
    const seed = createSeedItems();
    await this.saveItems(seed);
    return seed;
  }
}
