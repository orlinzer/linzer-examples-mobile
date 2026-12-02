export const AISLE_CATEGORIES = [
  "produce",
  "bakery",
  "dairy",
  "meat_seafood",
  "pantry",
  "frozen",
  "beverages",
  "household",
  "other",
] as const;

export type AisleCategory = (typeof AISLE_CATEGORIES)[number];

export interface AisleMeta {
  id: AisleCategory;
  label: string;
  badgeColor: string;
  order: number;
}

export const AISLE_META: Record<AisleCategory, AisleMeta> = {
  produce: { id: "produce", label: "Produce", badgeColor: "#22c55e", order: 1 },
  bakery: { id: "bakery", label: "Bakery", badgeColor: "#f59e0b", order: 2 },
  dairy: { id: "dairy", label: "Dairy & Eggs", badgeColor: "#38bdf8", order: 3 },
  meat_seafood: { id: "meat_seafood", label: "Meat & Seafood", badgeColor: "#f43f5e", order: 4 },
  pantry: { id: "pantry", label: "Pantry", badgeColor: "#eab308", order: 5 },
  frozen: { id: "frozen", label: "Frozen", badgeColor: "#60a5fa", order: 6 },
  beverages: { id: "beverages", label: "Beverages", badgeColor: "#a78bfa", order: 7 },
  household: { id: "household", label: "Household", badgeColor: "#94a3b8", order: 8 },
  other: { id: "other", label: "Other", badgeColor: "#64748b", order: 9 },
};

export interface GroceryItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  aisle: AisleCategory;
  checked: boolean;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateGroceryItemInput {
  name: string;
  quantity?: number;
  unit?: string;
  aisle?: AisleCategory;
  notes?: string;
}

export interface UpdateGroceryItemInput {
  name?: string;
  quantity?: number;
  unit?: string;
  aisle?: AisleCategory;
  checked?: boolean;
  notes?: string;
}

export type FilterStatus = "all" | "remaining" | "checked";

export interface GroceryFilterOptions {
  status: FilterStatus;
  query: string;
}

export interface GrocerySection {
  aisle: AisleCategory;
  title: string;
  badgeColor: string;
  checkedCount: number;
  totalCount: number;
  data: GroceryItem[];
}

export interface GroceryProgress {
  total: number;
  checked: number;
  remaining: number;
  percentComplete: number;
}

export interface GroceryTemplateItem {
  name: string;
  quantity: number;
  unit: string;
  aisle: AisleCategory;
  notes?: string;
}

export interface GroceryTemplate {
  id: string;
  name: string;
  description: string;
  items: GroceryTemplateItem[];
}

export interface MergeTemplateResult {
  items: GroceryItem[];
  addedCount: number;
  reactivatedCount: number;
  updatedQuantityCount: number;
}
