import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import { ConditionBadge, LoadingBlock, Pill, ProductImage } from "@/components/fl/bits";
import { Logo } from "@/components/fl/logo";
import { PassportTimeline, type TimelineRecord } from "@/components/fl/passport-timeline";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { findLocalPassport } from "@/lib/data/local-repo";
import { ageLabel, shortDate } from "@/lib/format";
import type { Condition } from "@/lib/models";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/p/$shareId")({
  head: () => ({
    meta: [...pageHead("Product Passport", "A read-only FutureLoop Product Passport with product details and history.").meta, { name: "robots", content: "noindex" }],
  }),
  component: PublicPassport,
});

// Only fields that are safe to show to anyone. No owner name, location, prices or files.
interface PublicPassportData {
  name: string;
  category: string;
  brand: string;
  model: string;
  purchaseYear: number | null;
  purchaseDate: string | null;
  ageYears: number;
  condition: Condition;
  isWorking: boolean;
  hasWarranty: boolean;
  warrantyDetails: string;
  hasBill: boolean;
  imageUrl: string | null;
  records: TimelineRecord[];
  deviceOnly: boolean;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function loadPassport(shareId: string): Promise<PublicPassportData | null> {
  if (!UUID.test(shareId)) return null;
  const { data, error } = await supabase.rpc("get_public_passport", { _share_id: shareId });
  if (error) throw new Error("This Passport could not be loaded. Please try again.");
  if (data) return { ...(data as unknown as Omit<PublicPassportData, "deviceOnly">), deviceOnly: false };
  const local = findLocalPassport(shareId);
  if (!local || local.product.isDraft) return null;
  const p = local.product;
  return {
    name: p.name,
    category: p.category,
    brand: p.brand,
    model: p.model,
    purchaseYear: p.purchaseYear,
    purchaseDate: p.purchaseDate,
    ageYears: p.ageYears,
    condition: p.condition,
    isWorking: p.isWorking,
    hasWarranty: p.hasWarranty,
    warrantyDetails: p.warrantyDetails,
    hasBill: p.hasBill,
    imageUrl: p.imageUrl,
    records: local.records.map((r) => ({ id: r.id, type: r.type, title: r.title, details: r.details, recordDate: r.recordDate, verified: r.verified })),
    deviceOnly: true,
  };
}

function PublicPassport() {
  const { shareId } = Route.useParams();
  const query = useQuery({ queryKey: ["public-passport", shareId], queryFn: () => loadPassport(shareId), retry: 1 });
  const passport = query.data;

  return (
    <div className="min-h-screen bg-surface">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4">
          <Link to="/" aria-label="FutureLoop home">
            <Logo />
          </Link>
          <Pill tone="green">Public Passport · read-only</Pill>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-8">
        {query.isPending ? (
          <LoadingBlock label="Loading Passport…" />
        ) : !passport ? (
          <div className="fl-card px-6 py-12 text-center">
            <h1 className="text-xl font-semibold">{query.isError ? "This Passport could not be loaded" : "Passport not available"}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{query.isError ? "Please check your connection and try again." : "The link may be wrong, the owner may have made it private, or it was created in guest mode on another device."}</p>
            <Button asChild className="mt-5">
              <Link to="/">Go to FutureLoop</Link>
            </Button>
          </div>
        ) : (
          <>
            {passport.deviceOnly ? <p className="mb-4 rounded-lg bg-warning px-4 py-2 text-sm text-warning-foreground">This Passport was created in guest mode and can only be opened on this device.</p> : null}
            <section className="fl-card overflow-hidden">
              <ProductImage src={passport.imageUrl} alt={passport.name} className="aspect-video w-full" />
              <div className="p-6">
                <h1 className="text-2xl font-semibold">{passport.name}</h1>
                <p className="text-sm text-muted-foreground">{[passport.brand, passport.model].filter(Boolean).join(" · ") || passport.category}</p>
                <dl className="mt-5 grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
                  <div>
                    <dt className="text-xs text-muted-foreground">Category</dt>
                    <dd className="font-medium">{passport.category}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Purchase year</dt>
                    <dd className="font-medium">{passport.purchaseYear ?? (passport.purchaseDate ? shortDate(passport.purchaseDate) : "—")}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Age</dt>
                    <dd className="font-medium">{ageLabel(Number(passport.ageYears))}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Condition</dt>
                    <dd className="mt-0.5">
                      <ConditionBadge condition={passport.condition} />
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Working</dt>
                    <dd className="font-medium">{passport.isWorking ? "Yes" : "No"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Warranty</dt>
                    <dd className="font-medium">{passport.hasWarranty ? passport.warrantyDetails || "Available" : "None"}</dd>
                  </div>
                </dl>
                <p className="mt-5 rounded-lg bg-surface px-3 py-2 text-xs text-muted-foreground">
                  {passport.records.some((r) => r.verified) ? "Records marked Verified were confirmed by a trusted partner. " : ""}
                  Records marked "User-entered" were added by the owner and have not been verified by FutureLoop.
                </p>
              </div>
            </section>
            <section className="fl-card mt-4 p-6">
              <h2 className="mb-4 text-lg font-semibold">History</h2>
              <PassportTimeline records={passport.records} />
            </section>
          </>
        )}
      </main>
    </div>
  );
}
