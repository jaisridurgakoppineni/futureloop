import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { ArrowLeft, BarChart3, Pencil, Save } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ConditionBadge, errorMessage, LoadingBlock, MissingProduct, PageHeader, Pill, ProductImage, SampleBadge, ScoreBar, Spinner, StatusBadge } from "@/components/fl/bits";
import { Button } from "@/components/ui/button";
import { ASSESSMENT_LABEL } from "@/lib/ai/image-analysis";
import { useProduct } from "@/lib/data/use-product";
import { calculateFutureScore, estimatePostRepairValue } from "@/lib/engine/futurescore";
import { ageLabel, inr } from "@/lib/format";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/_shell/analysis/$productId")({
  head: () => pageHead("Product Analysis", "A summary of your product's condition, repair feasibility, resale value and possible next uses."),
  component: Analysis,
});

const Entered = () => <Pill>Entered by you</Pill>;

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium">{children}</dd>
    </div>
  );
}

function Analysis() {
  const { productId } = Route.useParams();
  const { store, product } = useProduct(productId);
  const [saving, setSaving] = useState(false);
  if (store.isLoading) return <LoadingBlock />;
  if (!product) return <MissingProduct />;
  if (product.isDraft) return <Navigate to="/scanner" search={{ id: product.id }} replace />;

  const result = calculateFutureScore(product);
  const repair = result.options.find((o) => o.id === "repair");
  const postRepair = estimatePostRepairValue(product);
  const nextUses = result.options.filter((o) => o.suitable);

  const save = async () => {
    setSaving(true);
    try {
      await store.actions.updateProduct(product, { isDraft: false, status: product.status === "Added" ? "Analysed" : product.status });
      toast.success("Product saved", { description: "It is in My Products with its analysis." });
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Product Analysis"
        description="Built from the details you entered. Review them, then compare your options."
        eyebrow={
          <>
            <Pill tone="amber">{ASSESSMENT_LABEL}</Pill>
            {product.isSample ? <SampleBadge label="Sample product" /> : null}
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
        <section className="fl-card overflow-hidden">
          <ProductImage src={product.imageUrl} alt={product.name} className="aspect-4/3 w-full" />
          <div className="p-5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-semibold">{product.name}</h2>
              <StatusBadge status={product.status} />
            </div>
            <dl className="mt-3 divide-y divide-border">
              <Row label="Brand">{product.brand || "—"}</Row>
              <Row label="Model">{product.model || "—"}</Row>
              <Row label="Category">{product.category}</Row>
              <Row label="Age">{ageLabel(product.ageYears)}</Row>
              <Row label="Condition">
                <ConditionBadge condition={product.condition} />
              </Row>
              <Row label="Visible damage">{product.visibleDamage || "None reported"}</Row>
              <Row label="Working status">{product.isWorking ? "Working" : "Not working"}</Row>
              <Row label="Estimated repair cost">{product.needsRepair ? inr(product.repairCost) : "No repair needed"}</Row>
              <Row label="Estimated resale value">{inr(product.resaleValue)}</Row>
              <Row label="Warranty">{product.hasWarranty ? product.warrantyDetails || "Available" : "Not available"}</Row>
              <Row label="Purchase bill">{product.hasBill ? "Available" : "Not available"}</Row>
            </dl>
            <p className="mt-3 text-xs text-muted-foreground">All values above were entered by you. FutureLoop has not checked them against the photo or market prices.</p>
          </div>
        </section>

        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <article className="fl-card p-5">
              <h3 className="font-semibold">Product Condition</h3>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <ConditionBadge condition={product.condition} />
                <Pill tone={product.isWorking ? "green" : "red"}>{product.isWorking ? "Working" : "Not working"}</Pill>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">
                {product.visibleDamage ? `Reported damage: ${product.visibleDamage}.` : "No visible damage reported."} {ageLabel(product.ageYears)} old.
              </p>
              <div className="mt-3">
                <Entered />
              </div>
            </article>

            <article className="fl-card p-5">
              <h3 className="font-semibold">Repair Feasibility</h3>
              {repair?.suitable ? (
                <>
                  <p className="mt-2 font-display text-3xl font-semibold tabular-nums">
                    {repair.factors.feasibility.score}
                    <span className="text-base font-normal text-muted-foreground"> / 100</span>
                  </p>
                  <div className="mt-2">
                    <ScoreBar value={repair.factors.feasibility.score} strong />
                  </div>
                  <p className="mt-3 text-sm text-muted-foreground">{repair.factors.feasibility.note}</p>
                  <div className="mt-3">
                    <Pill tone="amber">Prototype estimate</Pill>
                  </div>
                </>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">You said this product does not need repair, so repair is not scored.</p>
              )}
            </article>

            <article className="fl-card p-5">
              <h3 className="font-semibold">Estimated Resale Value</h3>
              <p className="mt-2 font-display text-3xl font-semibold tabular-nums">{inr(product.resaleValue)}</p>
              <div className="mt-1">
                <Entered />
              </div>
              {product.needsRepair ? (
                <p className="mt-3 text-sm text-muted-foreground">
                  After a {inr(product.repairCost)} repair it could be worth about <span className="font-medium text-foreground">{inr(postRepair)}</span>. <Pill tone="amber">Prototype estimate</Pill>
                </p>
              ) : null}
              <p className="mt-3 text-xs text-muted-foreground">Not a market quotation. Actual sale prices can be higher or lower.</p>
            </article>

            <article className="fl-card p-5">
              <h3 className="font-semibold">Possible Next Uses</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {nextUses.map((o) => (
                  <Pill key={o.id} tone="green">
                    {o.label}
                  </Pill>
                ))}
              </div>
              <p className="mt-3 text-sm text-muted-foreground">These options suit this product's category and condition. Compare them to see how each one scores.</p>
            </article>
          </div>

          <div className="fl-card flex flex-wrap gap-2 p-5">
            <Button asChild>
              <Link to="/futurescore/$productId" params={{ productId }}>
                <BarChart3 /> Compare Options
              </Link>
            </Button>
            <Button variant="outline" onClick={() => void save()} disabled={saving}>
              {saving ? <Spinner /> : <Save />} Save Product
            </Button>
            <Button asChild variant="outline">
              <Link to="/scanner" search={{ id: productId }}>
                <Pencil /> Edit Details
              </Link>
            </Button>
            <Button asChild variant="ghost">
              <Link to="/scanner">
                <ArrowLeft /> Back
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
