import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { Provider } from "@/lib/data/demo";
import type { Store } from "@/lib/data/store";
import { newId, type RequestKind } from "@/lib/models";
import { todayIso } from "@/lib/format";
import { errorMessage, Field, SelectField, Spinner } from "./bits";

const COPY: Record<RequestKind, { title: string; action: string; detailsLabel: string; dateLabel: string }> = {
  repair_quote: { title: "Request a repair quote", action: "Send Quote Request", detailsLabel: "What needs fixing?", dateLabel: "Preferred visit date" },
  donation: { title: "Offer a product for donation", action: "Send Donation Request", detailsLabel: "Notes for the organisation", dateLabel: "Preferred drop-off or pickup date" },
  recycling: { title: "Request a recycling collection", action: "Send Collection Request", detailsLabel: "What should be collected?", dateLabel: "Preferred collection date" },
};

interface Props {
  kind: RequestKind;
  provider: Provider | null;
  store: Store;
  defaultProductId?: string | undefined;
  onClose: () => void;
}

export function RequestDialog({ kind, provider, store, defaultProductId, onClose }: Props) {
  return (
    <Dialog open={provider !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>{provider ? <RequestForm key={provider.id} kind={kind} provider={provider} store={store} defaultProductId={defaultProductId} onClose={onClose} /> : null}</DialogContent>
    </Dialog>
  );
}

function RequestForm({ kind, provider, store, defaultProductId, onClose }: Props & { provider: Provider }) {
  const copy = COPY[kind];
  const products = store.products.filter((p) => !p.isDraft);
  const initial = products.find((p) => p.id === defaultProductId);
  const [productId, setProductId] = useState(initial?.id ?? "");
  const [productName, setProductName] = useState(initial?.name ?? "");
  const [details, setDetails] = useState(initial && kind === "repair_quote" ? initial.visibleDamage : "");
  const [date, setDate] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    const name = productId ? (products.find((p) => p.id === productId)?.name ?? "") : productName.trim();
    if (!name) next["product"] = "Choose one of your products or type a product name.";
    if (!details.trim()) next["details"] = "Please add a short description.";
    if (!/^\d{10}$/.test(phone.replace(/[\s-]/g, ""))) next["phone"] = "Enter a 10-digit phone number.";
    if (date && date < todayIso()) next["date"] = "Choose today or a later date.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setBusy(true);
    try {
      await store.actions.addRequest({
        id: newId(),
        kind,
        providerId: provider.id,
        providerName: provider.name,
        productId: productId || null,
        productName: name,
        details: details.trim(),
        preferredDate: date || null,
        contactPhone: phone.replace(/[\s-]/g, ""),
        status: "Submitted",
        createdAt: new Date().toISOString(),
      });
      toast.success("Request saved", { description: "Track its status in the requests list on this page." });
      onClose();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate>
      <DialogHeader>
        <DialogTitle>{copy.title}</DialogTitle>
        <DialogDescription>
          To {provider.name}, {provider.area}, {provider.location}. This is a sample provider: your request is saved in FutureLoop but is not sent to a real business.
        </DialogDescription>
      </DialogHeader>
      <div className="my-4 space-y-4">
        <Field label="Product" htmlFor="req-product" error={errors["product"]}>
          <SelectField id="req-product" value={productId} onChange={(e) => setProductId(e.target.value)}>
            <option value="">Another product (type its name below)</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </SelectField>
          {productId === "" ? <Input aria-label="Product name" placeholder="Product name" value={productName} onChange={(e) => setProductName(e.target.value)} maxLength={120} /> : null}
        </Field>
        <Field label={copy.detailsLabel} htmlFor="req-details" error={errors["details"]}>
          <Textarea id="req-details" value={details} onChange={(e) => setDetails(e.target.value)} maxLength={600} rows={3} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={copy.dateLabel} htmlFor="req-date" error={errors["date"]} hint="Optional">
            <Input id="req-date" type="date" min={todayIso()} value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>
          <Field label="Your phone number" htmlFor="req-phone" error={errors["phone"]}>
            <Input id="req-phone" type="tel" inputMode="numeric" placeholder="10 digits" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={14} />
          </Field>
        </div>
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={busy}>
          {busy ? <Spinner /> : null}
          {copy.action}
        </Button>
      </DialogFooter>
    </form>
  );
}
