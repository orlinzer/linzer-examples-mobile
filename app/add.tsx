import { useRouter } from "expo-router";
import { ItemForm } from "@/components/ItemForm";
import { useGroceries } from "@/state/GroceryContext";

export default function AddItemScreen() {
  const router = useRouter();
  const { addItem } = useGroceries();

  return (
    <ItemForm
      submitLabel="Add to Checklist"
      onCancel={() => router.back()}
      onSubmit={(values) => {
        const result = addItem(values);
        if (!result.ok) {
          return result;
        }
        router.back();
        return { ok: true };
      }}
    />
  );
}
