import { createFileRoute, Link } from "@tanstack/react-router";
import { Bell, FileBadge2, HeartHandshake, Package, Recycle, ScanLine, ShoppingBag, Store, Wrench } from "lucide-react";

import { ConditionBadge, EmptyState, LoadingBlock, PageHeader, ProductImage, SampleBadge, Section, StatCard, StatusBadge } from "@/components/fl/bits";
import { Button } from "@/components/ui/button";
import { useProfile } from "@/lib/auth";
import { useStore } from "@/lib/data/store";
import { shortDate } from "@/lib/format";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/_shell/dashboard")({
  head: () => pageHead("Dashboard", "Your FutureLoop overview: products, recommendations, recent activity and notifications."),
  component: Dashboard,
});

const QUICK = [
  { to: "/scanner", label: "Scan a Product", text: "Register an item and compare its options.", icon: ScanLine },
  { to: "/products", label: "My Products", text: "View, edit and update what you have saved.", icon: Package },
  { to: "/passport", label: "Product Passport", text: "Service, repair and ownership history.", icon: FileBadge2 },
  { to: "/marketplace", label: "Explore Marketplace", text: "Browse items for sale, donation or rent.", icon: Store },
] as const;

function Dashboard() {
  const store = useStore();
  const profile = useProfile();
  if (store.isLoading) return <LoadingBlock label="Loading your dashboard…" />;

  const products = store.products;
  const repaired = new Set(store.records.filter((r) => r.type === "repair").map((r) => r.productId)).size;
  const count = (status: string) => products.filter((p) => p.status === status).length;
  const recommended = products.filter((p) => p.recommendation).sort((a, b) => (b.recommendationSavedAt ?? "").localeCompare(a.recommendationSavedAt ?? ""));
  const drafts = products.filter((p) => p.isDraft);
  const unscored = products.filter((p) => !p.isDraft && !p.recommendation);
  const openRequests = store.requests.filter((r) => r.status !== "Completed" && r.status !== "Cancelled");
  const firstName = profile.data?.fullName.split(" ")[0];

  const notifications: { text: string; to: "/products" | "/scanner" | "/donate-recycle" | "/repair" }[] = [];
  if (drafts.length) notifications.push({ text: `${drafts.length} draft ${drafts.length === 1 ? "product is" : "products are"} waiting to be finished.`, to: "/products" });
  if (unscored.length) notifications.push({ text: `${unscored.length} ${unscored.length === 1 ? "product has" : "products have"} no saved recommendation yet.`, to: "/products" });
  for (const r of openRequests.slice(0, 3)) {
    notifications.push({ text: `Your request to ${r.providerName} is "${r.status}".`, to: r.kind === "repair_quote" ? "/repair" : "/donate-recycle" });
  }

  return (
    <>
      <PageHeader
        title="Welcome to FutureLoop!"
        description={firstName ? `Good to see you, ${firstName}. Here is where your products stand.` : "Here is where your products stand."}
        actions={
          <Button asChild>
            <Link to="/scanner">
              <ScanLine /> Scan a Product
            </Link>
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatCard label="Total Products" value={products.length} icon={Package} />
        <StatCard label="Products Repaired" value={repaired} icon={Wrench} hint="With a repair record" />
        <StatCard label="Products Sold" value={count("Sold")} icon={ShoppingBag} />
        <StatCard label="Products Donated" value={count("Donated")} icon={HeartHandshake} />
        <StatCard label="Products Recycled" value={count("Recycled")} icon={Recycle} />
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {QUICK.map(({ to, label, text, icon: Icon }) => (
          <Link key={to} to={to} className="fl-card group p-5 transition-shadow hover:shadow-lift">
            <span className="flex size-10 items-center justify-center rounded-xl bg-leaf text-leaf-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              <Icon className="size-5" />
            </span>
            <h2 className="mt-3 font-semibold">{label}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{text}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Section
          title="Recent Products"
          action={
            <Button asChild variant="ghost" size="sm">
              <Link to="/products">View all</Link>
            </Button>
          }
        >
          {products.length === 0 ? (
            <EmptyState icon={Package} title="No products yet" description="Scan your first product to see it here." action={<Button asChild><Link to="/scanner">Scan a Product</Link></Button>} />
          ) : (
            <ul className="divide-y divide-border">
              {products.slice(0, 5).map((p) => (
                <li key={p.id}>
                  <Link to={p.isDraft ? "/scanner" : "/analysis/$productId"} params={{ productId: p.id }} search={p.isDraft ? { id: p.id } : {}} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-2.5 hover:opacity-80">
                    <ProductImage src={p.imageUrl} alt={p.name} className="size-12 rounded-lg" />
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{p.name || "Untitled draft"}</span>
                      <span className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                        {p.category} · <ConditionBadge condition={p.condition} /> {p.isSample ? <SampleBadge /> : null}
                      </span>
                    </span>
                    {p.isDraft ? <span className="text-xs font-medium text-warning-foreground">Draft</span> : <StatusBadge status={p.status} />}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Recent Recommendations">
          {recommended.length === 0 ? (
            <p className="text-sm text-muted-foreground">No saved recommendations yet. Open a product, compare its options and choose "Save Recommendation".</p>
          ) : (
            <ul className="divide-y divide-border">
              {recommended.slice(0, 5).map((p) => (
                <li key={p.id}>
                  <Link to="/recommendation/$productId" params={{ productId: p.id }} className="flex items-center justify-between gap-3 py-2.5 hover:opacity-80">
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{p.name}</span>
                      <span className="text-xs text-muted-foreground">Saved {shortDate(p.recommendationSavedAt)}</span>
                    </span>
                    <span className="shrink-0 rounded-full bg-leaf px-3 py-1 text-sm font-semibold text-leaf-foreground">
                      {p.recommendation} · {p.recommendationScore}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section
          title="Recent Activities"
          action={
            <Button asChild variant="ghost" size="sm">
              <Link to="/impact">View history</Link>
            </Button>
          }
        >
          {store.activities.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nothing yet. Your actions will appear here as you use FutureLoop.</p>
          ) : (
            <ul className="space-y-3">
              {store.activities.slice(0, 6).map((a) => (
                <li key={a.id} className="flex items-start justify-between gap-3 text-sm">
                  <span className="min-w-0">{a.message}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">{shortDate(a.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Notifications">
          {notifications.length === 0 ? (
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Bell className="size-4" /> You are all caught up.
            </p>
          ) : (
            <ul className="space-y-2">
              {notifications.map((n) => (
                <li key={n.text}>
                  <Link to={n.to} className="flex items-start gap-2 rounded-lg bg-surface px-3 py-2 text-sm hover:bg-accent">
                    <Bell className="mt-0.5 size-4 shrink-0 text-primary" /> {n.text}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>
    </>
  );
}
