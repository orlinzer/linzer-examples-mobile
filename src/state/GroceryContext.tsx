import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { inferAisleFromName, mergeTemplateIntoItems } from "@/domain/checklist";
import type {
  CreateGroceryItemInput,
  GroceryItem,
  GroceryTemplate,
  MergeTemplateResult,
  UpdateGroceryItemInput,
} from "@/domain/types";
import { validateGroceryItemInput } from "@/domain/validation";
import { AsyncStorageAdapter } from "@/storage/async-storage-adapter";
import { LocalGroceryRepository, type GroceryRepository } from "@/storage/grocery-repository";
import { triggerSelectionHaptic, triggerSuccessHaptic } from "@/utils/haptics";

interface GroceryContextValue {
  items: GroceryItem[];
  loading: boolean;
  getItemById: (id: string) => GroceryItem | undefined;
  addItem: (
    input: CreateGroceryItemInput
  ) => { ok: true; item: GroceryItem } | { ok: false; error: string };
  quickAddItem: (rawName: string) => { ok: true; item: GroceryItem } | { ok: false; error: string };
  updateItem: (
    id: string,
    patch: UpdateGroceryItemInput
  ) => { ok: true; item: GroceryItem } | { ok: false; error: string };
  toggleItem: (id: string) => void;
  deleteItem: (id: string) => void;
  clearChecked: () => number;
  applyTemplate: (template: GroceryTemplate) => MergeTemplateResult;
  resetDemoData: () => Promise<void>;
}

const GroceryContext = createContext<GroceryContextValue | null>(null);

function generateItemId(): string {
  return `item-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function GroceryProvider({ children }: { children: ReactNode }) {
  const repositoryRef = useRef<GroceryRepository | null>(null);
  if (!repositoryRef.current) {
    repositoryRef.current = new LocalGroceryRepository(new AsyncStorageAdapter());
  }

  const [items, setItems] = useState<GroceryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const hydrate = async () => {
      const repo = repositoryRef.current;
      if (!repo) {
        return;
      }
      const loaded = await repo.loadItems();
      if (active) {
        setItems(loaded);
        setLoading(false);
      }
    };
    void hydrate();
    return () => {
      active = false;
    };
  }, []);

  const persist = useCallback((nextItems: GroceryItem[]) => {
    const repo = repositoryRef.current;
    if (repo) {
      void repo.saveItems(nextItems);
    }
  }, []);

  const getItemById = useCallback((id: string) => items.find((item) => item.id === id), [items]);

  const addItem = useCallback(
    (input: CreateGroceryItemInput) => {
      const validated = validateGroceryItemInput(input);
      if (!validated.ok) {
        return validated;
      }
      const now = new Date().toISOString();
      const created: GroceryItem = {
        id: generateItemId(),
        name: validated.data.name,
        quantity: validated.data.quantity,
        unit: validated.data.unit,
        aisle: validated.data.aisle,
        checked: false,
        notes: validated.data.notes,
        createdAt: now,
        updatedAt: now,
      };
      setItems((prev) => {
        const next = [created, ...prev];
        persist(next);
        return next;
      });
      void triggerSuccessHaptic();
      return { ok: true as const, item: created };
    },
    [persist]
  );

  const quickAddItem = useCallback(
    (rawName: string) => {
      const aisle = inferAisleFromName(rawName);
      return addItem({ name: rawName, quantity: 1, unit: "pcs", aisle });
    },
    [addItem]
  );

  const updateItem = useCallback(
    (id: string, patch: UpdateGroceryItemInput) => {
      const existing = items.find((item) => item.id === id);
      if (!existing) {
        return { ok: false as const, error: "Item not found." };
      }
      const validated = validateGroceryItemInput({
        name: patch.name ?? existing.name,
        quantity: patch.quantity ?? existing.quantity,
        unit: patch.unit ?? existing.unit,
        aisle: patch.aisle ?? existing.aisle,
        notes: patch.notes ?? existing.notes,
      });
      if (!validated.ok) {
        return validated;
      }
      const updated: GroceryItem = {
        ...existing,
        ...validated.data,
        checked: patch.checked ?? existing.checked,
        updatedAt: new Date().toISOString(),
      };
      setItems((prev) => {
        const next = prev.map((item) => (item.id === id ? updated : item));
        persist(next);
        return next;
      });
      void triggerSelectionHaptic();
      return { ok: true as const, item: updated };
    },
    [items, persist]
  );

  const toggleItem = useCallback(
    (id: string) => {
      const now = new Date().toISOString();
      setItems((prev) => {
        const next = prev.map((item) =>
          item.id === id ? { ...item, checked: !item.checked, updatedAt: now } : item
        );
        persist(next);
        return next;
      });
      void triggerSelectionHaptic();
    },
    [persist]
  );

  const deleteItem = useCallback(
    (id: string) => {
      setItems((prev) => {
        const next = prev.filter((item) => item.id !== id);
        persist(next);
        return next;
      });
      void triggerSelectionHaptic();
    },
    [persist]
  );

  const clearChecked = useCallback(() => {
    let removed = 0;
    setItems((prev) => {
      const next = prev.filter((item) => !item.checked);
      removed = prev.length - next.length;
      persist(next);
      return next;
    });
    if (removed > 0) {
      void triggerSelectionHaptic();
    }
    return removed;
  }, [persist]);

  const applyTemplate = useCallback(
    (template: GroceryTemplate) => {
      const result = mergeTemplateIntoItems(
        items,
        template,
        new Date().toISOString(),
        generateItemId
      );
      setItems(result.items);
      persist(result.items);
      void triggerSuccessHaptic();
      return result;
    },
    [items, persist]
  );

  const resetDemoData = useCallback(async () => {
    const repo = repositoryRef.current;
    if (!repo) {
      return;
    }
    const seed = await repo.resetToDemo();
    setItems(seed);
    void triggerSelectionHaptic();
  }, []);

  const value = useMemo<GroceryContextValue>(
    () => ({
      items,
      loading,
      getItemById,
      addItem,
      quickAddItem,
      updateItem,
      toggleItem,
      deleteItem,
      clearChecked,
      applyTemplate,
      resetDemoData,
    }),
    [
      items,
      loading,
      getItemById,
      addItem,
      quickAddItem,
      updateItem,
      toggleItem,
      deleteItem,
      clearChecked,
      applyTemplate,
      resetDemoData,
    ]
  );

  return <GroceryContext.Provider value={value}>{children}</GroceryContext.Provider>;
}

export function useGroceries(): GroceryContextValue {
  const context = useContext(GroceryContext);
  if (!context) {
    throw new Error("useGroceries must be used within a GroceryProvider");
  }
  return context;
}
