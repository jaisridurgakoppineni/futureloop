import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, FileBadge2, HandCoins, Heart, MapPin, MessageSquare, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ConditionBadge, EmptyState, errorMessage, Field, LoadingBlock, Pill, ProductImage, Section, Spinner } from "@/components/fl/bits";
import { listingPrice, TYPE_LABEL } from "@/components/fl/listing-card";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useStore } from "@/lib/data/store";
import { inr, shortDate } from "@/lib/format";
import { newId } from "@/lib/models";
import { pageHead } from "@/lib/site";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_shell/marketplace/$listingId")({
  head: () => pageHead("Listing", "Details of a FutureLoop Marketplace listing."),
  component: ListingDetail,
});

function ListingDetail() {
  const { listingId } = Route.useParams();
  const navigate = useNavigate();
  const store = useStore();
  const [dialog, setDialog] = useState<"offer" | "message" | null>(null);
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState(false);
  if (store.listingsLoading) return <LoadingBlock />;
  const listing = store.listings.find((l) => l.id === listingId);
  if (!listing) {
    return (
      <EmptyState
        icon={MessageSquare}
        title="Listing not found"
        description="It may have been removed by its owner."
        action={
          <Button asChild>
            <Link to="/marketplace">Back to Marketplace</Link>
          </Button>
        }
      />
    );
  }
  const isOwn = listing.userId === store.ownerId;
  const saved = store.saved.some((s) => s.listingId === listing.id);
  const mine = store.messages.filter((m) => m.listingId === listing.id);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = Number(amount);
    if (dialog === "offer" && (amount === "" || Number.isNaN(value) || value <= 0)) return setError("Enter an offer above 0.");
    if (dialog === "message" && message.trim().length < 5) return setError("Write a short message.");
    setError(undefined);
    setBusy(true);
    try {
      await store.actions.addMessage({ id: newId(), listingId: listing.id, listingName: listing.name, kind: dialog === "offer" ? "offer" : "message", amount: dialog === "offer" ? value : null, message: message.trim(), createdAt: new Date().toISOString() });
      toast.success(dialog === "offer" ? "Demo offer recorded" : "Demo message recorded", { description: "Saved to your list below. It is not delivered to the seller yet." });
      setDialog(null);
      setAmount("");
      setMessage("");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const toggle = async () => {
    try {
      toast.success((await store.actions.toggleSaved(listing.id, store.saved)) ? "Added to favourites" : "Removed from favourites");
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const remove = async () => {
    try {
      await store.actions.removeListing(listing);
      toast.success("Listing removed");
      await navigate({ to: "/marketplace" });
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <>
      <Button asChild variant="ghost" size="sm" className="mb-4">
        <Link to="/marketplace">
          <ArrowLeft /> Back to Marketplace
        </Link>
      </Button>
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <section className="fl-card h-fit overflow-hidden">
          <ProductImage src={listing.imageUrl} alt={listing.name} className="aspect-4/3 w-full" />
        </section>
        <div className="space-y-4">
          <section className="fl-card p-5">
            <div className="flex flex-wrap gap-1.5">
              <Pill tone="solid">{TYPE_LABEL[listing.type]}</Pill>
              {isOwn ? <Pill tone="green">Your listing</Pill> : null}
            </div>
            <h1 className="mt-2 text-2xl font-semibold">{listing.name}</h1>
            <p className="mt-1 font-display text-2xl font-semibold text-primary">{listingPrice(listing)}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <ConditionBadge condition={listing.condition} />
              <span>{listing.category}</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3.5" /> {listing.location}
              </span>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">{listing.description}</p>
            <p className="mt-4 text-sm">
              <span className="text-muted-foreground">Listed by</span> <span className="font-medium">{listing.sellerName}</span> <span className="text-muted-foreground">· {shortDate(listing.createdAt)}</span>
            </p>
            {listing.hasPassport && listing.shareId ? (
              <Button asChild variant="outline" size="sm" className="mt-3">
                <Link to="/p/$shareId" params={{ shareId: listing.shareId }}>
                  <FileBadge2 /> View Product Passport
                </Link>
              </Button>
            ) : (
              <p className="mt-3 inline-flex items-center gap-1 text-xs text-muted-foreground">
                <FileBadge2 className="size-3.5" /> No Product Passport for this listing
              </p>
            )}
          </section>

          <section className="fl-card space-y-2 p-5">
            {isOwn ? (
              <Button variant="outline" className="w-full text-destructive hover:text-destructive" onClick={() => setRemoving(true)}>
                <Trash2 /> Remove listing
              </Button>
            ) : (
              <>
                <Button className="w-full" onClick={() => setDialog("message")}>
                  <MessageSquare /> Contact Seller
                </Button>
                {listing.type !== "donation" ? (
                  <Button variant="outline" className="w-full" onClick={() => setDialog("offer")}>
                    <HandCoins /> Make an Offer
                  </Button>
                ) : null}
              </>
            )}
            <Button variant="outline" className="w-full" onClick={() => void toggle()} aria-pressed={saved}>
              <Heart className={cn(saved && "fill-primary text-primary")} /> {saved ? "Saved to favourites" : "Save Listing"}
            </Button>
            <p className="pt-1 text-xs text-muted-foreground">Demo: FutureLoop does not process payments or delivery, and messages are not yet delivered to sellers.</p>
          </section>

          {mine.length > 0 ? (
            <Section title="Your offers and messages">
              <ul className="space-y-2 text-sm">
                {mine.map((m) => (
                  <li key={m.id} className="rounded-lg bg-surface px-3 py-2">
                    <span className="font-medium">{m.kind === "offer" && m.amount !== null ? `Offer of ${inr(m.amount)}` : "Message"}</span> <span className="text-xs text-muted-foreground">· {shortDate(m.createdAt)} · Recorded (demo)</span>
                    {m.message ? <p className="text-muted-foreground">{m.message}</p> : null}
                  </li>
                ))}
              </ul>
            </Section>
          ) : null}
        </div>
      </div>

      <Dialog open={dialog !== null} onOpenChange={(open) => !open && setDialog(null)}>
        <DialogContent>
          <form onSubmit={send} noValidate>
            <DialogHeader>
              <DialogTitle>{dialog === "offer" ? "Make an Offer" : "Contact Seller"}</DialogTitle>
              <DialogDescription>Direct contact details are not shared. Your {dialog === "offer" ? "offer" : "message"} is saved as a demo and is not sent to the seller yet.</DialogDescription>
            </DialogHeader>
            <div className="my-4 space-y-4">
              {dialog === "offer" ? (
                <Field label="Your offer (₹)" htmlFor="o-amount" hint={`Asking price: ${listingPrice(listing)}`}>
                  <Input id="o-amount" type="number" min={1} value={amount} onChange={(e) => setAmount(e.target.value)} />
                </Field>
              ) : null}
              <Field label={dialog === "offer" ? "Note (optional)" : "Message"} htmlFor="o-message" error={error}>
                <Textarea id="o-message" rows={3} value={message} onChange={(e) => setMessage(e.target.value)} maxLength={500} />
              </Field>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialog(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={busy}>
                {busy ? <Spinner /> : null} {dialog === "offer" ? "Submit Demo Offer" : "Send Demo Message"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={removing} onOpenChange={setRemoving}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this listing?</AlertDialogTitle>
            <AlertDialogDescription>It will disappear from the Marketplace. Your product and its Passport are kept.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep listing</AlertDialogCancel>
            <AlertDialogAction onClick={() => void remove()}>Remove listing</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
