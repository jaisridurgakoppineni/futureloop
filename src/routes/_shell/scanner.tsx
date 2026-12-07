import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ScanLine } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { errorMessage, Field, LoadingBlock, MissingProduct, PageHeader, Pill, SelectField, Spinner, YesNo } from "@/components/fl/bits";
import { ImageDropzone } from "@/components/fl/image-dropzone";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ASSESSMENT_LABEL } from "@/lib/ai/image-analysis";
import { useStore, type Store } from "@/lib/data/store";
import { blankProduct, CATEGORIES, CONDITIONS, type Category, type Condition, type Product } from "@/lib/models";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/_shell/scanner")({
  validateSearch: (search: Record<string, unknown>): { id?: string } => (typeof search["id"] === "string" ? { id: search["id"] } : {}),
  head: () => pageHead("Product Scanner", "Register a product with a photo and a few details, then analyse its condition and compare your options."),
  component: Scanner,
});

function Scanner() {
  const { id } = Route.useSearch();
  const store = useStore();
  if (store.isLoading) return <LoadingBlock />;
  const existing = id ? (store.products.find((p) => p.id === id) ?? null) : null;
  if (id && !existing) return <MissingProduct />;
  return <ScannerForm key={existing?.id ?? "new"} existing={existing} store={store} />;
}

interface FormState {
  name: string;
  category: Category;
  brand: string;
  model: string;
  purchaseYear: string;
  ageYears: string;
  condition: Condition;
  visibleDamage: string;
  isWorking: boolean;
  needsRepair: boolean;
  repairCost: string;
  resaleValue: string;
  location: string;
  hasWarranty: boolean;
  warrantyDetails: string;
  hasBill: boolean;
}

const THIS_YEAR = new Date().getFullYear();

function toForm(p: Product | null): FormState {
  const b = p ?? blankProduct();
  return {
    name: b.name,
    category: b.category,
    brand: b.brand,
    model: b.model,
    purchaseYear: b.purchaseYear ? String(b.purchaseYear) : "",
    ageYears: p ? String(b.ageYears) : "",
    condition: b.condition,
    visibleDamage: b.visibleDamage,
    isWorking: b.isWorking,
    needsRepair: b.needsRepair,
    repairCost: p ? String(b.repairCost) : "",
    resaleValue: p ? String(b.resaleValue) : "",
    location: b.location,
    hasWarranty: b.hasWarranty,
    warrantyDetails: b.warrantyDetails,
    hasBill: b.hasBill,
  };
}

function validate(f: FormState): Record<string, string> {
  const e: Record<string, string> = {};
  const year = Number(f.purchaseYear);
  const age = Number(f.ageYears);
  const repair = Number(f.repairCost);
  const resale = Number(f.resaleValue);
  if (f.name.trim().length < 2) e["name"] = "Enter the product name.";
  if (!f.purchaseYear || !Number.isInteger(year) || year < 1950 || year > THIS_YEAR) e["purchaseYear"] = `Enter a year between 1950 and ${THIS_YEAR}.`;
  if (f.ageYears === "" || Number.isNaN(age) || age < 0 || age > 80) e["ageYears"] = "Enter the age in years (0 for less than a year).";
  if (f.resaleValue === "" || Number.isNaN(resale) || resale < 0) e["resaleValue"] = "Enter your estimate in rupees (0 if it has no resale value).";
  if (f.needsRepair && (f.repairCost === "" || Number.isNaN(repair) || repair <= 0)) e["repairCost"] = "Enter the estimated repair cost in rupees.";
  if (!f.needsRepair && f.repairCost !== "" && (Number.isNaN(repair) || repair < 0)) e["repairCost"] = "Enter a valid amount or leave it empty.";
  if (f.location.trim().length < 2) e["location"] = "Enter your city or town.";
  return e;
}

function ScannerForm({ existing, store }: { existing: Product | null; store: Store }) {
  const navigate = useNavigate();
  const [form, setForm] = useState<FormState>(() => toForm(existing));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [file, setFile] = useState<File | null>(null);
  const [keptImage, setKeptImage] = useState<string | null>(existing?.imageUrl ?? null);
  const [busy, setBusy] = useState<"analyse" | "draft" | null>(null);

  const filePreview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => void (filePreview && URL.revokeObjectURL(filePreview)), [filePreview]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((f) => ({ ...f, [key]: value }));
  const text = (key: "name" | "brand" | "model" | "visibleDamage" | "location" | "warrantyDetails" | "repairCost" | "resaleValue" | "ageYears") => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(key, e.target.value);

  const save = async (mode: "analyse" | "draft") => {
    if (mode === "analyse") {
      const found = validate(form);
      setErrors(found);
      if (Object.keys(found).length > 0) {
        toast.error("Please fix the highlighted fields.");
        return;
      }
    } else {
      setErrors({});
    }
    setBusy(mode);
    try {
      const imageUrl = file ? await store.repo.uploadImage(file) : keptImage;
      const base = existing ?? blankProduct();
      const isDraft = mode === "draft";
      const product: Product = {
        ...base,
        name: form.name.trim(),
        category: form.category,
        brand: form.brand.trim(),
        model: form.model.trim(),
        purchaseYear: form.purchaseYear ? Number(form.purchaseYear) || null : null,
        ageYears: Math.max(0, Number(form.ageYears) || 0),
        condition: form.condition,
        visibleDamage: form.visibleDamage.trim(),
        isWorking: form.isWorking,
        needsRepair: form.needsRepair,
        repairCost: form.needsRepair ? Math.max(0, Number(form.repairCost) || 0) : 0,
        resaleValue: Math.max(0, Number(form.resaleValue) || 0),
        location: form.location.trim(),
        hasWarranty: form.hasWarranty,
        warrantyDetails: form.hasWarranty ? form.warrantyDetails.trim() : "",
        hasBill: form.hasBill,
        imageUrl,
        isDraft,
        status: !isDraft && base.status === "Added" ? "Analysed" : base.status,
        // Details may have changed, so an earlier saved recommendation no longer applies.
        recommendation: null,
        recommendationScore: null,
        recommendationSavedAt: null,
      };
      if (existing) {
        await store.actions.updateProduct(product, product, { type: isDraft ? "added" : "analysed", message: isDraft ? `Draft updated for "${product.name || "Untitled product"}"` : `Analysed "${product.name}"` });
      } else {
        await store.actions.createProduct(product);
      }
      if (isDraft) {
        toast.success("Draft saved", { description: "Find it in My Products and finish it any time." });
        await navigate({ to: "/products" });
      } else {
        toast.success("Product saved");
        await navigate({ to: "/analysis/$productId", params: { productId: product.id } });
      }
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(null);
    }
  };

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void save("analyse");
      }}
    >
      <PageHeader
        title={existing ? "Edit product details" : "Product Scanner"}
        description="Add a photo and tell us about the product. FutureLoop uses these details to compare your options."
        eyebrow={<Pill tone="amber">{ASSESSMENT_LABEL}: no AI service is connected, so photos are stored but not analysed.</Pill>}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <section className="fl-card h-fit p-5">
          <h2 className="mb-3 text-lg font-semibold">Product photo</h2>
          <ImageDropzone
            preview={filePreview ?? keptImage}
            onSelect={setFile}
            onRemove={() => {
              setFile(null);
              setKeptImage(null);
            }}
          />
        </section>

        <section className="fl-card space-y-5 p-5">
          <h2 className="text-lg font-semibold">Product details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Product Name" htmlFor="name" error={errors["name"]} className="sm:col-span-2">
              <Input id="name" value={form.name} onChange={text("name")} maxLength={120} placeholder="e.g. HP Pavilion laptop" />
            </Field>
            <Field label="Category" htmlFor="category">
              <SelectField id="category" value={form.category} onChange={(e) => set("category", e.target.value as Category)}>
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </SelectField>
            </Field>
            <Field label="Current Condition" htmlFor="condition">
              <SelectField id="condition" value={form.condition} onChange={(e) => set("condition", e.target.value as Condition)}>
                {CONDITIONS.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </SelectField>
            </Field>
            <Field label="Brand" htmlFor="brand" hint="Optional">
              <Input id="brand" value={form.brand} onChange={text("brand")} maxLength={80} />
            </Field>
            <Field label="Model" htmlFor="model" hint="Optional">
              <Input id="model" value={form.model} onChange={text("model")} maxLength={80} />
            </Field>
            <Field label="Purchase Year" htmlFor="purchaseYear" error={errors["purchaseYear"]}>
              <Input
                id="purchaseYear"
                type="number"
                inputMode="numeric"
                min={1950}
                max={THIS_YEAR}
                value={form.purchaseYear}
                onChange={(e) => {
                  const value = e.target.value;
                  const year = Number(value);
                  setForm((f) => ({ ...f, purchaseYear: value, ageYears: value.length === 4 && year >= 1950 && year <= THIS_YEAR ? String(THIS_YEAR - year) : f.ageYears }));
                }}
              />
            </Field>
            <Field label="Product Age (years)" htmlFor="ageYears" error={errors["ageYears"]} hint="Filled in from the purchase year; adjust if needed.">
              <Input id="ageYears" type="number" inputMode="numeric" min={0} max={80} value={form.ageYears} onChange={text("ageYears")} />
            </Field>
            <Field label="Visible Damage" htmlFor="visibleDamage" hint="Optional: scratches, cracks, missing parts…" className="sm:col-span-2">
              <Textarea id="visibleDamage" rows={2} value={form.visibleDamage} onChange={text("visibleDamage")} maxLength={400} />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <YesNo label="Is the product working?" name="isWorking" value={form.isWorking} onChange={(v) => set("isWorking", v)} />
            <YesNo label="Does it need repair?" name="needsRepair" value={form.needsRepair} onChange={(v) => set("needsRepair", v)} />
            <Field label="Estimated Repair Cost (₹)" htmlFor="repairCost" error={errors["repairCost"]} hint={form.needsRepair ? "Your best guess, or a quote from a shop." : "Not needed when no repair is required."}>
              <Input id="repairCost" type="number" inputMode="numeric" min={0} value={form.repairCost} onChange={text("repairCost")} disabled={!form.needsRepair} />
            </Field>
            <Field label="Estimated Current Resale Value (₹)" htmlFor="resaleValue" error={errors["resaleValue"]} hint="What you think it would sell for as it is today.">
              <Input id="resaleValue" type="number" inputMode="numeric" min={0} value={form.resaleValue} onChange={text("resaleValue")} />
            </Field>
            <Field label="Location" htmlFor="location" error={errors["location"]}>
              <Input id="location" value={form.location} onChange={text("location")} maxLength={100} placeholder="City or town" />
            </Field>
            <div />
            <YesNo label="Warranty Available?" name="hasWarranty" value={form.hasWarranty} onChange={(v) => set("hasWarranty", v)} />
            <YesNo label="Purchase Bill Available?" name="hasBill" value={form.hasBill} onChange={(v) => set("hasBill", v)} />
            {form.hasWarranty ? (
              <Field label="Warranty details" htmlFor="warrantyDetails" hint="Optional: provider and expiry date." className="sm:col-span-2">
                <Input id="warrantyDetails" value={form.warrantyDetails} onChange={text("warrantyDetails")} maxLength={200} />
              </Field>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-2 border-t border-border pt-5">
            <Button type="submit" disabled={busy !== null}>
              {busy === "analyse" ? <Spinner /> : <ScanLine />} Analyse Product
            </Button>
            <Button type="button" variant="outline" disabled={busy !== null} onClick={() => void save("draft")}>
              {busy === "draft" ? <Spinner /> : null} Save Draft
            </Button>
            <Button asChild type="button" variant="ghost">
              <Link to="/dashboard">Cancel</Link>
            </Button>
          </div>
        </section>
      </div>
    </form>
  );
}
