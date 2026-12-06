import type { User } from "@supabase/supabase-js";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

import { supabase } from "@/integrations/supabase/client";
import type { Profile } from "@/lib/models";

interface AuthState {
  user: User | null;
  /** False until the browser has checked for an existing session. */
  ready: boolean;
}

const AuthContext = createContext<AuthState>({ user: null, ready: false });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ user: null, ready: false });
  const queryClient = useQueryClient();
  const router = useRouter();

  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => setState({ user: data.session?.user ?? null, ready: true }));
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "TOKEN_REFRESHED") return;
      setState((prev) => (prev.ready && prev.user?.id === session?.user.id ? prev : { user: session?.user ?? null, ready: true }));
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      void router.invalidate();
      if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
    });
    return () => data.subscription.unsubscribe();
  }, [queryClient, router]);

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

export function useSignOut() {
  const queryClient = useQueryClient();
  const router = useRouter();
  return useCallback(async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await router.navigate({ to: "/login", replace: true });
  }, [queryClient, router]);
}

export function profileQueryKey(userId: string) {
  return ["fl", userId, "profile"] as const;
}

export async function fetchProfile(userId: string): Promise<Profile> {
  const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
  if (error) throw new Error("Your profile could not be loaded. Please try again.");
  return {
    id: userId,
    fullName: data?.full_name ?? "",
    location: data?.location ?? "",
    avatarUrl: data?.avatar_url ?? null,
    notifyRecommendations: data?.notify_recommendations ?? true,
    notifyMarketplace: data?.notify_marketplace ?? true,
    notifyRequests: data?.notify_requests ?? true,
    publicPassports: data?.public_passports ?? true,
    showLocation: data?.show_location ?? true,
  };
}

export async function saveProfile(profile: Profile): Promise<void> {
  const { error } = await supabase.from("profiles").upsert({
    id: profile.id,
    full_name: profile.fullName,
    location: profile.location,
    avatar_url: profile.avatarUrl,
    notify_recommendations: profile.notifyRecommendations,
    notify_marketplace: profile.notifyMarketplace,
    notify_requests: profile.notifyRequests,
    public_passports: profile.publicPassports,
    show_location: profile.showLocation,
    updated_at: new Date().toISOString(),
  });
  if (error) throw new Error("Your changes could not be saved. Please try again.");
}

export function useProfile() {
  const { user } = useAuth();
  return useQuery({
    queryKey: profileQueryKey(user?.id ?? "guest"),
    queryFn: () => fetchProfile(user!.id),
    enabled: user !== null,
  });
}
