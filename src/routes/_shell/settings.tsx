import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Bell, KeyRound, LogOut, Pencil, Shield, UserRound } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { authErrorText } from "@/components/fl/auth-card";
import { EmptyState, errorMessage, Field, LoadingBlock, PageHeader, Section, Spinner } from "@/components/fl/bits";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { profileQueryKey, saveProfile, useAuth, useProfile, useSignOut } from "@/lib/auth";
import { useStore } from "@/lib/data/store";
import type { Profile } from "@/lib/models";
import { pageHead } from "@/lib/site";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_shell/settings")({
  head: () => pageHead("Profile and Settings", "Edit your profile, password, notification preferences and privacy settings."),
  component: Settings,
});

type Tab = "profile" | "notifications" | "privacy" | "account";
const TABS: { id: Tab; label: string; icon: typeof Bell }[] = [
  { id: "profile", label: "Profile", icon: UserRound },
  { id: "notifications", label: "Notification Settings", icon: Bell },
  { id: "privacy", label: "Privacy Settings", icon: Shield },
  { id: "account", label: "Account Settings", icon: KeyRound },
];

function Settings() {
  const { user, ready } = useAuth();
  const profile = useProfile();
  if (!ready || (user && profile.isLoading)) return <LoadingBlock />;
  if (!user) {
    return (
      <>
        <PageHeader title="Profile and Settings" />
        <EmptyState
          icon={UserRound}
          title="Requires an account"
          description="You are exploring as a guest, so there is no profile to edit. Create an account to set your name, picture, location and preferences. Your guest products stay on this device."
          action={
            <>
              <Button asChild>
                <Link to="/signup">Sign Up</Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/login">Login</Link>
              </Button>
            </>
          }
        />
      </>
    );
  }
  if (!profile.data) return <EmptyState icon={UserRound} title="Your profile could not be loaded" description="Please refresh the page and try again." />;
  return <SettingsForm key={user.id} initial={profile.data} email={user.email ?? ""} />;
}

function SettingsForm({ initial, email }: { initial: Profile; email: string }) {
  const queryClient = useQueryClient();
  const store = useStore();
  const signOut = useSignOut();
  const fileRef = useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState<Tab>("profile");
  const [profile, setProfile] = useState(initial);
  const [editing, setEditing] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [pwOpen, setPwOpen] = useState(false);
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwError, setPwError] = useState<string>();
  const [pwBusy, setPwBusy] = useState(false);

  const persist = async (next: Profile, message: string) => {
    setBusy(true);
    try {
      await saveProfile(next);
      queryClient.setQueryData(profileQueryKey(next.id), next);
      setProfile(next);
      toast.success(message);
      return true;
    } catch (error) {
      toast.error(errorMessage(error));
      return false;
    } finally {
      setBusy(false);
    }
  };

  const saveDetails = async () => {
    const next: Record<string, string> = {};
    if (profile.fullName.trim().length < 2) next["fullName"] = "Enter your name.";
    if (profile.location.trim().length < 2) next["location"] = "Enter your city or town.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    if (await persist({ ...profile, fullName: profile.fullName.trim(), location: profile.location.trim() }, "Profile saved")) setEditing(false);
  };

  const pickAvatar = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const url = await store.repo.uploadImage(file);
      await persist({ ...profile, avatarUrl: url }, "Profile picture updated");
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setUploading(false);
    }
  };

  const toggle = (key: "notifyRecommendations" | "notifyMarketplace" | "notifyRequests" | "publicPassports" | "showLocation") => (value: boolean) => void persist({ ...profile, [key]: value }, "Preference saved");

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pw.current) return setPwError("Enter your current password.");
    if (pw.next.length < 8) return setPwError("Use at least 8 characters for the new password.");
    if (pw.next !== pw.confirm) return setPwError("The two new passwords do not match.");
    setPwError(undefined);
    setPwBusy(true);
    const { error: checkError } = await supabase.auth.signInWithPassword({ email, password: pw.current });
    if (checkError) {
      setPwBusy(false);
      return setPwError("Your current password is not correct.");
    }
    const attrs = { password: pw.next, current_password: pw.current } as unknown as Parameters<typeof supabase.auth.updateUser>[0];
    const { error } = await supabase.auth.updateUser(attrs);
    setPwBusy(false);
    if (error) return setPwError(authErrorText(error.message));
    toast.success("Password changed");
    setPwOpen(false);
    setPw({ current: "", next: "", confirm: "" });
  };

  const initials = (profile.fullName || email).slice(0, 2).toUpperCase();
  const SwitchRow = ({ id, label, text, checked, onChange }: { id: string; label: string; text: string; checked: boolean; onChange: (v: boolean) => void }) => (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-3">
      <label htmlFor={id} className="min-w-0">
        <span className="block text-sm font-medium">{label}</span>
        <span className="block text-sm text-muted-foreground">{text}</span>
      </label>
      <Switch id={id} checked={checked} onCheckedChange={onChange} disabled={busy} />
    </div>
  );

  return (
    <>
      <PageHeader title="Profile and Settings" description="Your details, preferences and account." />
      <div className="mb-4 flex flex-wrap gap-1 rounded-lg border border-border bg-background p-1" role="tablist">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={cn("inline-flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors", tab === id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent")}>
            <Icon className="size-4" /> {label}
          </button>
        ))}
      </div>

      {tab === "profile" ? (
        <Section title="Profile">
          <div className="flex flex-col gap-6 sm:flex-row">
            <div className="flex flex-col items-center gap-3">
              <Avatar className="size-24">
                {profile.avatarUrl ? <AvatarImage src={profile.avatarUrl} alt="Profile picture" className="object-cover" /> : null}
                <AvatarFallback className="bg-leaf text-xl font-semibold text-leaf-foreground">{initials}</AvatarFallback>
              </Avatar>
              <input ref={fileRef} type="file" accept="image/*" className="sr-only" aria-label="Profile picture" onChange={(e) => { void pickAvatar(e.target.files?.[0]); e.target.value = ""; }} />
              <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()} disabled={uploading}>
                {uploading ? <Spinner /> : null} Change picture
              </Button>
            </div>
            <div className="flex-1 space-y-4">
              <Field label="Name" htmlFor="s-name" error={errors["fullName"]}>
                <Input id="s-name" value={profile.fullName} disabled={!editing} maxLength={100} onChange={(e) => setProfile((p) => ({ ...p, fullName: e.target.value }))} />
              </Field>
              <Field label="Email" htmlFor="s-email" hint="Your sign-in address. It cannot be changed here.">
                <Input id="s-email" value={email} disabled readOnly />
              </Field>
              <Field label="Location" htmlFor="s-location" error={errors["location"]}>
                <Input id="s-location" value={profile.location} disabled={!editing} maxLength={100} onChange={(e) => setProfile((p) => ({ ...p, location: e.target.value }))} />
              </Field>
              <div className="flex flex-wrap gap-2">
                {editing ? (
                  <>
                    <Button onClick={() => void saveDetails()} disabled={busy}>
                      {busy ? <Spinner /> : null} Save Changes
                    </Button>
                    <Button variant="ghost" onClick={() => { setProfile(initial); setErrors({}); setEditing(false); }}>
                      Cancel
                    </Button>
                  </>
                ) : (
                  <Button onClick={() => setEditing(true)}>
                    <Pencil /> Edit Profile
                  </Button>
                )}
              </div>
            </div>
          </div>
        </Section>
      ) : null}

      {tab === "notifications" ? (
        <Section title="Notification Settings">
          <p className="mb-2 text-sm text-muted-foreground">These control the reminders shown on your dashboard. FutureLoop does not send emails or push notifications yet.</p>
          <div className="divide-y divide-border">
            <SwitchRow id="n-rec" label="Recommendation reminders" text="Remind me about products without a saved recommendation." checked={profile.notifyRecommendations} onChange={toggle("notifyRecommendations")} />
            <SwitchRow id="n-market" label="Marketplace updates" text="Show updates about my listings and favourites." checked={profile.notifyMarketplace} onChange={toggle("notifyMarketplace")} />
            <SwitchRow id="n-req" label="Request status" text="Show the status of my repair, donation and recycling requests." checked={profile.notifyRequests} onChange={toggle("notifyRequests")} />
          </div>
        </Section>
      ) : null}

      {tab === "privacy" ? (
        <Section title="Privacy Settings">
          <div className="divide-y divide-border">
            <SwitchRow id="p-passport" label="Allow public Passport links" text="When off, shared links and QR codes for all your Passports stop working." checked={profile.publicPassports} onChange={toggle("publicPassports")} />
            <SwitchRow id="p-location" label="Use my location for suggestions" text="Pre-fill my city on new products and listings." checked={profile.showLocation} onChange={toggle("showLocation")} />
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Public Passports never show your name, email, location, prices or receipts. See the <Link to="/privacy" className="underline">Privacy Policy</Link>.
          </p>
        </Section>
      ) : null}

      {tab === "account" ? (
        <Section title="Account Settings">
          <p className="text-sm text-muted-foreground">Signed in as {email}.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => setPwOpen(true)}>
              <KeyRound /> Change Password
            </Button>
            <Button variant="outline" onClick={() => void signOut()}>
              <LogOut /> Logout
            </Button>
          </div>
        </Section>
      ) : null}

      <Dialog open={pwOpen} onOpenChange={setPwOpen}>
        <DialogContent>
          <form onSubmit={changePassword} noValidate>
            <DialogHeader>
              <DialogTitle>Change Password</DialogTitle>
              <DialogDescription>Enter your current password, then choose a new one.</DialogDescription>
            </DialogHeader>
            <div className="my-4 space-y-4">
              <Field label="Current password" htmlFor="pw-current">
                <Input id="pw-current" type="password" autoComplete="current-password" value={pw.current} onChange={(e) => setPw((p) => ({ ...p, current: e.target.value }))} />
              </Field>
              <Field label="New password" htmlFor="pw-next">
                <Input id="pw-next" type="password" autoComplete="new-password" value={pw.next} onChange={(e) => setPw((p) => ({ ...p, next: e.target.value }))} />
              </Field>
              <Field label="Confirm new password" htmlFor="pw-confirm" error={pwError}>
                <Input id="pw-confirm" type="password" autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw((p) => ({ ...p, confirm: e.target.value }))} />
              </Field>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setPwOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={pwBusy}>
                {pwBusy ? <Spinner /> : null} Change Password
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
