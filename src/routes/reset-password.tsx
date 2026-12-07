import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { AuthCard, authErrorText } from "@/components/fl/auth-card";
import { Field, LoadingBlock, Spinner } from "@/components/fl/bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/reset-password")({
  head: () => pageHead("Choose a new password", "Set a new password for your FutureLoop account."),
  component: ResetPassword,
});

type LinkState = "checking" | "valid" | "invalid";

function ResetPassword() {
  const navigate = useNavigate();
  const [linkState, setLinkState] = useState<LinkState>("checking");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    // The reset email opens this page with type=recovery in the address and signs the visitor in.
    const isRecovery = window.location.hash.includes("type=recovery") || new URLSearchParams(window.location.search).has("code");
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setLinkState("valid");
    });
    void supabase.auth.getSession().then(({ data: s }) => setLinkState((prev) => (prev === "valid" ? prev : s.session && isRecovery ? "valid" : isRecovery ? "checking" : "invalid")));
    const timer = window.setTimeout(() => setLinkState((prev) => (prev === "checking" ? "invalid" : prev)), 6000);
    return () => {
      data.subscription.unsubscribe();
      window.clearTimeout(timer);
    };
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (password.length < 8) next["password"] = "Use at least 8 characters.";
    if (confirm !== password) next["confirm"] = "The two passwords do not match.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      setErrors({ form: authErrorText(error.message) });
      return;
    }
    toast.success("Password updated");
    await navigate({ to: "/dashboard" });
  };

  return (
    <AuthCard title="Choose a new password" description="Pick something you do not use anywhere else.">
      {linkState === "checking" ? (
        <LoadingBlock label="Checking your reset link…" />
      ) : linkState === "invalid" ? (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">This reset link is missing or has expired. Request a new one to continue.</p>
          <Button asChild className="w-full">
            <Link to="/forgot-password">Send a new link</Link>
          </Button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-4">
          <Field label="New password" htmlFor="password" error={errors["password"]}>
            <Input id="password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
          <Field label="Confirm new password" htmlFor="confirm" error={errors["confirm"]}>
            <Input id="confirm" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          </Field>
          {errors["form"] ? (
            <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
              {errors["form"]}
            </p>
          ) : null}
          <Button type="submit" className="w-full" disabled={busy}>
            {busy ? <Spinner /> : null} Save new password
          </Button>
        </form>
      )}
    </AuthCard>
  );
}
