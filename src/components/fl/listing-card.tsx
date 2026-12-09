import { Link } from "@tanstack/react-router";
import { FileBadge2, Heart, MapPin } from "lucide-react";

import { Button } from "@/components/ui/button";
import { inr } from "@/lib/format";
import type { Listing } from "@/lib/models";
import { cn } from "@/lib/utils";
import { ConditionBadge, Pill, ProductImage, SampleBadge } from "./bits";

export function listingPrice(l: Listing): string {
  if (l.type === "donation") return "Free (donation)";
  if (l.type === "rent") return `${inr(l.price)} / month`;
  return inr(l.price);
}

export const TYPE_LABEL: Record<Listing["type"], string> = { sale: "For sale", donation: "Donation", rent: "For rent" };

export function ListingCard({ listing, saved, onToggleSaved }: { listing: Listing; saved: boolean; onToggleSaved: () => void }) {
  return (
    <article className="fl-card flex flex-col overflow-hidden" data-testid="listing-card">
      <div className="relative">
        <ProductImage src={listing.imageUrl} alt={listing.name} className="aspect-4/3 w-full" />
        <div className="absolute top-2 left-2 flex gap-1.5">
          <Pill tone="solid">{TYPE_LABEL[listing.type]}</Pill>
          {listing.isDemo ? <SampleBadge label="Sample listing" /> : null}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h2 className="truncate font-semibold">{listing.name}</h2>
        <p className="mt-0.5 font-display text-lg font-semibold text-primary">{listingPrice(listing)}</p>
        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <ConditionBadge condition={listing.condition} />
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3" /> {listing.location}
          </span>
        </div>
        <p className="mt-2 truncate text-xs text-muted-foreground">{listing.sellerName}</p>
        <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
          <FileBadge2 className="size-3" /> {listing.hasPassport ? "Product Passport available" : "No Product Passport"}
        </p>
        <div className="mt-4 flex gap-2 border-t border-border pt-3">
          <Button asChild size="sm" className="flex-1">
            <Link to="/marketplace/$listingId" params={{ listingId: listing.id }}>
              View Product
            </Link>
          </Button>
          <Button size="sm" variant="outline" onClick={onToggleSaved} aria-pressed={saved}>
            <Heart className={cn(saved && "fill-primary text-primary")} /> {saved ? "Saved" : "Save Listing"}
          </Button>
        </div>
      </div>
    </article>
  );
}
