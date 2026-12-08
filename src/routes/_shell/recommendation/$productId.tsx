import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, FileBadge2, HeartHandshake, Recycle, Save, Store, Wrench } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { errorMessage, LoadingBlock, MissingProduct, PageHeader, Pill, ProductImage, SampleBadge, ScoreBar, Spinner } from "@/components/fl/bits";
import { Button } from "@/components/ui/button";
import { useProduct } from "@/lib/data/use-product";
import { calculateFutureScore, FACTOR_LABELS, WEIGHTS, type FactorId, type OptionId } from "@/lib/engine/futurescore";
import { shortDate } from "@/lib/format";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/_shell/recommendation/$productId")({
  head: () => pageHead("Smart Recommendation", "The best-scoring next step for your product, with reasons, financial outcome, alternatives and assumptions."),
  component: Recommendation,
});

const HEADLINE: Record<OptionId, string> = {
  sell: "Sell it",
  repair: "Repair it",
  donate: "Donate it",
  recycle: "Recycle it responsibly",
  upcycle: "Upcycle it",
  rent: "Rent it out",
};

function Recommendation() {
  const { productId } = Route.useParams();
  const { store, product } = useProduct(productId);
  const [saving, setSaving] = useState(false);
  if (store.isLoading) return <LoadingBlock />;
  if (!product) return <MissingProduct />;

  const result = calculateFutureScore(product);
  const best = result.best;
  const factors = (Object.keys(WEIGHTS) as FactorId[]).slice().sort((a, b) => best.factors[b].score * WEIGHTS[b] - best.factors[a].score * WEIGHTS[a]);
  const isSaved = product.recommendation === best.label && product.recommendationScore === best.score;
  const primary = (id: OptionId) => (best.id === id ? "default" : "outline");

  const save = async () => {
    setSaving(true);
    try {
      await store.actions.updateProduct(
        product,
        { recommendation: best.label, recommendationScore: best.score, recommendationSavedAt: new Date().toISOString() },
        { type: "recommendation", message: `Recommendation saved for "${product.name}": ${best.label} (${best.score})` },
      );
      toast.success("Recommendation saved", { description: "It now shows on My Products and your dashboard." });
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Smart Recommendation"
        description="Based on your FutureScore results. It changes whenever the product's details change."
        eyebrow={
          <>
            <Pill tone="amber">Estimate, not a guarantee</Pill>
            {product.isSample ? <SampleBadge label="Sample product" /> : null}
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-4">
          <section className="fl-card overflow-hidden">
            <div className="bg-primary p-6 text-primary-foreground">
              <p className="text-sm text-primary-foreground/80">Best option for {product.name}</p>
              <div className="mt-1 flex flex-wrap items-end justify-between gap-3">
                <h2 className="text-3xl font-semibold sm:text-4xl" data-testid="best-option">
                  {HEADLINE[best.id]}
                </h2>
                <p className="font-display text-4xl font-semibold tabular-nums">
                  {best.score}
                  <span className="text-base font-normal text-primary-foreground/80"> / 100 FutureScore</span>
                </p>
              </div>
            </div>
            <div className="p-6">
              {result.closeCall && result.alternatives[0] ? (
                <p className="mb-4 rounded-lg bg-warning px-3 py-2 text-sm text-warning-foreground">
                  This is a close call: {result.alternatives[0].label} scores {result.alternatives[0].score}, only {best.score - result.alternatives[0].score} {best.score - result.alternatives[0].score === 1 ? "point" : "points"} behind. Either could be right for you.
                </p>
              ) : null}
              <h3 className="font-semibold">Why this is recommended</h3>
              <p className="mt-1 text-sm text-muted-foreground">{best.explanation}</p>
              <ul className="mt-3 space-y-3">
                {factors.map((f) => (
                  <li key={f} className="text-sm">
                    <div className="flex justify-between gap-3">
                      <span className="font-medium">{FACTOR_LABELS[f]}</span>
                      <span className="tabular-nums text-muted-foreground">{best.factors[f].score} / 100</span>
                    </div>
                    <ScoreBar value={best.factors[f].score} strong />
                    <p className="mt-1 text-muted-foreground">{best.factors[f].note}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <div className="grid gap-4 sm:grid-cols-2">
            <section className="fl-card p-5">
              <h3 className="font-semibold">Estimated financial outcome</h3>
              <p className="mt-2 text-sm text-muted-foreground">{best.financialOutcome}</p>
              <p className="mt-2 text-xs text-muted-foreground">Actual amounts depend on buyers, repair quotes and local demand.</p>
            </section>
            <section className="fl-card p-5">
              <h3 className="font-semibold">Environmental considerations</h3>
              <p className="mt-2 text-sm text-muted-foreground">{best.factors.environmental.note}</p>
            </section>
          </div>

          <section className="fl-card p-5">
            <h3 className="font-semibold">Alternative options</h3>
            {result.alternatives.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">No other option suits this product right now.</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {result.alternatives.map((o) => (
                  <li key={o.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 text-sm">
                    <span className="min-w-0">
                      <span className="font-medium">{o.label}</span>
                      <span className="block text-muted-foreground">{o.explanation}</span>
                    </span>
                    <span className="font-semibold tabular-nums">{o.score}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="fl-card p-5">
            <h3 className="font-semibold">Assumptions and uncertainty</h3>
            <ul className="mt-3 list-disc space-y-1.5 pl-4 text-sm text-muted-foreground">
              {result.assumptions.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </section>
        </div>

        <div className="space-y-4">
          <section className="fl-card overflow-hidden">
            <ProductImage src={product.imageUrl} alt={product.name} className="aspect-4/3 w-full" />
            <div className="p-4">
              <p className="font-semibold">{product.name}</p>
              <p className="text-sm text-muted-foreground">
                {product.category} · {product.condition}
              </p>
              {product.recommendationSavedAt ? <p className="mt-2 text-xs text-muted-foreground">Last saved: {product.recommendation} ({product.recommendationScore}) on {shortDate(product.recommendationSavedAt)}</p> : null}
            </div>
          </section>

          <section className="fl-card space-y-2 p-5">
            <h3 className="mb-1 font-semibold">Take action</h3>
            <Button asChild variant={primary("repair")} className="w-full justify-start">
              <Link to="/repair" search={{ productId }}>
                <Wrench /> Proceed with Repair
              </Link>
            </Button>
            <Button asChild variant={primary("sell")} className="w-full justify-start">
              <Link to="/marketplace/new" search={{ productId }}>
                <Store /> Sell Instead
              </Link>
            </Button>
            <Button asChild variant={primary("donate")} className="w-full justify-start">
              <Link to="/donate-recycle" search={{ tab: "donation", productId }}>
                <HeartHandshake /> Donate Instead
              </Link>
            </Button>
            <Button asChild variant={primary("recycle")} className="w-full justify-start">
              <Link to="/donate-recycle" search={{ tab: "recycling", productId }}>
                <Recycle /> Recycle Instead
              </Link>
            </Button>
            <div className="my-2 border-t border-border" />
            <Button variant="secondary" className="w-full justify-start" onClick={() => void save()} disabled={saving}>
              {saving ? <Spinner /> : <Save />} {isSaved ? "Recommendation Saved · Save Again" : "Save Recommendation"}
            </Button>
            <Button asChild variant="outline" className="w-full justify-start">
              <Link to="/passport/$productId" params={{ productId }}>
                <FileBadge2 /> View Product Passport
              </Link>
            </Button>
            <Button asChild variant="ghost" className="w-full justify-start">
              <Link to="/futurescore/$productId" params={{ productId }}>
                <ArrowLeft /> Back to FutureScore
              </Link>
            </Button>
          </section>
        </div>
      </div>
    </>
  );
}
