import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Filter, Plus, Search, Store } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { EmptyState, errorMessage, Field, LoadingBlock, PageHeader, SelectField } from "@/components/fl/bits";
import { ListingCard } from "@/components/fl/listing-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useStore } from "@/lib/data/store";
import { CATEGORIES, CONDITIONS } from "@/lib/models";
import { pageHead } from "@/lib/site";

interface MarketSearch {
  q?: string;
  category?: string;
  location?: string;
  condition?: string;
  type?: string;
  max?: number;
  saved?: boolean;
}

export const Route = createFileRoute("/_shell/marketplace/")({
  validateSearch: (s: Record<string, unknown>): MarketSearch => {
    const out: MarketSearch = {};
    for (const key of ["q", "category", "location", "condition", "type"] as const) {
      const value = s[key];
      if (typeof value === "string" && value) out[key] = value;
    }
    const max = Number(s["max"]);
    if (s["max"] !== undefined && !Number.isNaN(max) && max > 0) out.max = max;
    if (s["saved"] === true || s["saved"] === "true") out.saved = true;
    return out;
  },
  head: () => pageHead("Marketplace", "Browse used products for sale, donation or rent, and list your own."),
  component: Marketplace,
});

function Marketplace() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const store = useStore();
  const [draft, setDraft] = useState({
    q: search.q ?? "",
    category: search.category ?? "",
    location: search.location ?? "",
    condition: search.condition ?? "",
    type: search.type ?? "",
    max: search.max ? String(search.max) : "",
  });
  if (store.listingsLoading) return <LoadingBlock label="Loading listings…" />;

  const locations = [...new Set(store.listings.map((l) => l.location).filter(Boolean))].sort();
  const savedIds = new Set(store.saved.map((s) => s.listingId));
  const q = (search.q ?? "").toLowerCase();
  const results = store.listings.filter(
    (l) =>
      (!q || `${l.name} ${l.description} ${l.category}`.toLowerCase().includes(q)) &&
      (!search.category || l.category === search.category) &&
      (!search.location || l.location === search.location) &&
      (!search.condition || l.condition === search.condition) &&
      (!search.type || l.type === search.type) &&
      (search.max === undefined || l.price <= search.max) &&
      (!search.saved || savedIds.has(l.id)),
  );
  const filtered = Object.keys(search).length > 0;

  const apply = (e?: React.FormEvent) => {
    e?.preventDefault();
    const next: MarketSearch = {};
    if (draft.q.trim()) next.q = draft.q.trim();
    if (draft.category) next.category = draft.category;
    if (draft.location) next.location = draft.location;
    if (draft.condition) next.condition = draft.condition;
    if (draft.type) next.type = draft.type;
    if (draft.max && Number(draft.max) > 0) next.max = Number(draft.max);
    if (search.saved) next.saved = true;
    void navigate({ to: "/marketplace", search: next });
  };
  const clear = () => {
    setDraft({ q: "", category: "", location: "", condition: "", type: "", max: "" });
    void navigate({ to: "/marketplace", search: {} });
  };
  const toggle = async (id: string) => {
    try {
      const nowSaved = await store.actions.toggleSaved(id, store.saved);
      toast.success(nowSaved ? "Added to favourites" : "Removed from favourites");
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };
  const set = (key: keyof typeof draft) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setDraft((d) => ({ ...d, [key]: e.target.value }));

  return (
    <>
      <PageHeader
        title="Marketplace"
        description="Used products for sale, donation or rent, listed by FutureLoop members. FutureLoop does not handle payments or delivery: you arrange those directly."
        actions={
          <>
            <Button asChild variant="outline">
              <Link to="/marketplace" search={search.saved ? {} : { saved: true }}>
                {search.saved ? "Show all listings" : `Favourites (${store.saved.length})`}
              </Link>
            </Button>
            <Button asChild>
              <Link to="/marketplace/new">
                <Plus /> Sell a Product
              </Link>
            </Button>
          </>
        }
      />

      <form onSubmit={apply} className="fl-card mb-6 space-y-4 p-4">
        <div className="flex gap-2">
          <Input aria-label="Search listings" placeholder="Search by name, description or category" value={draft.q} onChange={set("q")} />
          <Button type="submit">
            <Search /> Search
          </Button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Field label="Type" htmlFor="f-type">
            <SelectField id="f-type" value={draft.type} onChange={set("type")}>
              <option value="">All types</option>
              <option value="sale">For sale</option>
              <option value="donation">Donation</option>
              <option value="rent">For rent</option>
            </SelectField>
          </Field>
          <Field label="Category" htmlFor="f-category">
            <SelectField id="f-category" value={draft.category} onChange={set("category")}>
              <option value="">All categories</option>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </SelectField>
          </Field>
          <Field label="Location" htmlFor="f-location">
            <SelectField id="f-location" value={draft.location} onChange={set("location")}>
              <option value="">All locations</option>
              {locations.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </SelectField>
          </Field>
          <Field label="Condition" htmlFor="f-condition">
            <SelectField id="f-condition" value={draft.condition} onChange={set("condition")}>
              <option value="">Any condition</option>
              {CONDITIONS.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </SelectField>
          </Field>
          <Field label="Maximum price (₹)" htmlFor="f-max">
            <Input id="f-max" type="number" min={0} value={draft.max} onChange={set("max")} />
          </Field>
        </div>
        <div className="flex gap-2">
          <Button type="submit" variant="outline">
            <Filter /> Filter
          </Button>
          <Button type="button" variant="ghost" onClick={clear}>
            Clear
          </Button>
          <span className="ml-auto self-center text-sm text-muted-foreground" data-testid="result-count">
            {results.length} {results.length === 1 ? "listing" : "listings"}
          </span>
        </div>
      </form>

      {results.length === 0 ? (
        filtered ? (
          <EmptyState icon={Store} title={search.saved ? "No favourites match" : "No listings match"} description="Try a different search or clear the filters." action={<Button onClick={clear}>Clear filters</Button>} />
        ) : (
          <EmptyState
            icon={Store}
            title="No listings yet"
            description="Nobody has listed a product yet. List one of your saved products to be the first."
            action={
              <Button asChild>
                <Link to="/marketplace/new">Sell a Product</Link>
              </Button>
            }
          />
        )
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {results.map((l) => (
            <ListingCard key={l.id} listing={l} saved={savedIds.has(l.id)} onToggleSaved={() => void toggle(l.id)} />
          ))}
        </div>
      )}
    </>
  );
}
