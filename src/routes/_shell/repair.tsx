import { createFileRoute } from "@tanstack/react-router";
import { ListChecks, Search, Wrench } from "lucide-react";
import { useState } from "react";

import { EmptyState, Field, LoadingBlock, PageHeader, Pill, SelectField } from "@/components/fl/bits";
import { ProviderCard, ProviderDetails, RequestList, scrollToId } from "@/components/fl/provider-directory";
import { RequestDialog } from "@/components/fl/request-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CITIES, DEMO_REPAIR_SHOPS, type Provider } from "@/lib/data/demo";
import { useStore } from "@/lib/data/store";
import { CATEGORIES } from "@/lib/models";
import { inr } from "@/lib/format";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/_shell/repair")({
  validateSearch: (s: Record<string, unknown>): { productId?: string } => (typeof s["productId"] === "string" ? { productId: s["productId"] } : {}),
  head: () => pageHead("Repair Finder", "Find repair services by product category and location, and request a quote."),
  component: RepairFinder,
});

function RepairFinder() {
  const { productId } = Route.useSearch();
  const store = useStore();
  const product = store.products.find((p) => p.id === productId) ?? null;
  const [draft, setDraft] = useState({ q: "", category: "", location: "" });
  const [applied, setApplied] = useState<typeof draft | null>(null);
  const [details, setDetails] = useState<Provider | null>(null);
  const [quote, setQuote] = useState<Provider | null>(null);
  if (store.isLoading) return <LoadingBlock />;

  const filters = applied ?? { q: "", category: product?.category ?? "", location: "" };
  const q = filters.q.toLowerCase();
  const shops = DEMO_REPAIR_SHOPS.filter(
    (s) => (!q || `${s.name} ${s.services.join(" ")} ${s.area}`.toLowerCase().includes(q)) && (!filters.category || s.categories.some((c) => c === filters.category)) && (!filters.location || s.location === filters.location),
  );
  const shown = applied ?? { ...draft, category: product?.category ?? "" };

  return (
    <>
      <PageHeader
        title="Repair Finder"
        description="Look up repair services by what you need fixed and where you are."
        eyebrow={<Pill tone="amber">Demo data: sample providers until real partners are available</Pill>}
        actions={
          <Button variant="outline" onClick={() => scrollToId("repair-requests")}>
            <ListChecks /> Track Request
          </Button>
        }
      />

      {product ? (
        <p className="mb-4 rounded-lg bg-leaf px-4 py-3 text-sm text-leaf-foreground">
          Finding repair for <span className="font-semibold">{product.name}</span>
          {product.visibleDamage ? `: ${product.visibleDamage}` : ""}. Your estimated repair cost: {inr(product.repairCost)}.
        </p>
      ) : null}

      <form
        className="fl-card mb-6 grid gap-3 p-4 sm:grid-cols-[1.4fr_1fr_1fr_auto] sm:items-end"
        onSubmit={(e) => {
          e.preventDefault();
          setApplied({ ...shown, q: draft.q });
        }}
      >
        <Field label="Search" htmlFor="r-q">
          <Input id="r-q" placeholder="Shop name or service" value={draft.q} onChange={(e) => setDraft((d) => ({ ...d, q: e.target.value }))} />
        </Field>
        <Field label="Product category" htmlFor="r-category">
          <SelectField id="r-category" value={shown.category} onChange={(e) => setApplied({ ...shown, q: draft.q, category: e.target.value })}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </SelectField>
        </Field>
        <Field label="Location" htmlFor="r-location">
          <SelectField id="r-location" value={shown.location} onChange={(e) => setApplied({ ...shown, q: draft.q, location: e.target.value })}>
            <option value="">All locations</option>
            {CITIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </SelectField>
        </Field>
        <Button type="submit">
          <Search /> Search Repair Shops
        </Button>
      </form>

      {shops.length === 0 ? (
        <EmptyState icon={Wrench} title="No repair shops match" description="Try another category or location." action={<Button onClick={() => { setDraft({ q: "", category: "", location: "" }); setApplied({ q: "", category: "", location: "" }); }}>Show all shops</Button>} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {shops.map((s) => (
            <ProviderCard
              key={s.id}
              provider={s}
              servicesLabel="Services offered"
              detailsLabel="View Details"
              onDetails={() => setDetails(s)}
              showContact
              primary={
                <Button size="sm" onClick={() => setQuote(s)}>
                  Request Quote
                </Button>
              }
            />
          ))}
        </div>
      )}

      <RequestList store={store} kinds={["repair_quote"]} id="repair-requests" />
      <ProviderDetails provider={details} servicesLabel="Services offered" note="Prices are illustrative. Ask a real repair shop for a quote before deciding." onClose={() => setDetails(null)} />
      <RequestDialog kind="repair_quote" provider={quote} store={store} defaultProductId={productId} onClose={() => setQuote(null)} />
    </>
  );
}
