import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Download, HeartHandshake, History, Leaf, Recycle, RefreshCcw, Share2, Wrench } from "lucide-react";
import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { toast } from "sonner";

import { LoadingBlock, PageHeader, Pill, Section, Spinner, StatCard } from "@/components/fl/bits";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/data/store";
import { shortDate } from "@/lib/format";
import { IMPACT_ASSUMPTIONS, summariseImpact } from "@/lib/impact";
import { downloadImpactReport } from "@/lib/pdf";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/_shell/impact")({
  head: () => pageHead("Impact Dashboard", "See how many products you have reused, repaired, donated and recycled, with an estimate of waste avoided."),
  component: Impact,
});

const COLORS = ["var(--color-chart-1)", "var(--color-chart-2)", "var(--color-chart-3)", "var(--color-chart-4)", "var(--color-chart-5)"];

function Impact() {
  const store = useStore();
  const [showAll, setShowAll] = useState(false);
  const [busy, setBusy] = useState(false);
  if (store.isLoading) return <LoadingBlock />;

  const s = summariseImpact(store.products, store.records);
  const outcomes = [
    { name: "Repaired", value: s.repaired },
    { name: "Sold", value: s.sold },
    { name: "Donated", value: s.donated },
    { name: "Recycled", value: s.recycled },
  ];
  const total = outcomes.reduce((n, o) => n + o.value, 0);
  const history = showAll ? store.activities : store.activities.slice(0, 8);

  const report = async () => {
    setBusy(true);
    try {
      await downloadImpactReport(s, store.activities, IMPACT_ASSUMPTIONS);
      toast.success("Report downloaded");
    } catch {
      toast.error("The report could not be created. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const share = async () => {
    const text = `My FutureLoop impact so far: ${s.repaired} repaired, ${s.reused} reused, ${s.recycled} recycled, about ${s.wasteKg.toFixed(1)} kg of waste avoided (estimate). ${window.location.origin}`;
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ title: "My FutureLoop impact", text });
      else {
        await navigator.clipboard.writeText(text);
        toast.success("Impact summary copied", { description: "Paste it anywhere to share." });
      }
    } catch (error) {
      if ((error as DOMException).name !== "AbortError") toast.message("Copy this summary", { description: text });
    }
  };

  return (
    <>
      <PageHeader
        title="Impact Dashboard"
        description="What your recorded actions add up to."
        eyebrow={<Pill tone="amber">Environmental figures are estimates</Pill>}
        actions={
          <>
            <Button variant="outline" onClick={() => { setShowAll(true); document.getElementById("impact-history")?.scrollIntoView({ behavior: "smooth" }); }}>
              <History /> View History
            </Button>
            <Button variant="outline" onClick={() => void share()}>
              <Share2 /> Share Impact
            </Button>
            <Button onClick={() => void report()} disabled={busy}>
              {busy ? <Spinner /> : <Download />} Download Report
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatCard label="Products reused" value={s.reused} icon={RefreshCcw} hint="Sold or donated" />
        <StatCard label="Products repaired" value={s.repaired} icon={Wrench} />
        <StatCard label="Products donated" value={s.donated} icon={HeartHandshake} />
        <StatCard label="Products recycled" value={s.recycled} icon={Recycle} />
        <StatCard label="Estimated waste avoided" value={`${s.wasteKg.toFixed(1)} kg`} icon={Leaf} hint="Estimate" />
      </div>

      {total === 0 ? (
        <p className="fl-card mt-6 p-6 text-center text-sm text-muted-foreground">
          No outcomes recorded yet. Mark a product as Sold, Donated or Recycled in My Products, or add a repair record to its Passport, and it will be counted here.
        </p>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <Section title="Products by outcome">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={outcomes}>
                  <CartesianGrid vertical={false} stroke="var(--color-border)" />
                  <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={12} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} width={24} />
                  <Tooltip cursor={{ fill: "var(--color-muted)" }} />
                  <Bar dataKey="value" name="Products" fill="var(--color-primary)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Section>
          <Section title="Counted products by category">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={s.byCategory} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85} paddingAngle={2}>
                    {s.byCategory.map((c, i) => (
                      <Cell key={c.name} fill={COLORS[i % COLORS.length] ?? "var(--color-primary)"} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Section>
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section id="impact-history" className="fl-card scroll-mt-20 p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Activity history</h2>
            {store.activities.length > 8 ? (
              <Button variant="ghost" size="sm" onClick={() => setShowAll((v) => !v)}>
                {showAll ? "Show less" : `Show all ${store.activities.length}`}
              </Button>
            ) : null}
          </div>
          {history.length === 0 ? (
            <p className="text-sm text-muted-foreground">No activity recorded yet.</p>
          ) : (
            <ul className="space-y-3">
              {history.map((a) => (
                <li key={a.id} className="flex items-start justify-between gap-3 text-sm">
                  <span className="min-w-0">{a.message}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">{shortDate(a.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <Section title="How the estimate works">
          <ul className="list-disc space-y-2 pl-4 text-sm text-muted-foreground">
            {IMPACT_ASSUMPTIONS.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </Section>
      </div>

      <Button asChild variant="ghost" className="mt-6">
        <Link to="/dashboard">
          <ArrowLeft /> Back to Dashboard
        </Link>
      </Button>
    </>
  );
}
