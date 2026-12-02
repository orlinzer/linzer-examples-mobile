import { describe, expect, it } from "vitest";
import { parseQuantityInput, validateGroceryItemInput } from "./validation";

describe("grocery input validation", () => {
  it("parses integer and decimal quantities cleanly", () => {
    expect(parseQuantityInput("2")).toBe(2);
    expect(parseQuantityInput("1.5")).toBe(1.5);
    expect(parseQuantityInput("0,75")).toBe(0.75);
    expect(parseQuantityInput("0")).toBeNull();
    expect(parseQuantityInput("-3")).toBeNull();
    expect(parseQuantityInput("abc")).toBeNull();
  });

  it("normalizes and defaults valid grocery item inputs", () => {
    const result = validateGroceryItemInput({
      name: "  Oat Milk  ",
      quantity: 2,
      unit: " L ",
      aisle: "dairy",
      notes: "  Barista blend ",
    });

    expect(result).toEqual({
      ok: true,
      data: {
        name: "Oat Milk",
        quantity: 2,
        unit: "L",
        aisle: "dairy",
        notes: "Barista blend",
      },
    });
  });

  it("rejects empty names and out-of-range quantities", () => {
    expect(validateGroceryItemInput({ name: "   " }).ok).toBe(false);
    expect(validateGroceryItemInput({ name: "Apples", quantity: 0 }).ok).toBe(false);
    expect(validateGroceryItemInput({ name: "Apples", quantity: 1000 }).ok).toBe(false);
  });
});
