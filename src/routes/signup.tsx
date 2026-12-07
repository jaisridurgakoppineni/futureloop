import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { MailCheck } from "lucide-react";
import { useState } from "react";

import { AuthCard, authErrorText, isEmail } from "@/components/fl/auth-card";
import { Field, Spinner } from "@/components/fl/bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/signup")({
  head: () => pageHead("Sign Up", "Create a free FutureLoop account to save products, share Product Passports and list items on the Marketplace."),
  component: SignUp,
});

function SignUp() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: "", email: "", password: "", confirm: "", location: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (form.fullName.trim().length < 2) next["fullName"] = "Enter your full name.";
    if (!isEmail(form.email)) next["email"] = "Enter a valid email address.";
    if (form.password.length < 8) next["password"] = "Use at least 8 characters.";
    if (form.confirm !== form.password) next["confirm"] = "The two passwords do not match.";
    if (form.location.trim().length < 2) next["location"] = "Enter your city or town.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setBusy(true);
    const { data, error } = await supabase.auth.signUp({
      email: form.email.trim(),
      password: form.password,
      options: {
        emailRedirectTo: window.location.origin,
        data: { full_name: form.fullName.trim().slice(0, 100), location: form.location.trim().slice(0, 100) },
      },
    });
    setBusy(false);
    if (error) {
      setErrors({ form: authErrorText(error.message) });
      return;
    }
    if (data.session) await navigate({ to: "/dashboard" });
    else setSentTo(form.email.trim());
  };

  if (sentTo) {
    return (
      <AuthCard title="Check your email" description={`We sent a confirmation link to ${sentTo}.`}>
        <div className="flex flex-col items-center text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-leaf text-leaf-foreground">
            <MailCheck className="size-6" />
          </span>
          <p className="mt-4 text-sm text-muted-foreground">Open the link to confirm your address, then log in. If it is not in your inbox, check your spam folder.</p>
          <Button asChild className="mt-6 w-full">
            <Link to="/login">Go to Login</Link>
          </Button>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Create your account"
      description="Save products across devices and share their Passports."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-primary hover:underline">
            Login
          </Link>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        <Field label="Full Name" htmlFor="fullName" error={errors["fullName"]}>
          <Input id="fullName" autoComplete="name" value={form.fullName} onChange={set("fullName")} maxLength={100} />
        </Field>
        <Field label="Email" htmlFor="email" error={errors["email"]}>
          <Input id="email" type="email" autoComplete="email" value={form.email} onChange={set("email")} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Password" htmlFor="password" error={errors["password"]}>
            <Input id="password" type="password" autoComplete="new-password" value={form.password} onChange={set("password")} />
          </Field>
          <Field label="Confirm Password" htmlFor="confirm" error={errors["confirm"]}>
            <Input id="confirm" type="password" autoComplete="new-password" value={form.confirm} onChange={set("confirm")} />
          </Field>
        </div>
        <Field label="Location" htmlFor="location" error={errors["location"]} hint="City or town, used to suggest nearby services.">
          <Input id="location" autoComplete="address-level2" value={form.location} onChange={set("location")} maxLength={100} />
        </Field>
        {errors["form"] ? (
          <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
            {errors["form"]}
          </p>
        ) : null}
        <Button type="submit" className="w-full" disabled={busy}>
          {busy ? <Spinner /> : null} Sign Up
        </Button>
        <p className="text-xs text-muted-foreground">
          By signing up you agree to the{" "}
          <Link to="/terms" className="underline">
            Terms
          </Link>{" "}
          and{" "}
          <Link to="/privacy" className="underline">
            Privacy Policy
          </Link>
          .
        </p>
      </form>
    </AuthCard>
  );
}
