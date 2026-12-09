// Impact estimates. Rough, documented rules of thumb: never presented as measured figures.

import type { Category, PassportRecord, Product } from "@/lib/models";

/** Assumed typical weight, in kg, of one item in each category. */
export const TYPICAL_WEIGHT_KG: Record<Category, number> = {
  Electronics: 3,
  "Mobile Phones": 0.2,
  Laptops: 2.2,
  Furniture: 20,
  Books: 2,
  Clothes: 1.5,
  "Home Appliances": 4,
  Other: 2,
};

export const IMPACT_ASSUMPTIONS = [
  "A product counts once it is marked Sold, Donated or Recycled, or has a repair record in its Passport.",
  "Waste avoided = an assumed typical weight per category (for example laptop 2.2 kg, phone 0.2 kg, furniture 20 kg), not the weight of your actual item.",
  "The estimate assumes the product would otherwise have been thrown away. It does not include carbon or water savings.",
  "Sample products are included so you can see how the dashboard works.",
];

export function summariseImpact(products: Product[], records: PassportRecord[]) {
  const repairedIds = new Set(records.filter((r) => r.type === "repair").map((r) => r.productId));
  const live = products.filter((p) => !p.isDraft);
  const sold = live.filter((p) => p.status === "Sold");
  const donated = live.filter((p) => p.status === "Donated");
  const recycled = live.filter((p) => p.status === "Recycled");
  const repaired = live.filter((p) => repairedIds.has(p.id));
  const counted = new Map<string, Product>();
  for (const p of [...sold, ...donated, ...recycled, ...repaired]) counted.set(p.id, p);
  let wasteKg = 0;
  const byCategory = new Map<Category, number>();
  for (const p of counted.values()) {
    wasteKg += TYPICAL_WEIGHT_KG[p.category];
    byCategory.set(p.category, (byCategory.get(p.category) ?? 0) + 1);
  }
  return {
    reused: sold.length + donated.length,
    sold: sold.length,
    repaired: repaired.length,
    donated: donated.length,
    recycled: recycled.length,
    wasteKg,
    byCategory: [...byCategory.entries()].map(([name, value]) => ({ name, value })),
  };
}
