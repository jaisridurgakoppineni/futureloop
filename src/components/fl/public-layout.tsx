import { Link } from "@tanstack/react-router";
import { Github, Instagram, Linkedin, Menu, Twitter } from "lucide-react";
import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/lib/auth";
import { SITE } from "@/lib/site";
import { Logo } from "./logo";

const linkClass = "rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-primary";

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <>
      <Link to="/" className={linkClass} activeOptions={{ exact: true, includeHash: true }} onClick={onNavigate}>
        Home
      </Link>
      <Link to="/" hash="how-it-works" className={linkClass} activeOptions={{ includeHash: true }} onClick={onNavigate}>
        How It Works
      </Link>
      <Link to="/marketplace" className={linkClass} onClick={onNavigate}>
        Marketplace
      </Link>
      <Link to="/about" className={linkClass} onClick={onNavigate}>
        About Us
      </Link>
    </>
  );
}

function AuthButtons({ onNavigate }: { onNavigate?: () => void }) {
  const { user } = useAuth();
  if (user) {
    return (
      <Button asChild onClick={onNavigate}>
        <Link to="/dashboard">Dashboard</Link>
      </Button>
    );
  }
  return (
    <>
      <Button asChild variant="ghost" onClick={onNavigate}>
        <Link to="/login">Login</Link>
      </Button>
      <Button asChild onClick={onNavigate}>
        <Link to="/signup">Sign Up</Link>
      </Button>
    </>
  );
}

export function PublicNav() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/" aria-label="FutureLoop home">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          <NavLinks />
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          <AuthButtons />
        </div>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="md:hidden" aria-label="Open menu">
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-72">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <nav className="mt-8 flex flex-col gap-1" aria-label="Mobile">
              <NavLinks onNavigate={() => setOpen(false)} />
            </nav>
            <div className="mt-6 flex flex-col gap-2">
              <AuthButtons onNavigate={() => setOpen(false)} />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}

const SOCIALS = [
  { label: "Instagram", href: "https://www.instagram.com/", icon: Instagram },
  { label: "X (Twitter)", href: "https://x.com/", icon: Twitter },
  { label: "LinkedIn", href: "https://www.linkedin.com/", icon: Linkedin },
  { label: "GitHub", href: "https://github.com/", icon: Github },
];

export function Footer() {
  const footLink = "text-sm text-muted-foreground transition-colors hover:text-foreground";
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-sm text-sm text-muted-foreground">{SITE.tagline} Compare selling, repairing, donating, recycling, upcycling and renting before a product becomes waste.</p>
          <div className="mt-4 flex gap-2">
            {SOCIALS.map(({ label, href, icon: Icon }) => (
              <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} className="flex size-9 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:text-primary">
                <Icon className="size-4" />
              </a>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold">FutureLoop</p>
          <Link to="/about" className={footLink}>
            About FutureLoop
          </Link>
          <Link to="/about" hash="contact" className={footLink}>
            Contact
          </Link>
          <Link to="/marketplace" className={footLink}>
            Marketplace
          </Link>
          <Link to="/scanner" className={footLink}>
            Scan a Product
          </Link>
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold">Legal</p>
          <Link to="/privacy" className={footLink}>
            Privacy Policy
          </Link>
          <Link to="/terms" className={footLink}>
            Terms and Conditions
          </Link>
          <a href={`mailto:${SITE.contactEmail}`} className={footLink}>
            {SITE.contactEmail}
          </a>
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} FutureLoop. A prototype: scores and values are estimates, not guarantees.
      </div>
    </footer>
  );
}

export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <PublicNav />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
