import { useStore } from "./store";

export function useProduct(productId: string) {
  const store = useStore();
  return { store, product: store.products.find((p) => p.id === productId) ?? null };
}
