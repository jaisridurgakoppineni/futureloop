import { createFileRoute, Link } from "@tanstack/react-router";
import { FileBadge2 } from "lucide-react";

import { ConditionBadge, EmptyState, LoadingBlock, PageHeader, ProductImage, SampleBadge } from "@/components/fl/bits";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/data/store";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/_shell/passport/")({
  head: () => pageHead("Product Passport", "Choose a product to open its digital Passport with warranty, service, repair and ownership history."),
  component: PassportList,
});

function PassportList() {
  const store = useStore();
  if (store.isLoading) return <LoadingBlock />;
  const products = store.products.filter((p) => !p.isDraft);
  return (
    <>
      <PageHeader title="Product Passport" description="Every saved product has a Passport: one record of its details and history that you can share with a buyer, repairer or new owner." />
      {products.length === 0 ? (
        <EmptyState
          icon={FileBadge2}
          title="No Passports yet"
          description="A Passport is created as soon as you save a product."
          action={
            <Button asChild>
              <Link to="/scanner">Scan a Product</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => {
            const count = store.records.filter((r) => r.productId === p.id).length;
            return (
              <Link key={p.id} to="/passport/$productId" params={{ productId: p.id }} className="fl-card overflow-hidden transition-shadow hover:shadow-lift">
                <ProductImage src={p.imageUrl} alt={p.name} className="aspect-4/3 w-full" />
                <div className="p-4">
                  <p className="truncate font-semibold">{p.name}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                    <ConditionBadge condition={p.condition} /> {p.isSample ? <SampleBadge /> : null}
                    <span>
                      {count} {count === 1 ? "record" : "records"}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
