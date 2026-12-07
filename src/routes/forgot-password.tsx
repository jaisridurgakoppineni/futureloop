import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";

import { AuthCard, authErrorText, isEmail } from "@/components/fl/auth-card";
import { Field, Spinner } from "@/components/fl/bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/forgot-password")({
  head: () => pageHead("Forgot Password", "Reset your FutureLoop password with a link sent to your email address."),
  component: ForgotPassword,
});

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEmail(email)) {
      setError("Enter a valid email address.");
      return;
    }
    setBusy(true);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/reset-password` });
    setBusy(false);
    if (resetError) setError(authErrorText(resetError.message));
    else setSent(true);
  };

  return (
    <AuthCard
      title="Reset your password"
      description={sent ? "If an account exists for that address, a reset link is on its way." : "Enter your email and we will send you a reset link."}
      footer={
        <Link to="/login" className="font-medium text-primary hover:underline">
          Back to Login
        </Link>
      }
    >
      {sent ? (
        <p className="text-sm text-muted-foreground">Open the link in the email to choose a new password. It can take a minute to arrive; check spam if you do not see it.</p>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-4">
          <Field label="Email" htmlFor="email" error={error}>
            <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Button type="submit" className="w-full" disabled={busy}>
            {busy ? <Spinner /> : null} Send Reset Link
          </Button>
        </form>
      )}
    </AuthCard>
  );
}
