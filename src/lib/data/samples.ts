// Fictional demonstration products. Values are examples, not market quotations.

import booksAsset from "@/assets/books.jpg.asset.json";
import ironAsset from "@/assets/iron.jpg.asset.json";
import laptopAsset from "@/assets/laptop.jpg.asset.json";
import phoneAsset from "@/assets/phone.jpg.asset.json";
import tableAsset from "@/assets/table.jpg.asset.json";
import { blankProduct, newId, type Product } from "@/lib/models";

type Seed = Pick<
  Product,
  | "name"
  | "category"
  | "brand"
  | "model"
  | "ageYears"
  | "condition"
  | "visibleDamage"
  | "isWorking"
  | "needsRepair"
  | "repairCost"
  | "resaleValue"
  | "hasWarranty"
  | "hasBill"
  | "imageUrl"
  | "location"
>;

export const SAMPLE_PRODUCTS: Seed[] = [
  {
    name: "HP Pavilion laptop",
    category: "Laptops",
    brand: "HP",
    model: "Pavilion 15",
    ageYears: 4,
    condition: "Fair",
    visibleDamage: "Worn keys, battery drains quickly",
    isWorking: true,
    needsRepair: true,
    repairCost: 1500,
    resaleValue: 5000,
    hasWarranty: false,
    hasBill: true,
    imageUrl: laptopAsset.url,
    location: "Hyderabad",
  },
  {
    name: "Samsung smartphone",
    category: "Mobile Phones",
    brand: "Samsung",
    model: "Galaxy M series",
    ageYears: 3,
    condition: "Good",
    visibleDamage: "Light scratches on the back, loose charging port",
    isWorking: true,
    needsRepair: true,
    repairCost: 500,
    resaleValue: 6000,
    hasWarranty: false,
    hasBill: true,
    imageUrl: phoneAsset.url,
    location: "Hyderabad",
  },
  {
    name: "Wooden study table",
    category: "Furniture",
    brand: "",
    model: "",
    ageYears: 5,
    condition: "Good",
    visibleDamage: "Surface scratches, one loose drawer handle",
    isWorking: true,
    needsRepair: true,
    repairCost: 300,
    resaleValue: 1200,
    hasWarranty: false,
    hasBill: false,
    imageUrl: tableAsset.url,
    location: "Vijayawada",
  },
  {
    name: "Used textbooks",
    category: "Books",
    brand: "",
    model: "Class 12 science set",
    ageYears: 1,
    condition: "Good",
    visibleDamage: "Some pencil notes",
    isWorking: true,
    needsRepair: false,
    repairCost: 0,
    resaleValue: 400,
    hasWarranty: false,
    hasBill: false,
    imageUrl: booksAsset.url,
    location: "Vijayawada",
  },
  {
    name: "Old electric iron",
    category: "Home Appliances",
    brand: "",
    model: "Dry iron 1000W",
    ageYears: 6,
    condition: "Poor",
    visibleDamage: "Frayed cord, does not heat reliably",
    isWorking: false,
    needsRepair: true,
    repairCost: 600,
    resaleValue: 100,
    hasWarranty: false,
    hasBill: false,
    imageUrl: ironAsset.url,
    location: "Hyderabad",
  },
];

export function buildSampleProducts(): Product[] {
  const year = new Date().getFullYear();
  return SAMPLE_PRODUCTS.map((seed, index) => {
    const createdAt = new Date(Date.now() - index * 60_000).toISOString();
    return {
      ...blankProduct(),
      ...seed,
      id: newId(),
      shareId: newId(),
      purchaseYear: year - seed.ageYears,
      isSample: true,
      createdAt,
      updatedAt: createdAt,
    };
  });
}
