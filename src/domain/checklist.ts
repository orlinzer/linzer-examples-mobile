import {
  AISLE_META,
  type AisleCategory,
  type GroceryFilterOptions,
  type GroceryItem,
  type GroceryProgress,
  type GrocerySection,
  type GroceryTemplate,
  type MergeTemplateResult,
} from "./types";

export function normalizeItemKey(name: string, aisle: AisleCategory): string {
  return `${aisle}:${name.trim().toLowerCase()}`;
}

export function filterGroceryItems(
  items: GroceryItem[],
  options: GroceryFilterOptions
): GroceryItem[] {
  const query = options.query.trim().toLowerCase();

  return items.filter((item) => {
    if (options.status === "remaining" && item.checked) {
      return false;
    }
    if (options.status === "checked" && !item.checked) {
      return false;
    }
    if (query.length > 0) {
      const aisleLabel = AISLE_META[item.aisle].label.toLowerCase();
      const matches =
        item.name.toLowerCase().includes(query) ||
        item.notes.toLowerCase().includes(query) ||
        aisleLabel.includes(query);
      if (!matches) {
        return false;
      }
    }
    return true;
  });
}

export function groupItemsByAisle(items: GroceryItem[]): GrocerySection[] {
  const grouped = new Map<AisleCategory, GroceryItem[]>();

  for (const item of items) {
    const bucket = grouped.get(item.aisle) ?? [];
    bucket.push(item);
    grouped.set(item.aisle, bucket);
  }

  const sections: GrocerySection[] = [];
  for (const [aisle, bucket] of grouped.entries()) {
    const meta = AISLE_META[aisle];
    const sorted = [...bucket].sort((a, b) => {
      if (a.checked !== b.checked) {
        return a.checked ? 1 : -1;
      }
      return a.name.localeCompare(b.name);
    });
    const checkedCount = sorted.filter((item) => item.checked).length;

    sections.push({
      aisle,
      title: meta.label,
      badgeColor: meta.badgeColor,
      checkedCount,
      totalCount: sorted.length,
      data: sorted,
    });
  }

  return sections.sort((a, b) => AISLE_META[a.aisle].order - AISLE_META[b.aisle].order);
}

export function computeProgress(items: GroceryItem[]): GroceryProgress {
  const total = items.length;
  const checked = items.filter((item) => item.checked).length;
  const remaining = total - checked;
  const percentComplete = total === 0 ? 0 : Math.round((checked / total) * 100);

  return {
    total,
    checked,
    remaining,
    percentComplete,
  };
}

export function formatQuantityLabel(quantity: number, unit: string): string {
  const qtyText = Number.isInteger(quantity) ? String(quantity) : quantity.toFixed(2);
  return `${qtyText} ${unit}`;
}

export function mergeTemplateIntoItems(
  existingItems: GroceryItem[],
  template: GroceryTemplate,
  nowIso: string,
  createId: () => string
): MergeTemplateResult {
  const nextItems = existingItems.map((item) => ({ ...item }));
  const indexByKey = new Map<string, number>();

  nextItems.forEach((item, index) => {
    indexByKey.set(normalizeItemKey(item.name, item.aisle), index);
  });

  let addedCount = 0;
  let reactivatedCount = 0;
  let updatedQuantityCount = 0;

  for (const templateItem of template.items) {
    const key = normalizeItemKey(templateItem.name, templateItem.aisle);
    const existingIndex = indexByKey.get(key);

    if (existingIndex === undefined) {
      const created: GroceryItem = {
        id: createId(),
        name: templateItem.name,
        quantity: templateItem.quantity,
        unit: templateItem.unit,
        aisle: templateItem.aisle,
        checked: false,
        notes: templateItem.notes ?? "",
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      nextItems.push(created);
      indexByKey.set(key, nextItems.length - 1);
      addedCount += 1;
    } else {
      const target = nextItems[existingIndex];
      if (!target) {
        continue;
      }
      if (target.checked) {
        target.checked = false;
        target.quantity = templateItem.quantity;
        target.unit = templateItem.unit;
        target.updatedAt = nowIso;
        reactivatedCount += 1;
      } else {
        target.quantity = Math.min(
          999,
          Math.round((target.quantity + templateItem.quantity) * 100) / 100
        );
        target.updatedAt = nowIso;
        updatedQuantityCount += 1;
      }
    }
  }

  return {
    items: nextItems,
    addedCount,
    reactivatedCount,
    updatedQuantityCount,
  };
}

export function inferAisleFromName(name: string): AisleCategory {
  const lower = name.trim().toLowerCase();
  if (
    /(apple|banana|avocado|tomato|spinach|onion|garlic|lemon|lime|pepper|carrot|lettuce|berry)/.test(
      lower
    )
  ) {
    return "produce";
  }
  if (/(bread|baguette|sourdough|croissant|bun|tortilla|bagel)/.test(lower)) {
    return "bakery";
  }
  if (/(milk|cheese|yogurt|butter|egg|cream)/.test(lower)) {
    return "dairy";
  }
  if (/(chicken|beef|salmon|tuna|pork|shrimp|turkey)/.test(lower)) {
    return "meat_seafood";
  }
  if (/(pasta|rice|oil|bean|oat|flour|coffee|sauce|spice|honey|nut)/.test(lower)) {
    return "pantry";
  }
  if (/(frozen|ice cream|peas|dumpling)/.test(lower)) {
    return "frozen";
  }
  if (/(water|juice|tea|soda|sparkling|beer|wine)/.test(lower)) {
    return "beverages";
  }
  if (/(soap|paper|towel|detergent|sponge|bag|foil)/.test(lower)) {
    return "household";
  }
  return "other";
}
