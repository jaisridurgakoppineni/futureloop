import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { errorMessage, Field, LoadingBlock, PageHeader, SelectField, Spinner } from "@/components/fl/bits";
import { ImageDropzone } from "@/components/fl/image-dropzone";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useProfile } from "@/lib/auth";
import { useStore, type Store } from "@/lib/data/store";
import { CATEGORIES, CONDITIONS, newId, type Category, type Condition, type ListingType, type Product } from "@/lib/models";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/_shell/marketplace/new")({
  validateSearch: (s: Record<string, unknown>): { productId?: string } => (typeof s["productId"] === "string" ? { productId: s["productId"] } : {}),
  head: () => pageHead("Sell a Product", "List a product on the FutureLoop Marketplace for sale, donation or rent."),
  component: NewListing,
});

function NewListing() {
  const { productId } = Route.useSearch();
  const store = useStore();
  if (store.isLoading) return <LoadingBlock />;
  const product = store.products.find((p) => p.id === productId && !p.isDraft) ?? null;
  return <ListingForm key={product?.id ?? "blank"} product={product} store={store} />;
}

function ListingForm({ product, store }: { product: Product | null; store: Store }) {
  const navigate = useNavigate();
  const profile = useProfile();
  const [form, setForm] = useState({
    type: "sale" as ListingType,
    name: product?.name ?? "",
    category: (product?.category ?? "Electronics") as Category,
    description: product ? [product.brand, product.model, product.visibleDamage && `Noted wear: ${product.visibleDamage}`].filter(Boolean).join(". ") : "",
    price: product ? String(product.resaleValue) : "",
    condition: (product?.condition ?? "Good") as Condition,
    location: product?.location ?? profile.data?.location ?? "",
  });
  const [file, setFile] = useState<File | null>(null);
  const [kept, setKept] = useState<string | null>(product?.imageUrl ?? null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const saved = store.products.filter((p) => !p.isDraft);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    const price = Number(form.price);
    if (form.name.trim().length < 2) next["name"] = "Enter the product name.";
    if (form.description.trim().length < 10) next["description"] = "Describe the product in at least 10 characters.";
    if (form.type !== "donation" && (form.price === "" || Number.isNaN(price) || price <= 0)) next["price"] = "Enter a price above 0.";
    if (form.location.trim().length < 2) next["location"] = "Enter your city or town.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setBusy(true);
    try {
      const imageUrl = file ? await store.repo.uploadImage(file) : kept;
      await store.actions.addListing(
        {
          id: newId(),
          userId: store.ownerId,
          productId: product?.id ?? null,
          shareId: product?.shareId ?? null,
          type: form.type,
          name: form.name.trim(),
          category: form.category,
          description: form.description.trim(),
          price: form.type === "donation" ? 0 : price,
          condition: form.condition,
          location: form.location.trim(),
          imageUrl,
          sellerName: store.isGuest ? "You (guest, this device only)" : profile.data?.fullName || "FutureLoop member",
          hasPassport: product !== null,
          createdAt: new Date().toISOString(),
          isDemo: false,
        },
        product,
      );
      toast.success("Listing published", { description: store.isGuest ? "Visible on this device only. Create an account to show it to others." : "It is now on the Marketplace." });
      await navigate({ to: "/marketplace" });
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate>
      <PageHeader title="Sell a Product" description={product ? `Pre-filled from "${product.name}". Check the details before publishing.` : "List a product for sale, donation or rent."} />
      {store.isGuest ? (
        <p className="mb-4 rounded-lg bg-warning px-4 py-2 text-sm text-warning-foreground">
          Requires an account: showing your listing to other people. As a guest it is saved on this device only.{" "}
          <Link to="/signup" className="font-semibold underline">
            Create an account
          </Link>
        </p>
      ) : null}
      {saved.length > 0 ? (
        <div className="fl-card mb-6 p-4">
          <Field label="Fill in from one of my saved products" htmlFor="l-product" hint="The listing links to that product's Passport.">
            <SelectField id="l-product" value={product?.id ?? ""} onChange={(e) => void navigate({ to: "/marketplace/new", search: e.target.value ? { productId: e.target.value } : {} })}>
              <option value="">None (enter details myself)</option>
              {saved.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </SelectField>
          </Field>
        </div>
      ) : null}
      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <section className="fl-card h-fit p-5">
          <h2 className="mb-3 text-lg font-semibold">Photo</h2>
          <ImageDropzone
            compact
            preview={preview ?? kept}
            onSelect={setFile}
            onRemove={() => {
              setFile(null);
              setKept(null);
            }}
          />
        </section>
        <section className="fl-card space-y-4 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Listing type" htmlFor="l-type">
              <SelectField id="l-type" value={form.type} onChange={set("type")}>
                <option value="sale">For sale</option>
                <option value="donation">Donation (free)</option>
                <option value="rent">For rent (per month)</option>
              </SelectField>
            </Field>
            <Field label="Category" htmlFor="l-category">
              <SelectField id="l-category" value={form.category} onChange={set("category")}>
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </SelectField>
            </Field>
            <Field label="Product name" htmlFor="l-name" error={errors["name"]} className="sm:col-span-2">
              <Input id="l-name" value={form.name} onChange={set("name")} maxLength={120} />
            </Field>
            <Field label="Description" htmlFor="l-description" error={errors["description"]} className="sm:col-span-2">
              <Textarea id="l-description" rows={4} value={form.description} onChange={set("description")} maxLength={800} />
            </Field>
            <Field label={form.type === "rent" ? "Price per month (₹)" : "Price (₹)"} htmlFor="l-price" error={errors["price"]} hint={form.type === "donation" ? "Donations are free." : "Your asking price. Buyers may offer less."}>
              <Input id="l-price" type="number" min={0} value={form.type === "donation" ? "0" : form.price} disabled={form.type === "donation"} onChange={set("price")} />
            </Field>
            <Field label="Condition" htmlFor="l-condition">
              <SelectField id="l-condition" value={form.condition} onChange={set("condition")}>
                {CONDITIONS.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </SelectField>
            </Field>
            <Field label="Location" htmlFor="l-location" error={errors["location"]}>
              <Input id="l-location" value={form.location} onChange={set("location")} maxLength={100} />
            </Field>
          </div>
          <div className="flex flex-wrap gap-2 border-t border-border pt-4">
            <Button type="submit" disabled={busy}>
              {busy ? <Spinner /> : null} Publish Listing
            </Button>
            <Button asChild type="button" variant="ghost">
              <Link to="/marketplace">Cancel</Link>
            </Button>
          </div>
        </section>
      </div>
    </form>
  );
}
