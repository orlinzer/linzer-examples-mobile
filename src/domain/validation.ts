import { AISLE_CATEGORIES, type AisleCategory, type CreateGroceryItemInput } from "./types";

export interface ValidationResult<T> {
  ok: true;
  data: T;
}

export interface ValidationError {
  ok: false;
  error: string;
}

export type ValidationOutcome<T> = ValidationResult<T> | ValidationError;

export interface NormalizedGroceryInput {
  name: string;
  quantity: number;
  unit: string;
  aisle: AisleCategory;
  notes: string;
}

const VALID_AISLES = new Set<string>(AISLE_CATEGORIES);

export function isAisleCategory(value: string): value is AisleCategory {
  return VALID_AISLES.has(value);
}

export function parseQuantityInput(raw: string): number | null {
  const normalized = raw.trim().replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
    return null;
  }
  const value = Number(normalized);
  if (!Number.isFinite(value) || value <= 0 || value > 999) {
    return null;
  }
  return Math.round(value * 100) / 100;
}

export function validateGroceryItemInput(
  input: CreateGroceryItemInput
): ValidationOutcome<NormalizedGroceryInput> {
  const name = input.name.trim();
  if (name.length === 0) {
    return { ok: false, error: "Item name is required." };
  }
  if (name.length > 80) {
    return { ok: false, error: "Item name must be 80 characters or fewer." };
  }

  const quantity = input.quantity ?? 1;
  if (!Number.isFinite(quantity) || quantity <= 0 || quantity > 999) {
    return { ok: false, error: "Quantity must be between 0.01 and 999." };
  }

  const unit = (input.unit ?? "pcs").trim();
  if (unit.length > 20) {
    return { ok: false, error: "Unit must be 20 characters or fewer." };
  }

  const aisle = input.aisle ?? "other";
  if (!isAisleCategory(aisle)) {
    return { ok: false, error: "Select a valid store aisle." };
  }

  const notes = (input.notes ?? "").trim();
  if (notes.length > 240) {
    return { ok: false, error: "Notes must be 240 characters or fewer." };
  }

  return {
    ok: true,
    data: {
      name,
      quantity: Math.round(quantity * 100) / 100,
      unit: unit || "pcs",
      aisle,
      notes,
    },
  };
}
