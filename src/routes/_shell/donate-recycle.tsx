import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { HeartHandshake, ListChecks, Recycle, Search } from "lucide-react";
import { useState } from "react";

import { EmptyState, Field, LoadingBlock, PageHeader, Pill, SelectField } from "@/components/fl/bits";
import { ProviderCard, ProviderDetails, RequestList, scrollToId } from "@/components/fl/provider-directory";
import { RequestDialog } from "@/components/fl/request-dialog";
import { Button } from "@/components/ui/button";
import { CITIES, DEMO_DONATION_ORGS, DEMO_RECYCLERS, type Provider } from "@/lib/data/demo";
import { useStore } from "@/lib/data/store";
import { CATEGORIES } from "@/lib/models";
import { pageHead } from "@/lib/site";
import { cn } from "@/lib/utils";

type Tab = "donation" | "recycling";
interface Search {
  tab?: Tab;
  productId?: string;
}

export const Route = createFileRoute("/_shell/donate-recycle")({
  validateSearch: (s: Record<string, unknown>): Search => {
    const out: Search = {};
    if (s["tab"] === "donation" || s["tab"] === "recycling") out.tab = s["tab"];
    if (typeof s["productId"] === "string") out.productId = s["productId"];
    return out;
  },
  head: () => pageHead("Donation and Recycling", "Find donation organisations and recyclers, send a request and track its status."),
  component: DonateRecycle,
});

const COPY = {
  donation: { find: "Find Donation Centre", act: "Donate Product", services: "Product types this sample entry lists", empty: "No donation organisations match", icon: HeartHandshake },
  recycling: { find: "Find Recycler", act: "Request Collection", services: "Materials this sample entry lists", empty: "No recyclers match", icon: Recycle },
} as const;

function DonateRecycle() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const store = useStore();
  const tab: Tab = search.tab ?? "donation";
  const product = store.products.find((p) => p.id === search.productId) ?? null;
  const [draft, setDraft] = useState<{ category: string; location: string } | null>(null);
  const [applied, setApplied] = useState<{ category: string; location: string } | null>(null);
  const [details, setDetails] = useState<Provider | null>(null);
  const [request, setRequest] = useState<Provider | null>(null);
  if (store.isLoading) return <LoadingBlock />;

  const initial = { category: product?.category ?? "", location: "" };
  const form = draft ?? initial;
  const filters = applied ?? initial;
  const copy = COPY[tab];
  const list = (tab === "donation" ? DEMO_DONATION_ORGS : DEMO_RECYCLERS).filter((o) => (!filters.category || o.categories.some((c) => c === filters.category)) && (!filters.location || o.location === filters.location));
  const switchTab = (next: Tab) => {
    const s: Search = { tab: next };
    if (search.productId) s.productId = search.productId;
    void navigate({ to: "/donate-recycle", search: s });
  };

  return (
    <>
      <PageHeader
        title="Donation and Recycling"
        description="Pass a usable product on, or send one at the end of its life for responsible recycling."
        eyebrow={<Pill tone="amber">Demo data: sample organisations, acceptance not confirmed</Pill>}
        actions={
          <Button variant="outline" onClick={() => scrollToId("dr-requests")}>
            <ListChecks /> Track Request
          </Button>
        }
      />

      <div className="mb-4 inline-flex rounded-lg border border-border bg-background p-1" role="tablist">
        {(["donation", "recycling"] as const).map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => switchTab(t)} className={cn("cursor-pointer rounded-md px-4 py-2 text-sm font-medium transition-colors", tab === t ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent")}>
            {t === "donation" ? "Donation" : "Recycling"}
          </button>
        ))}
      </div>

      {product ? (
        <p className="mb-4 rounded-lg bg-leaf px-4 py-3 text-sm text-leaf-foreground">
          Looking for a {tab === "donation" ? "new home" : "recycler"} for <span className="font-semibold">{product.name}</span> ({product.category}, {product.condition}).
        </p>
      ) : null}

      <form
        className="fl-card mb-6 grid gap-3 p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
        onSubmit={(e) => {
          e.preventDefault();
          setApplied(form);
        }}
      >
        <Field label={tab === "donation" ? "Product type" : "Material or product type"} htmlFor="dr-category">
          <SelectField id="dr-category" value={form.category} onChange={(e) => setDraft({ ...form, category: e.target.value })}>
            <option value="">All types</option>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </SelectField>
        </Field>
        <Field label="Location" htmlFor="dr-location">
          <SelectField id="dr-location" value={form.location} onChange={(e) => setDraft({ ...form, location: e.target.value })}>
            <option value="">All locations</option>
            {CITIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </SelectField>
        </Field>
        <Button type="submit">
          <Search /> {copy.find}
        </Button>
      </form>

      <h2 className="mb-3 text-lg font-semibold">{tab === "donation" ? "Donation organisations" : "Recycling organisations and e-waste collection"}</h2>
      {list.length === 0 ? (
        <EmptyState
          icon={copy.icon}
          title={copy.empty}
          description="Try another type or location."
          action={
            <Button
              onClick={() => {
                setDraft({ category: "", location: "" });
                setApplied({ category: "", location: "" });
              }}
            >
              Show all
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((o) => (
            <ProviderCard
              key={o.id}
              provider={o}
              servicesLabel={copy.services}
              detailsLabel="View Organisation"
              onDetails={() => setDetails(o)}
              primary={
                <Button size="sm" onClick={() => setRequest(o)}>
                  {copy.act}
                </Button>
              }
            />
          ))}
        </div>
      )}

      <RequestList store={store} kinds={["donation", "recycling"]} id="dr-requests" />
      <ProviderDetails provider={details} servicesLabel={copy.services} note="FutureLoop has not confirmed that this organisation accepts any particular item. Always check with a real organisation before you travel." onClose={() => setDetails(null)} />
      <RequestDialog kind={tab} provider={request} store={store} defaultProductId={search.productId} onClose={() => setRequest(null)} />
    </>
  );
}
