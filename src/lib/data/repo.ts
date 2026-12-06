// Storage contract shared by guest mode (this device only) and account mode (Lovable Cloud).
// Pages never talk to storage directly: they go through useStore(), which picks a Repo.

export type TableName =
  | "products"
  | "passport_records"
  | "listings"
  | "listing_messages"
  | "requests"
  | "activities"
  | "saved_listings";

export interface Row {
  id: string;
}

export interface StoredFile {
  filePath: string;
  fileName: string;
}

export interface Repo {
  mode: "guest" | "account";
  list<T extends Row>(table: TableName): Promise<T[]>;
  insert<T extends Row>(table: TableName, row: T): Promise<void>;
  update<T extends Row>(table: TableName, id: string, patch: Partial<T>): Promise<void>;
  remove(table: TableName, id: string): Promise<void>;
  /** Stores a photo and returns a URL that can be shown in an <img>. */
  uploadImage(file: File): Promise<string>;
  uploadReceipt(file: File): Promise<StoredFile>;
  receiptUrl(filePath: string): Promise<string>;
}

/** Shrinks a photo in the browser so uploads stay small and guest storage does not fill up. */
export async function resizeImage(file: File, maxSide = 900, quality = 0.8): Promise<Blob> {
  if (!file.type.startsWith("image/")) throw new Error("Please choose an image file.");
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser cannot process images.");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not read that image."))), "image/jpeg", quality);
  });
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read that file."));
    reader.readAsDataURL(blob);
  });
}
