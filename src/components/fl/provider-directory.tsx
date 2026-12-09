import { Clock, MapPin, Navigation, Phone } from "lucide-react";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import type { Provider } from "@/lib/data/demo";
import type { Store } from "@/lib/data/store";
import { shortDate } from "@/lib/format";
import type { RequestKind, ServiceRequest } from "@/lib/models";
import { errorMessage, Pill, SampleBadge } from "./bits";

export const directionsUrl = (p: Provider) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.area}, ${p.location}`)}`;

export function noPhone() {
  toast.message("No phone number for sample providers", { description: "These are demonstration entries, not real businesses. Use the request form instead." });
}

interface CardProps {
  provider: Provider;
  servicesLabel: string;
  onDetails: () => void;
  detailsLabel: string;
  primary: ReactNode;
  showContact?: boolean;
}

export function ProviderCard({ provider, servicesLabel, onDetails, detailsLabel, primary, showContact }: CardProps) {
  return (
    <article className="fl-card flex flex-col p-5" data-testid="provider-card">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="font-semibold">{provider.name}</h3>
        <SampleBadge label="Sample · not a verified partner" />
      </div>
      <p className="mt-1 text-sm text-muted-foreground">{provider.categories.join(", ")}</p>
      <p className="mt-2 inline-flex items-center gap-1 text-sm">
        <MapPin className="size-3.5 text-primary" /> {provider.area}, {provider.location}
      </p>
      <p className="mt-1 inline-flex items-center gap-1 text-sm text-muted-foreground">
        <Clock className="size-3.5" /> {provider.hours}
      </p>
      <p className="mt-3 text-xs font-medium text-muted-foreground">{servicesLabel}</p>
      <div className="mt-1 flex flex-wrap gap-1.5">
        {provider.services.map((s) => (
          <Pill key={s}>{s}</Pill>
        ))}
      </div>
      {provider.priceNote ? <p className="mt-3 text-sm">{provider.priceNote} <span className="text-xs text-muted-foreground">(illustrative)</span></p> : null}
      <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-3">
        {primary}
        <Button size="sm" variant="outline" onClick={onDetails}>
          {detailsLabel}
        </Button>
        {showContact ? (
          <>
            <Button size="sm" variant="ghost" onClick={noPhone}>
              <Phone /> Call
            </Button>
            <Button asChild size="sm" variant="ghost">
              <a href={directionsUrl(provider)} target="_blank" rel="noreferrer">
                <Navigation /> Get Directions
              </a>
            </Button>
          </>
        ) : null}
      </div>
    </article>
  );
}

export function ProviderDetails({ provider, servicesLabel, note, onClose }: { provider: Provider | null; servicesLabel: string; note: string; onClose: () => void }) {
  return (
    <Dialog open={provider !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        {provider ? (
          <>
            <DialogHeader>
              <DialogTitle>{provider.name}</DialogTitle>
              <DialogDescription>Sample entry for demonstration. Not a real or verified partner.</DialogDescription>
            </DialogHeader>
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">Location</dt>
                <dd>
                  {provider.area}, {provider.location}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Hours and collection</dt>
                <dd>{provider.hours}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Contact details</dt>
                <dd>Phone and email are not available for sample entries. Use the request form to record a demo request.</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">{servicesLabel}</dt>
                <dd>{provider.services.join(", ")}</dd>
              </div>
              {provider.priceNote ? (
                <div>
                  <dt className="text-xs text-muted-foreground">Price estimate</dt>
                  <dd>{provider.priceNote} (illustrative)</dd>
                </div>
              ) : null}
            </dl>
            <p className="rounded-lg bg-warning px-3 py-2 text-xs text-warning-foreground">{note}</p>
            <Button asChild variant="outline">
              <a href={directionsUrl(provider)} target="_blank" rel="noreferrer">
                <Navigation /> Get Directions
              </a>
            </Button>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

const KIND_LABEL: Record<RequestKind, string> = { repair_quote: "Repair quote", donation: "Donation", recycling: "Recycling collection" };

export function RequestList({ store, kinds, id }: { store: Store; kinds: RequestKind[]; id: string }) {
  const [toCancel, setToCancel] = useState<ServiceRequest | null>(null);
  const requests = store.requests.filter((r) => kinds.includes(r.kind));
  const cancel = async () => {
    if (!toCancel) return;
    try {
      await store.actions.updateRequest(toCancel.id, { status: "Cancelled" });
      toast.success("Request cancelled");
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setToCancel(null);
    }
  };
  return (
    <section id={id} className="fl-card mt-6 scroll-mt-20 p-5">
      <h2 className="text-lg font-semibold">Your requests</h2>
      {requests.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">No requests yet. When you send one, its status appears here.</p>
      ) : (
        <ul className="mt-3 divide-y divide-border">
          {requests.map((r) => (
            <li key={r.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3 text-sm" data-testid="request-row">
              <span className="min-w-0">
                <span className="block font-medium">
                  {KIND_LABEL[r.kind]} · {r.productName}
                </span>
                <span className="block text-muted-foreground">
                  {r.providerName} · sent {shortDate(r.createdAt)}
                  {r.preferredDate ? ` · preferred ${shortDate(r.preferredDate)}` : ""}
                </span>
              </span>
              <span className="flex items-center gap-2">
                <Pill tone={r.status === "Cancelled" ? "red" : r.status === "Completed" ? "solid" : "green"}>{r.status}</Pill>
                {r.status === "Submitted" ? (
                  <Button size="sm" variant="ghost" onClick={() => setToCancel(r)}>
                    Cancel
                  </Button>
                ) : null}
              </span>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-3 text-xs text-muted-foreground">Demo: requests are saved in FutureLoop and stay "Submitted" because no real partners are connected yet.</p>
      <AlertDialog open={toCancel !== null} onOpenChange={(open) => !open && setToCancel(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this request?</AlertDialogTitle>
            <AlertDialogDescription>Your request to {toCancel?.providerName} will be marked as cancelled.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep request</AlertDialogCancel>
            <AlertDialogAction onClick={() => void cancel()}>Cancel request</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}

export function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
}
