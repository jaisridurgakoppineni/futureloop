import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Info, Lightbulb, RefreshCw } from "lucide-react";
import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { toast } from "sonner";

import { errorMessage, Field, LoadingBlock, MissingProduct, PageHeader, Pill, SampleBadge, ScoreBar, SelectField, Spinner, YesNo } from "@/components/fl/bits";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useProduct } from "@/lib/data/use-product";
import type { Store } from "@/lib/data/store";
import { calculateFutureScore, FACTOR_LABELS, WEIGHTS, type FactorId, type OptionScore } from "@/lib/engine/futurescore";
import { CONDITIONS, type Condition, type Product } from "@/lib/models";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/_shell/futurescore/$productId")({
  head: () => pageHead("FutureScore", "Compare selling, repairing, donating, recycling, upcycling and renting with a transparent score out of 100."),
  component: FutureScorePage,
});

const FACTORS = Object.keys(WEIGHTS) as FactorId[];
const detailLabel = (o: OptionScore) => `View ${o.id === "recycle" ? "Recycling" : o.label} Details`;

function FutureScorePage() {
  const { productId } = Route.useParams();
  const { store, product } = useProduct(productId);
  if (store.isLoading) return <LoadingBlock />;
  if (!product) return <MissingProduct />;
  return <Comparison key={product.id} product={product} store={store} />;
}

function Comparison({ product, store }: { product: Product; store: Store }) {
  const result = calculateFutureScore(product);
  const suitable = result.options.filter((o) => o.suitable);
  const unsuitable = result.options.filter((o) => !o.suitable);
  const [detail, setDetail] = useState<OptionScore | null>(null);
  const [draft, setDraft] = useState({
    condition: product.condition,
    isWorking: product.isWorking,
    needsRepair: product.needsRepair,
    repairCost: String(product.repairCost),
    resaleValue: String(product.resaleValue),
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const recalculate = async () => {
    const repairCost = Number(draft.repairCost);
    const resaleValue = Number(draft.resaleValue);
    if (Number.isNaN(resaleValue) || resaleValue < 0 || draft.resaleValue === "") return setError("Enter a resale value of 0 or more.");
    if (draft.needsRepair && (Number.isNaN(repairCost) || repairCost <= 0)) return setError("Enter the estimated repair cost.");
    setError(undefined);
    setBusy(true);
    try {
      await store.actions.updateProduct(
        product,
        {
          condition: draft.condition,
          isWorking: draft.isWorking,
          needsRepair: draft.needsRepair,
          repairCost: draft.needsRepair ? repairCost : 0,
          resaleValue,
          recommendation: null,
          recommendationScore: null,
          recommendationSavedAt: null,
        },
        { type: "analysed", message: `Scores recalculated for "${product.name}"` },
      );
      toast.success("Scores recalculated from the current details");
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader
        title="FutureScore"
        description={`How each option scores for "${product.name}", out of 100.`}
        eyebrow={
          <>
            <Pill tone="amber">Prototype scoring model</Pill>
            {product.isSample ? <SampleBadge label="Sample product" /> : null}
          </>
        }
        actions={
          <Button asChild>
            <Link to="/recommendation/$productId" params={{ productId: product.id }}>
              <Lightbulb /> Get Recommendation
            </Link>
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-4">
          {suitable.map((o, index) => (
            <article key={o.id} className="fl-card p-5" data-testid={`option-${o.id}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-semibold">{o.label}</h2>
                  {index === 0 ? <Pill tone="solid">Highest score</Pill> : null}
                </div>
                <p className="font-display text-3xl font-semibold tabular-nums">
                  {o.score}
                  <span className="text-sm font-normal text-muted-foreground"> / 100</span>
                </p>
              </div>
              <div className="mt-2">
                <ScoreBar value={o.score} strong={index === 0} />
              </div>
              <p className="mt-3 text-sm text-muted-foreground">{o.explanation}</p>
              <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
                {FACTORS.map((f) => (
                  <div key={f}>
                    <dt className="text-xs text-muted-foreground">{FACTOR_LABELS[f]}</dt>
                    <dd className="mt-1 text-sm font-semibold tabular-nums">{o.factors[f].score}</dd>
                    <ScoreBar value={o.factors[f].score} />
                  </div>
                ))}
              </dl>
              <Button variant="outline" size="sm" className="mt-4" onClick={() => setDetail(o)}>
                <Info /> {detailLabel(o)}
              </Button>
            </article>
          ))}

          {unsuitable.length > 0 ? (
            <section className="fl-card p-5">
              <h2 className="font-semibold">Not suggested for this product</h2>
              <ul className="mt-3 space-y-3">
                {unsuitable.map((o) => (
                  <li key={o.id} className="flex flex-wrap items-start justify-between gap-2 text-sm">
                    <span>
                      <span className="font-medium">{o.label}:</span> <span className="text-muted-foreground">{o.unsuitableReason}</span>
                    </span>
                    <Button variant="ghost" size="sm" onClick={() => setDetail(o)}>
                      {detailLabel(o)}
                    </Button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        <div className="space-y-4">
          <section className="fl-card p-5">
            <h2 className="font-semibold">Score comparison</h2>
            <div className="mt-3 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={suitable.map((o) => ({ name: o.label, score: o.score }))} layout="vertical" margin={{ left: 8, right: 16 }}>
                  <CartesianGrid horizontal={false} stroke="var(--color-border)" />
                  <XAxis type="number" domain={[0, 100]} tickLine={false} axisLine={false} fontSize={12} />
                  <YAxis type="category" dataKey="name" tickLine={false} axisLine={false} width={64} fontSize={12} />
                  <Tooltip cursor={{ fill: "var(--color-muted)" }} />
                  <Bar dataKey="score" radius={[0, 6, 6, 0]}>
                    {suitable.map((o, i) => (
                      <Cell key={o.id} fill={i === 0 ? "var(--color-primary)" : "var(--color-chart-3)"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="fl-card p-5">
            <h2 className="font-semibold">Adjust details and recalculate</h2>
            <p className="mt-1 text-xs text-muted-foreground">Change a detail and press Recalculate. The product is updated and every score is worked out again.</p>
            <div className="mt-4 space-y-4">
              <Field label="Condition" htmlFor="fs-condition">
                <SelectField id="fs-condition" value={draft.condition} onChange={(e) => setDraft((d) => ({ ...d, condition: e.target.value as Condition }))}>
                  {CONDITIONS.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </SelectField>
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <YesNo label="Working?" name="fs-working" value={draft.isWorking} onChange={(v) => setDraft((d) => ({ ...d, isWorking: v }))} />
                <YesNo label="Needs repair?" name="fs-repair" value={draft.needsRepair} onChange={(v) => setDraft((d) => ({ ...d, needsRepair: v }))} />
                <Field label="Repair cost (₹)" htmlFor="fs-repairCost">
                  <Input id="fs-repairCost" type="number" min={0} value={draft.repairCost} disabled={!draft.needsRepair} onChange={(e) => setDraft((d) => ({ ...d, repairCost: e.target.value }))} />
                </Field>
                <Field label="Resale value (₹)" htmlFor="fs-resaleValue">
                  <Input id="fs-resaleValue" type="number" min={0} value={draft.resaleValue} onChange={(e) => setDraft((d) => ({ ...d, resaleValue: e.target.value }))} />
                </Field>
              </div>
              {error ? (
                <p className="text-xs font-medium text-destructive" role="alert">
                  {error}
                </p>
              ) : null}
              <Button variant="outline" className="w-full" onClick={() => void recalculate()} disabled={busy}>
                {busy ? <Spinner /> : <RefreshCw />} Recalculate
              </Button>
            </div>
          </section>

          <section className="fl-card p-5">
            <h2 className="font-semibold">How scores are calculated</h2>
            <ul className="mt-3 space-y-1.5 text-sm">
              {FACTORS.map((f) => (
                <li key={f} className="flex justify-between">
                  <span>{FACTOR_LABELS[f]}</span>
                  <span className="font-semibold tabular-nums">{Math.round(WEIGHTS[f] * 100)}%</span>
                </li>
              ))}
            </ul>
            <ul className="mt-4 list-disc space-y-1.5 pl-4 text-xs text-muted-foreground">
              {result.assumptions.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </section>

          <Button asChild variant="ghost">
            <Link to="/analysis/$productId" params={{ productId: product.id }}>
              <ArrowLeft /> Back to analysis
            </Link>
          </Button>
        </div>
      </div>

      <Dialog open={detail !== null} onOpenChange={(open) => !open && setDetail(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          {detail ? (
            <>
              <DialogHeader>
                <DialogTitle>
                  {detail.label}: {detail.suitable ? `${detail.score} / 100` : "not suggested"}
                </DialogTitle>
                <DialogDescription>{detail.suitable ? detail.explanation : detail.unsuitableReason}</DialogDescription>
              </DialogHeader>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs text-muted-foreground">
                    <th className="py-2 font-medium">Factor</th>
                    <th className="py-2 text-right font-medium">Score</th>
                    <th className="py-2 text-right font-medium">Weight</th>
                    <th className="py-2 text-right font-medium">Points</th>
                  </tr>
                </thead>
                <tbody>
                  {FACTORS.map((f) => (
                    <tr key={f} className="border-b border-border align-top">
                      <td className="py-2 pr-3">
                        <span className="font-medium">{FACTOR_LABELS[f]}</span>
                        <span className="block text-xs text-muted-foreground">{detail.factors[f].note}</span>
                      </td>
                      <td className="py-2 text-right tabular-nums">{detail.factors[f].score}</td>
                      <td className="py-2 text-right tabular-nums">{Math.round(WEIGHTS[f] * 100)}%</td>
                      <td className="py-2 text-right font-semibold tabular-nums">{(detail.factors[f].score * WEIGHTS[f]).toFixed(1)}</td>
                    </tr>
                  ))}
                  <tr>
                    <td className="py-2 font-semibold" colSpan={3}>
                      Total (rounded)
                    </td>
                    <td className="py-2 text-right font-semibold tabular-nums">{detail.score}</td>
                  </tr>
                </tbody>
              </table>
              <p className="rounded-lg bg-surface px-3 py-2 text-sm">
                <span className="font-medium">Likely financial outcome:</span> {detail.financialOutcome}
              </p>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
