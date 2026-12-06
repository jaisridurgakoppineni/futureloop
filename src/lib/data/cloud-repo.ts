// Account mode: rows live in Lovable Cloud, protected so each member only reaches their own.

import type { SupabaseClient } from "@supabase/supabase-js";

import { supabase } from "@/integrations/supabase/client";
import { newId } from "@/lib/models";
import { resizeImage, type Repo, type Row, type TableName } from "./repo";

// Table names are chosen at runtime, so this module uses the client without generated row types.
const db = supabase as unknown as SupabaseClient;

// Columns the database fills in or protects; never sent from the browser.
const NEVER_WRITTEN = new Set(["userId", "verified", "isDemo"]);
const FIVE_YEARS_SECONDS = 60 * 60 * 24 * 365 * 5;

const toSnake = (key: string) => key.replace(/[A-Z]/g, (m) => `_${m.toLowerCase()}`);
const toCamel = (key: string) => key.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase());

function toRow(value: object): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, v] of Object.entries(value)) {
    if (!NEVER_WRITTEN.has(key) && v !== undefined) out[toSnake(key)] = v;
  }
  return out;
}

function fromRow<T>(row: Record<string, unknown>, table: TableName): T {
  const out: Record<string, unknown> = {};
  for (const [key, v] of Object.entries(row)) out[toCamel(key)] = v;
  if (table === "listings") out["isDemo"] = false;
  return out as T;
}

function fail(action: string, message: string): never {
  console.error(`${action} failed:`, message);
  throw new Error(`${action} did not work. Please try again.`);
}

export function createCloudRepo(userId: string): Repo {
  return {
    mode: "account",
    async list<T extends Row>(table: TableName) {
      const { data, error } = await db.from(table).select("*").order("created_at", { ascending: false });
      if (error) fail("Loading your data", error.message);
      return ((data ?? []) as Record<string, unknown>[]).map((r) => fromRow<T>(r, table));
    },
    async insert<T extends Row>(table: TableName, row: T) {
      const { error } = await db.from(table).insert(toRow(row));
      if (error) fail("Saving", error.message);
    },
    async update<T extends Row>(table: TableName, id: string, patch: Partial<T>) {
      const { error } = await db.from(table).update(toRow(patch)).eq("id", id);
      if (error) fail("Saving", error.message);
    },
    async remove(table: TableName, id: string) {
      const { error } = await db.from(table).delete().eq("id", id);
      if (error) fail("Deleting", error.message);
    },
    async uploadImage(file: File) {
      const blob = await resizeImage(file);
      const path = `${userId}/${newId()}.jpg`;
      const bucket = supabase.storage.from("product-images");
      const { error } = await bucket.upload(path, blob, { contentType: "image/jpeg" });
      if (error) fail("Uploading the photo", error.message);
      const { data, error: signError } = await bucket.createSignedUrl(path, FIVE_YEARS_SECONDS);
      if (signError || !data) fail("Uploading the photo", signError?.message ?? "no link");
      return data.signedUrl;
    },
    async uploadReceipt(file: File) {
      const safeName = file.name.replace(/[^\w.-]+/g, "_");
      const path = `${userId}/${newId()}-${safeName}`;
      const { error } = await supabase.storage.from("receipts").upload(path, file, { contentType: file.type });
      if (error) fail("Uploading the file", error.message);
      return { filePath: path, fileName: file.name };
    },
    async receiptUrl(filePath: string) {
      const { data, error } = await supabase.storage.from("receipts").createSignedUrl(filePath, 300);
      if (error || !data) fail("Opening the file", error?.message ?? "no link");
      return data.signedUrl;
    },
  };
}
