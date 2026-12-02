import { describe, expect, it } from "vitest";
import {
  computeProgress,
  filterGroceryItems,
  groupItemsByAisle,
  inferAisleFromName,
  mergeTemplateIntoItems,
} from "./checklist";
import type { GroceryItem, GroceryTemplate } from "./types";

const BASE_TIME = "2026-12-02T10:00:00.000Z";

const SAMPLE_ITEMS: GroceryItem[] = [
  {
    id: "1",
    name: "Whole Bean Coffee",
    quantity: 1,
    unit: "bag",
    aisle: "pantry",
    checked: true,
    notes: "Medium roast",
    createdAt: BASE_TIME,
    updatedAt: BASE_TIME,
  },
  {
    id: "2",
    name: "Avocados",
    quantity: 2,
    unit: "pcs",
    aisle: "produce",
    checked: false,
    notes: "",
    createdAt: BASE_TIME,
    updatedAt: BASE_TIME,
  },
  {
    id: "3",
    name: "Apples",
    quantity: 4,
    unit: "pcs",
    aisle: "produce",
    checked: true,
    notes: "Honeycrisp",
    createdAt: BASE_TIME,
    updatedAt: BASE_TIME,
  },
];

describe("checklist domain logic", () => {
  it("groups items in store aisle order with unchecked items before checked items", () => {
    const sections = groupItemsByAisle(SAMPLE_ITEMS);
    expect(sections.map((section) => section.aisle)).toEqual(["produce", "pantry"]);
    expect(sections[0]?.data.map((item) => item.name)).toEqual(["Avocados", "Apples"]);
    expect(sections[0]?.checkedCount).toBe(1);
    expect(sections[0]?.totalCount).toBe(2);
  });

  it("filters by status and search query across name, notes, and aisle label", () => {
    expect(filterGroceryItems(SAMPLE_ITEMS, { status: "remaining", query: "" })).toHaveLength(1);
    expect(filterGroceryItems(SAMPLE_ITEMS, { status: "checked", query: "roast" })).toHaveLength(1);
    expect(filterGroceryItems(SAMPLE_ITEMS, { status: "all", query: "produce" })).toHaveLength(2);
  });

  it("computes completion progress accurately", () => {
    expect(computeProgress(SAMPLE_ITEMS)).toEqual({
      total: 3,
      checked: 2,
      remaining: 1,
      percentComplete: 67,
    });
    expect(computeProgress([])).toEqual({
      total: 0,
      checked: 0,
      remaining: 0,
      percentComplete: 0,
    });
  });

  it("smart-merges templates without duplicating existing items", () => {
    const template: GroceryTemplate = {
      id: "tpl-test",
      name: "Test Bundle",
      description: "",
      items: [
        { name: "Whole Bean Coffee", quantity: 1, unit: "bag", aisle: "pantry" }, // checked -> reactivate
        { name: "Avocados", quantity: 3, unit: "pcs", aisle: "produce" }, // unchecked -> +3 qty
        { name: "Oat Milk", quantity: 2, unit: "L", aisle: "dairy" }, // new -> add
      ],
    };

    let seq = 10;
    const result = mergeTemplateIntoItems(
      SAMPLE_ITEMS,
      template,
      "2026-12-02T12:00:00.000Z",
      () => `generated-${seq++}`
    );

    expect(result.addedCount).toBe(1);
    expect(result.reactivatedCount).toBe(1);
    expect(result.updatedQuantityCount).toBe(1);
    expect(result.items).toHaveLength(4);

    const coffee = result.items.find((item) => item.name === "Whole Bean Coffee");
    const avocados = result.items.find((item) => item.name === "Avocados");
    const milk = result.items.find((item) => item.name === "Oat Milk");

    expect(coffee?.checked).toBe(false);
    expect(avocados?.quantity).toBe(5);
    expect(milk?.id).toBe("generated-10");
  });

  it("infers common store aisles from item names", () => {
    expect(inferAisleFromName("Organic Bananas")).toBe("produce");
    expect(inferAisleFromName("Sourdough Bread")).toBe("bakery");
    expect(inferAisleFromName("Greek Yogurt")).toBe("dairy");
    expect(inferAisleFromName("Mystery Gadget")).toBe("other");
  });
});
