import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import { AuthCard, authErrorText, isEmail } from "@/components/fl/auth-card";
import { Field, Spinner } from "@/components/fl/bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/login")({
  head: () => pageHead("Login", "Log in to FutureLoop to reach your products, Passports and requests from any device."),
  component: Login,
});

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!isEmail(email)) next["email"] = "Enter a valid email address.";
    if (!password) next["password"] = "Enter your password.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) {
      setErrors({ form: authErrorText(error.message) });
      return;
    }
    await navigate({ to: "/dashboard" });
  };

  return (
    <AuthCard
      title="Welcome back"
      description="Log in to see your products, Passports and requests."
      footer={
        <Link to="/" className="hover:text-foreground">
          ← Back to home
        </Link>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        <Field label="Email" htmlFor="email" error={errors["email"]}>
          <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label="Password" htmlFor="password" error={errors["password"]}>
          <Input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        {errors["form"] ? (
          <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
            {errors["form"]}
          </p>
        ) : null}
        <Button type="submit" className="w-full" disabled={busy}>
          {busy ? <Spinner /> : null} Login
        </Button>
        <div className="flex items-center justify-between text-sm">
          <Link to="/forgot-password" className="font-medium text-primary hover:underline">
            Forgot Password
          </Link>
          <Link to="/signup" className="font-medium text-primary hover:underline">
            Create Account
          </Link>
        </div>
      </form>
      <div className="mt-6 border-t border-border pt-5">
        <Button asChild variant="outline" className="w-full">
          <Link to="/dashboard">Continue as Guest</Link>
        </Button>
        <p className="mt-2 text-xs text-muted-foreground">Guests can scan products and try every tool. Data stays on this device; an account is needed to share Passports, publish listings to others and edit a profile.</p>
      </div>
    </AuthCard>
  );
}
