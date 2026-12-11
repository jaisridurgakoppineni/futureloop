// The one place pages read and change saved data. It picks guest storage or Lovable Cloud
// from the sign-in state, so pages are identical in both modes.

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";

import { useAuth } from "@/lib/auth";
import {
  newId,
  type Activity,
  type ActivityType,
  type Listing,
  type ListingMessage,
  type PassportRecord,
  type Product,
  type SavedListing,
  type ServiceRequest,
} from "@/lib/models";
import { createCloudRepo } from "./cloud-repo";
import { localRepo } from "./local-repo";
import type { Repo, Row, TableName } from "./repo";
import { buildSampleProducts } from "./samples";

export const GUEST_OWNER = "guest";

function useTable<T extends Row>(repo: Repo, scope: string, table: TableName, enabled: boolean) {
  return useQuery({
    queryKey: ["fl", scope, table],
    queryFn: () => repo.list<T>(table),
    enabled,
    staleTime: 30_000,
  });
}

const EMPTY: never[] = [];

export function useStore() {
  const { user, ready } = useAuth();
  const queryClient = useQueryClient();
  const userId = user?.id ?? null;
  const scope = userId ?? GUEST_OWNER;
  const repo = useMemo(() => (userId ? createCloudRepo(userId) : localRepo), [userId]);

  const products = useTable<Product>(repo, scope, "products", ready);
  const records = useTable<PassportRecord>(repo, scope, "passport_records", ready);
  const ownListings = useTable<Listing>(repo, scope, "listings", ready);
  const requests = useTable<ServiceRequest>(repo, scope, "requests", ready);
  const activities = useTable<Activity>(repo, scope, "activities", ready);
  const saved = useTable<SavedListing>(repo, scope, "saved_listings", ready);
  const messages = useTable<ListingMessage>(repo, scope, "listing_messages", ready);

  // Only listings saved by members (or by this guest on this device): no built-in sample listings.
  const listings: Listing[] = ownListings.data ?? EMPTY;

  const actions = useMemo(() => {
    const refresh = (...tables: TableName[]) =>
      Promise.all(tables.map((t) => queryClient.invalidateQueries({ queryKey: ["fl", scope, t] })));

    const log = async (type: ActivityType, product: Pick<Product, "id" | "name"> | null, message: string) => {
      await repo.insert<Activity>("activities", {
        id: newId(),
        type,
        productId: product?.id ?? null,
        productName: product?.name ?? "",
        message,
        createdAt: new Date().toISOString(),
      });
    };

    const ownershipRecord = (p: Product): PassportRecord => ({
      id: newId(),
      productId: p.id,
      type: "ownership",
      title: "Added to FutureLoop",
      details: p.isSample ? "Sample product added for demonstration." : "Registered by the current owner.",
      cost: null,
      recordDate: p.createdAt.slice(0, 10),
      filePath: null,
      fileName: null,
      verified: false,
      createdAt: p.createdAt,
    });

    return {
      async createProduct(product: Product) {
        await repo.insert("products", product);
        await repo.insert("passport_records", ownershipRecord(product));
        await log("added", product, product.isDraft ? `Draft saved for "${product.name || "Untitled product"}"` : `Added "${product.name}"`);
        await refresh("products", "passport_records", "activities");
      },
      async updateProduct(
        product: Pick<Product, "id" | "name">,
        patch: Partial<Product>,
        activity?: { type: ActivityType; message: string },
      ) {
        await repo.update<Product>("products", product.id, { ...patch, updatedAt: new Date().toISOString() });
        if (activity) await log(activity.type, product, activity.message);
        await refresh("products", "activities");
      },
      async deleteProduct(product: Product) {
        await repo.remove("products", product.id);
        await log("deleted", null, `Deleted "${product.name || "Untitled product"}"`);
        await refresh("products", "passport_records", "activities");
      },
      async addRecord(product: Product, record: PassportRecord) {
        await repo.insert("passport_records", record);
        await log("record", product, `${record.title} added to the Passport of "${product.name}"`);
        await refresh("passport_records", "activities");
      },
      async addListing(listing: Listing, product: Product | null) {
        await repo.insert("listings", listing);
        if (product) {
          await repo.update<Product>("products", product.id, { status: "Listed", updatedAt: new Date().toISOString() });
        }
        await log("listed", product, `Listed "${listing.name}" on the Marketplace`);
        await refresh("listings", "products", "activities");
      },
      async removeListing(listing: Listing) {
        await repo.remove("listings", listing.id);
        await refresh("listings");
      },
      async addRequest(request: ServiceRequest) {
        await repo.insert("requests", request);
        await log(
          "request",
          request.productId ? { id: request.productId, name: request.productName } : null,
          `Request sent to ${request.providerName}`,
        );
        await refresh("requests", "activities");
      },
      async updateRequest(id: string, patch: Partial<ServiceRequest>) {
        await repo.update<ServiceRequest>("requests", id, patch);
        await refresh("requests");
      },
      async addMessage(message: ListingMessage) {
        await repo.insert("listing_messages", message);
        await refresh("listing_messages");
      },
      async toggleSaved(listingId: string, current: SavedListing[]) {
        const existing = current.find((s) => s.listingId === listingId);
        if (existing) await repo.remove("saved_listings", existing.id);
        else await repo.insert<SavedListing>("saved_listings", { id: newId(), listingId, createdAt: new Date().toISOString() });
        await refresh("saved_listings");
        return !existing;
      },
      async addSampleProducts() {
        for (const product of buildSampleProducts()) {
          await repo.insert("products", product);
          await repo.insert("passport_records", ownershipRecord(product));
          await log("added", product, `Sample product "${product.name}" added`);
        }
        await refresh("products", "passport_records", "activities");
      },
    };
  }, [repo, scope, queryClient]);

  return {
    repo,
    isGuest: userId === null,
    ownerId: scope,
    isLoading: !ready || products.isLoading || records.isLoading,
    error: products.error ?? records.error ?? null,
    products: products.data ?? EMPTY,
    records: records.data ?? EMPTY,
    listings,
    listingsLoading: !ready || ownListings.isLoading,
    requests: requests.data ?? EMPTY,
    activities: activities.data ?? EMPTY,
    saved: saved.data ?? EMPTY,
    messages: messages.data ?? EMPTY,
    actions,
  };
}

export type Store = ReturnType<typeof useStore>;
