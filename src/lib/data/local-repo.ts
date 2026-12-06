// Guest mode: everything is kept in this browser's storage and never leaves the device.

import type { Activity, PassportRecord, Product } from "@/lib/models";
import { newId } from "@/lib/models";
import { blobToDataUrl, resizeImage, type Repo, type Row, type TableName } from "./repo";
import { buildSampleProducts } from "./samples";

const PREFIX = "futureloop:v1:";
const SEEDED_KEY = `${PREFIX}seeded`;
const MAX_GUEST_FILE_BYTES = 400 * 1024;

function read<T>(table: TableName): T[] {
  try {
    const raw = localStorage.getItem(PREFIX + table);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

function write<T>(table: TableName, rows: T[]) {
  try {
    localStorage.setItem(PREFIX + table, JSON.stringify(rows));
  } catch {
    throw new Error("This device's guest storage is full. Remove some products or create an account.");
  }
}

function seedOnce() {
  if (localStorage.getItem(SEEDED_KEY)) return;
  const products = buildSampleProducts();
  const records: PassportRecord[] = products.map((p) => ({
    id: newId(),
    productId: p.id,
    type: "ownership",
    title: "Added to FutureLoop",
    details: "Sample product added for demonstration.",
    cost: null,
    recordDate: p.createdAt.slice(0, 10),
    filePath: null,
    fileName: null,
    verified: false,
    createdAt: p.createdAt,
  }));
  const activities: Activity[] = products.map((p) => ({
    id: newId(),
    type: "added",
    productId: p.id,
    productName: p.name,
    message: `Sample product "${p.name}" added`,
    createdAt: p.createdAt,
  }));
  write<Product>("products", products);
  write("passport_records", records);
  write("activities", activities);
  localStorage.setItem(SEEDED_KEY, "1");
}

export const localRepo: Repo = {
  mode: "guest",
  async list<T extends Row>(table: TableName) {
    seedOnce();
    return read<T>(table);
  },
  async insert<T extends Row>(table: TableName, row: T) {
    write(table, [row, ...read<T>(table)]);
  },
  async update<T extends Row>(table: TableName, id: string, patch: Partial<T>) {
    write(
      table,
      read<T>(table).map((r) => (r.id === id ? { ...r, ...patch } : r)),
    );
  },
  async remove(table: TableName, id: string) {
    write(
      table,
      read<Row>(table).filter((r) => r.id !== id),
    );
    if (table === "products") {
      write(
        "passport_records",
        read<PassportRecord>("passport_records").filter((r) => r.productId !== id),
      );
    }
  },
  async uploadImage(file: File) {
    return blobToDataUrl(await resizeImage(file, 640, 0.72));
  },
  async uploadReceipt(file: File) {
    if (file.size > MAX_GUEST_FILE_BYTES) {
      throw new Error("Guest mode keeps files on this device, up to 400 KB each. Create an account to upload larger files.");
    }
    return { filePath: await blobToDataUrl(file), fileName: file.name };
  },
  async receiptUrl(filePath: string) {
    return filePath;
  },
};

/** Read-only lookup used by the public Passport page for guest passports on this device. */
export function findLocalPassport(shareId: string): { product: Product; records: PassportRecord[] } | null {
  const product = read<Product>("products").find((p) => p.shareId === shareId);
  if (!product) return null;
  return { product, records: read<PassportRecord>("passport_records").filter((r) => r.productId === product.id) };
}
