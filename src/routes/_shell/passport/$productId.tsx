import { createFileRoute, Link } from "@tanstack/react-router";
import { ClipboardCheck, Download, ExternalLink, FileText, QrCode, Share2, ShieldCheck, Upload, Wrench } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ConditionBadge, errorMessage, Field, LoadingBlock, MissingProduct, PageHeader, Pill, ProductImage, SampleBadge, Section, SelectField, Spinner, StatusBadge, YesNo } from "@/components/fl/bits";
import { PassportTimeline } from "@/components/fl/passport-timeline";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { Store } from "@/lib/data/store";
import { useProduct } from "@/lib/data/use-product";
import { ageLabel, shortDate, todayIso } from "@/lib/format";
import { CONDITIONS, newId, type Condition, type PassportRecord, type Product } from "@/lib/models";
import { downloadPassportPdf } from "@/lib/pdf";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/_shell/passport/$productId")({
  head: () => pageHead("Product Passport", "A product's digital Passport: details, warranty, and a timeline of service, repair, condition and ownership records."),
  component: PassportPage,
});

type FormKind = "service" | "repair" | "condition" | "receipt";

const FORM_COPY: Record<FormKind, { title: string; description: string; titleLabel: string; placeholder: string }> = {
  service: { title: "Add Service Record", description: "Routine servicing, cleaning or a check-up.", titleLabel: "What was serviced?", placeholder: "e.g. Annual cleaning and thermal paste" },
  repair: { title: "Add Repair Record", description: "Something that was fixed or replaced.", titleLabel: "What was repaired?", placeholder: "e.g. Battery replaced" },
  condition: { title: "Update Condition", description: "Record the product's condition as it is today.", titleLabel: "", placeholder: "" },
  receipt: { title: "Upload Receipt", description: "A purchase bill, repair invoice or warranty card (image or PDF).", titleLabel: "What is this document?", placeholder: "e.g. Purchase bill" },
};

async function makeQr(url: string): Promise<string> {
  const QRCode = await import("qrcode");
  return QRCode.toDataURL(url, { width: 512, margin: 1, color: { dark: "#1f2a24", light: "#ffffff" } });
}

function PassportPage() {
  const { productId } = Route.useParams();
  const { store, product } = useProduct(productId);
  const [form, setForm] = useState<FormKind | null>(null);
  const [qr, setQr] = useState<string | null>(null);
  const [working, setWorking] = useState<"qr" | "pdf" | null>(null);
  if (store.isLoading) return <LoadingBlock />;
  if (!product) return <MissingProduct />;

  const records = store.records.filter((r) => r.productId === product.id);
  const shareUrl = `${window.location.origin}/p/${product.shareId}`;
  const receipts = records.filter((r) => r.filePath);
  const anyVerified = records.some((r) => r.verified);

  const openReceipt = async (record: PassportRecord) => {
    if (!record.filePath) return;
    try {
      const url = await store.repo.receiptUrl(record.filePath);
      if (url.startsWith("data:")) {
        const blob = await (await fetch(url)).blob();
        window.open(URL.createObjectURL(blob), "_blank", "noopener");
      } else {
        window.open(url, "_blank", "noopener");
      }
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const showQr = async () => {
    setWorking("qr");
    try {
      setQr(await makeQr(shareUrl));
    } catch {
      toast.error("The QR code could not be created. Please try again.");
    } finally {
      setWorking(null);
    }
  };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Passport link copied", { description: store.isGuest ? "Guest Passports open on this device only." : "Anyone with the link can view the public Passport." });
    } catch {
      toast.message("Copy this link", { description: shareUrl });
    }
  };

  const download = async () => {
    setWorking("pdf");
    try {
      await downloadPassportPdf(product, records, shareUrl, await makeQr(shareUrl).catch(() => null));
      toast.success("Passport downloaded");
    } catch {
      toast.error("The PDF could not be created. Please try again.");
    } finally {
      setWorking(null);
    }
  };

  return (
    <>
      <PageHeader
        title="Product Passport"
        description="A single record of this product's details and history."
        eyebrow={product.isSample ? <SampleBadge label="Sample product" /> : null}
        actions={
          <>
            <Button variant="outline" onClick={() => void showQr()} disabled={working !== null}>
              {working === "qr" ? <Spinner /> : <QrCode />} Generate QR Code
            </Button>
            <Button variant="outline" onClick={() => void share()}>
              <Share2 /> Share Passport
            </Button>
            <Button onClick={() => void download()} disabled={working !== null}>
              {working === "pdf" ? <Spinner /> : <Download />} Download Passport
            </Button>
          </>
        }
      />

      {store.isGuest ? (
        <p className="mb-4 rounded-lg bg-warning px-4 py-2 text-sm text-warning-foreground">
          Requires an account: sharing a Passport with other people. As a guest, the share link and QR code open on this device only.{" "}
          <Link to="/signup" className="font-semibold underline">
            Create an account
          </Link>
        </p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-4">
          <section className="fl-card overflow-hidden">
            <ProductImage src={product.imageUrl} alt={product.name} className="aspect-4/3 w-full" />
            <div className="p-5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-semibold">{product.name}</h2>
                <StatusBadge status={product.status} />
              </div>
              <p className="text-sm text-muted-foreground">{[product.brand, product.model].filter(Boolean).join(" · ") || "Brand and model not recorded"}</p>
              <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                <div>
                  <dt className="text-xs text-muted-foreground">Purchase date</dt>
                  <dd className="font-medium">{product.purchaseDate ? shortDate(product.purchaseDate) : "Not recorded"}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Purchase year</dt>
                  <dd className="font-medium">{product.purchaseYear ?? "—"}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Age</dt>
                  <dd className="font-medium">{ageLabel(product.ageYears)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Current condition</dt>
                  <dd className="mt-0.5">
                    <ConditionBadge condition={product.condition} />
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-xs text-muted-foreground">Warranty information</dt>
                  <dd className="font-medium">{product.hasWarranty ? product.warrantyDetails || "Available (details not recorded)" : "No warranty"}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-xs text-muted-foreground">Verification status</dt>
                  <dd className="mt-0.5 flex flex-wrap items-center gap-2">
                    {anyVerified ? <Pill tone="solid">Some records verified</Pill> : <Pill>Self-declared, not verified</Pill>}
                  </dd>
                  <p className="mt-1 text-xs text-muted-foreground">Details and records are entered by the owner. FutureLoop marks a record "Verified" only when a trusted partner confirms it; no verification partners are connected yet.</p>
                </div>
              </dl>
            </div>
          </section>

          <Section title="Uploaded receipts">
            {receipts.length === 0 ? (
              <p className="text-sm text-muted-foreground">No receipts or documents uploaded yet.</p>
            ) : (
              <ul className="space-y-2">
                {receipts.map((r) => (
                  <li key={r.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg bg-surface px-3 py-2 text-sm">
                    <span className="min-w-0">
                      <span className="flex items-center gap-2 truncate font-medium">
                        <FileText className="size-4 shrink-0 text-primary" /> {r.title}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">{r.fileName}</span>
                    </span>
                    <Button variant="ghost" size="sm" onClick={() => void openReceipt(r)}>
                      <ExternalLink /> Open
                    </Button>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-3 text-xs text-muted-foreground">Receipts are private. They never appear on the public Passport.</p>
          </Section>
        </div>

        <div className="space-y-4">
          <section className="fl-card flex flex-wrap gap-2 p-5">
            <Button variant="outline" onClick={() => setForm("service")}>
              <ClipboardCheck /> Add Service Record
            </Button>
            <Button variant="outline" onClick={() => setForm("repair")}>
              <Wrench /> Add Repair Record
            </Button>
            <Button variant="outline" onClick={() => setForm("condition")}>
              <ShieldCheck /> Update Condition
            </Button>
            <Button variant="outline" onClick={() => setForm("receipt")}>
              <Upload /> Upload Receipt
            </Button>
          </section>

          <Section title="History timeline">
            <PassportTimeline records={records} />
          </Section>
        </div>
      </div>

      <Dialog open={form !== null} onOpenChange={(open) => !open && setForm(null)}>
        <DialogContent>{form ? <RecordForm key={form} kind={form} product={product} store={store} onClose={() => setForm(null)} /> : null}</DialogContent>
      </Dialog>

      <Dialog open={qr !== null} onOpenChange={(open) => !open && setQr(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Passport QR code</DialogTitle>
            <DialogDescription>Scan to open the read-only public Passport. It shows product details and history, never your name, location or receipts.</DialogDescription>
          </DialogHeader>
          {qr ? <img src={qr} alt="QR code linking to the public Passport" className="mx-auto size-56 rounded-lg border border-border" /> : null}
          <p className="text-center text-xs break-all text-muted-foreground">{shareUrl}</p>
          <DialogFooter className="sm:justify-center">
            <Button asChild variant="outline">
              <a href={qr ?? "#"} download="futureloop-passport-qr.png">
                <Download /> Save QR image
              </a>
            </Button>
            <Button asChild>
              <a href={shareUrl} target="_blank" rel="noreferrer">
                <ExternalLink /> Open public page
              </a>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function RecordForm({ kind, product, store, onClose }: { kind: FormKind; product: Product; store: Store; onClose: () => void }) {
  const copy = FORM_COPY[kind];
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(todayIso());
  const [details, setDetails] = useState("");
  const [cost, setCost] = useState("");
  const [condition, setCondition] = useState<Condition>(product.condition);
  const [isWorking, setIsWorking] = useState(product.isWorking);
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (kind !== "condition" && title.trim().length < 2) next["title"] = "Please add a short title.";
    if (!date || date > todayIso()) next["date"] = "Choose today or an earlier date.";
    if (cost !== "" && (Number.isNaN(Number(cost)) || Number(cost) < 0)) next["cost"] = "Enter a valid amount or leave it empty.";
    if (kind === "receipt" && !file) next["file"] = "Choose an image or PDF to upload.";
    if (kind === "receipt" && file && file.size > 10 * 1024 * 1024) next["file"] = "That file is larger than 10 MB.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setBusy(true);
    try {
      const stored = kind === "receipt" && file ? await store.repo.uploadReceipt(file) : null;
      const record: PassportRecord = {
        id: newId(),
        productId: product.id,
        type: kind,
        title: kind === "condition" ? `Condition updated to ${condition}${isWorking ? "" : " (not working)"}` : title.trim(),
        details: details.trim(),
        cost: cost === "" ? null : Number(cost),
        recordDate: date,
        filePath: stored?.filePath ?? null,
        fileName: stored?.fileName ?? null,
        verified: false,
        createdAt: new Date().toISOString(),
      };
      if (kind === "condition") {
        await store.actions.updateProduct(product, { condition, isWorking, recommendation: null, recommendationScore: null, recommendationSavedAt: null });
      }
      await store.actions.addRecord(product, record);
      toast.success(kind === "condition" ? "Condition updated" : kind === "receipt" ? "Receipt uploaded" : "Record added", { description: "Saved as a user-entered record." });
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
        <DialogDescription>{copy.description} It will be shown as user-entered, not verified.</DialogDescription>
      </DialogHeader>
      <div className="my-4 space-y-4">
        {kind === "condition" ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Current condition" htmlFor="rec-condition">
              <SelectField id="rec-condition" value={condition} onChange={(e) => setCondition(e.target.value as Condition)}>
                {CONDITIONS.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </SelectField>
            </Field>
            <YesNo label="Is it working?" name="rec-working" value={isWorking} onChange={setIsWorking} />
          </div>
        ) : (
          <Field label={copy.titleLabel} htmlFor="rec-title" error={errors["title"]}>
            <Input id="rec-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={copy.placeholder} maxLength={120} />
          </Field>
        )}
        {kind === "receipt" ? (
          <Field label="File" htmlFor="rec-file" error={errors["file"]} hint={store.isGuest ? "Guest mode: up to 400 KB, kept on this device." : "Image or PDF, up to 10 MB."}>
            <Input id="rec-file" type="file" accept="image/*,application/pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          </Field>
        ) : null}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Date" htmlFor="rec-date" error={errors["date"]}>
            <Input id="rec-date" type="date" max={todayIso()} value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>
          {kind === "service" || kind === "repair" ? (
            <Field label="Cost (₹)" htmlFor="rec-cost" error={errors["cost"]} hint="Optional">
              <Input id="rec-cost" type="number" min={0} value={cost} onChange={(e) => setCost(e.target.value)} />
            </Field>
          ) : null}
        </div>
        <Field label={kind === "service" || kind === "repair" ? "Service provider and notes" : "Notes"} htmlFor="rec-details" hint="Optional">
          <Textarea id="rec-details" rows={3} value={details} onChange={(e) => setDetails(e.target.value)} maxLength={600} />
        </Field>
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={busy}>
          {busy ? <Spinner /> : null} Save
        </Button>
      </DialogFooter>
    </form>
  );
}
