import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { BarChart3, FileBadge2, HeartHandshake, LayoutDashboard, LogIn, LogOut, Menu, Package, ScanLine, Settings, Store, Wrench } from "lucide-react";
import { useState } from "react";

import { Logo } from "@/components/fl/logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAuth, useProfile, useSignOut } from "@/lib/auth";

// Signed-in state and guest data both live in the browser, so this section renders there only.
export const Route = createFileRoute("/_shell")({
  ssr: false,
  component: Shell,
});

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/scanner", label: "Scan a Product", icon: ScanLine },
  { to: "/products", label: "My Products", icon: Package },
  { to: "/passport", label: "Product Passport", icon: FileBadge2 },
  { to: "/marketplace", label: "Marketplace", icon: Store },
  { to: "/repair", label: "Repair Finder", icon: Wrench },
  { to: "/donate-recycle", label: "Donation and Recycling", icon: HeartHandshake },
  { to: "/impact", label: "Impact Dashboard", icon: BarChart3 },
  { to: "/settings", label: "Profile and Settings", icon: Settings },
] as const;

const itemClass =
  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground data-[status=active]:bg-primary data-[status=active]:text-primary-foreground";

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { user } = useAuth();
  const profile = useProfile();
  const signOut = useSignOut();
  return (
    <div className="flex h-full flex-col">
      <Link to="/" className="px-3 py-1" aria-label="FutureLoop home" onClick={onNavigate}>
        <Logo />
      </Link>
      <nav className="mt-6 flex flex-1 flex-col gap-1" aria-label="App">
        {NAV.map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to} className={itemClass} onClick={onNavigate}>
            <Icon className="size-4 shrink-0" />
            {label}
          </Link>
        ))}
      </nav>
      <div className="mt-4 border-t border-border pt-4">
        {user ? (
          <>
            <p className="truncate px-3 text-sm font-medium">{profile.data?.fullName || "Member"}</p>
            <p className="truncate px-3 text-xs text-muted-foreground">{user.email}</p>
            <button type="button" className={`${itemClass} mt-2 w-full cursor-pointer`} onClick={() => void signOut()}>
              <LogOut className="size-4 shrink-0" /> Logout
            </button>
          </>
        ) : (
          <>
            <p className="px-3 text-sm font-medium">Guest mode</p>
            <p className="px-3 text-xs text-muted-foreground">Data stays on this device.</p>
            <Link to="/login" className={`${itemClass} mt-2`} onClick={onNavigate}>
              <LogIn className="size-4 shrink-0" /> Login or Sign Up
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

function Shell() {
  const { user, ready } = useAuth();
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen bg-surface">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-border bg-background p-4 lg:block">
        <SidebarContent />
      </aside>
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-background px-4 lg:hidden">
        <Link to="/" aria-label="FutureLoop home">
          <Logo />
        </Link>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" aria-label="Open menu">
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 p-4">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <SidebarContent onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
      </header>
      <div className="lg:pl-64">
        {ready && !user ? (
          <div className="border-b border-border bg-warning px-4 py-2 text-center text-sm text-warning-foreground">
            Guest demo mode: everything you add is saved on this device only.{" "}
            <Link to="/signup" className="font-semibold underline">
              Create an account
            </Link>{" "}
            to keep it across devices and share Passports.
          </div>
        ) : null}
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
