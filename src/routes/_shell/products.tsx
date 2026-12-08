import { createFileRoute, Link } from "@tanstack/react-router";
import { Eye, FileBadge2, Package, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ConditionBadge, EmptyState, errorMessage, LoadingBlock, PageHeader, Pill, ProductImage, SampleBadge, SelectField, Spinner, StatusBadge } from "@/components/fl/bits";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/data/store";
import { shortDate } from "@/lib/format";
import { STATUSES, type Product, type ProductStatus } from "@/lib/models";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/_shell/products")({
  head: () => pageHead("My Products", "Manage your saved products: view, edit, update their status, open their Passport or delete them."),
  component: MyProducts,
});

function MyProducts() {
  const store = useStore();
  const [filter, setFilter] = useState<"All" | ProductStatus | "Drafts">("All");
  const [toDelete, setToDelete] = useState<Product | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);
  if (store.isLoading) return <LoadingBlock />;

  const products = store.products.filter((p) => (filter === "All" ? true : filter === "Drafts" ? p.isDraft : p.status === filter && !p.isDraft));

  const setStatus = async (product: Product, status: ProductStatus) => {
    setBusyId(product.id);
    try {
      await store.actions.updateProduct(product, { status }, { type: "status", message: `"${product.name}" marked as ${status}` });
      toast.success(`Status updated to ${status}`);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    try {
      await store.actions.deleteProduct(toDelete);
      toast.success(`"${toDelete.name || "Untitled product"}" deleted`);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setToDelete(null);
    }
  };

  const addSamples = async () => {
    setSeeding(true);
    try {
      await store.actions.addSampleProducts();
      toast.success("Five sample products added");
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setSeeding(false);
    }
  };

  return (
    <>
      <PageHeader
        title="My Products"
        description="Everything you have saved, with its current status and recommendation."
        actions={
          <Button asChild>
            <Link to="/scanner">
              <Plus /> Add New Product
            </Link>
          </Button>
        }
      />

      {store.products.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No products yet"
          description="Add your first product, or load five fictional sample products to explore how FutureLoop works."
          action={
            <>
              <Button asChild>
                <Link to="/scanner">Add New Product</Link>
              </Button>
              <Button variant="outline" onClick={() => void addSamples()} disabled={seeding}>
                {seeding ? <Spinner /> : null} Add sample products
              </Button>
            </>
          }
        />
      ) : (
        <>
          <div className="mb-4 flex items-center gap-2">
            <label htmlFor="status-filter" className="text-sm text-muted-foreground">
              Show
            </label>
            <SelectField id="status-filter" className="w-44" value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)}>
              <option>All</option>
              <option>Drafts</option>
              {STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </SelectField>
            <span className="text-sm text-muted-foreground">
              {products.length} {products.length === 1 ? "product" : "products"}
            </span>
          </div>
          {products.length === 0 ? (
            <p className="fl-card p-8 text-center text-sm text-muted-foreground">No products match this filter.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((p) => (
                <article key={p.id} className="fl-card flex flex-col overflow-hidden" data-testid="product-card">
                  <ProductImage src={p.imageUrl} alt={p.name} className="aspect-4/3 w-full" />
                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="min-w-0 truncate font-semibold">{p.name || "Untitled draft"}</h2>
                      {p.isDraft ? <Pill tone="amber">Draft</Pill> : <StatusBadge status={p.status} />}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                      {p.category} · <ConditionBadge condition={p.condition} /> {p.isSample ? <SampleBadge /> : null}
                    </div>
                    <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <dt className="text-muted-foreground">Date added</dt>
                        <dd className="font-medium">{shortDate(p.createdAt)}</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Recommendation</dt>
                        <dd className="font-medium">{p.recommendation ? `${p.recommendation} (${p.recommendationScore})` : "Not saved yet"}</dd>
                      </div>
                    </dl>
                    {!p.isDraft ? (
                      <div className="mt-3">
                        <label htmlFor={`status-${p.id}`} className="text-xs text-muted-foreground">
                          Update Status
                        </label>
                        <SelectField id={`status-${p.id}`} className="mt-1" value={p.status} disabled={busyId === p.id} onChange={(e) => void setStatus(p, e.target.value as ProductStatus)}>
                          {STATUSES.map((s) => (
                            <option key={s}>{s}</option>
                          ))}
                        </SelectField>
                      </div>
                    ) : null}
                    <div className="mt-4 flex flex-wrap gap-1.5 border-t border-border pt-3">
                      {p.isDraft ? (
                        <Button asChild size="sm">
                          <Link to="/scanner" search={{ id: p.id }}>
                            <Pencil /> Finish draft
                          </Link>
                        </Button>
                      ) : (
                        <>
                          <Button asChild size="sm">
                            <Link to="/analysis/$productId" params={{ productId: p.id }}>
                              <Eye /> View
                            </Link>
                          </Button>
                          <Button asChild size="sm" variant="outline">
                            <Link to="/scanner" search={{ id: p.id }}>
                              <Pencil /> Edit
                            </Link>
                          </Button>
                          <Button asChild size="sm" variant="outline">
                            <Link to="/passport/$productId" params={{ productId: p.id }}>
                              <FileBadge2 /> View Passport
                            </Link>
                          </Button>
                        </>
                      )}
                      <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => setToDelete(p)}>
                        <Trash2 /> Delete
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}

      <AlertDialog open={toDelete !== null} onOpenChange={(open) => !open && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete "{toDelete?.name || "Untitled product"}"?</AlertDialogTitle>
            <AlertDialogDescription>This removes the product and its Passport records. This cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep product</AlertDialogCancel>
            <AlertDialogAction onClick={() => void confirmDelete()}>Delete product</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
