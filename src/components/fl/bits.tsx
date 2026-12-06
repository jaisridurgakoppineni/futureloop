import { Link } from "@tanstack/react-router";
import { ImageOff, Loader2, type LucideIcon } from "lucide-react";
import type { ReactNode, SelectHTMLAttributes } from "react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type { Condition, ProductStatus } from "@/lib/models";
import { cn } from "@/lib/utils";

export function PageHeader({ title, description, actions, eyebrow }: { title: string; description?: string; actions?: ReactNode; eyebrow?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow ? <div className="mb-2 flex flex-wrap items-center gap-2">{eyebrow}</div> : null}
        <h1 className="text-2xl font-semibold text-foreground sm:text-3xl">{title}</h1>
        {description ? <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

type Tone = "green" | "grey" | "amber" | "red" | "solid";
const TONES: Record<Tone, string> = {
  green: "bg-leaf text-leaf-foreground",
  grey: "bg-muted text-muted-foreground",
  amber: "bg-warning text-warning-foreground",
  red: "bg-destructive/10 text-destructive",
  solid: "bg-primary text-primary-foreground",
};

export function Pill({ tone = "grey", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap", TONES[tone], className)}>
      {children}
    </span>
  );
}

export const SampleBadge = ({ label = "Sample" }: { label?: string }) => <Pill tone="amber">{label}</Pill>;

const CONDITION_TONE: Record<Condition, Tone> = {
  Excellent: "green",
  Good: "green",
  Fair: "amber",
  Poor: "red",
  "Not Working": "red",
};
export const ConditionBadge = ({ condition }: { condition: Condition }) => <Pill tone={CONDITION_TONE[condition]}>{condition}</Pill>;

const STATUS_TONE: Record<ProductStatus, Tone> = {
  Added: "grey",
  Analysed: "green",
  Listed: "amber",
  "Under Repair": "amber",
  Sold: "solid",
  Donated: "solid",
  Recycled: "solid",
};
export const StatusBadge = ({ status }: { status: ProductStatus }) => <Pill tone={STATUS_TONE[status]}>{status}</Pill>;

export function EmptyState({ icon: Icon, title, description, action }: { icon: LucideIcon; title: string; description: string; action?: ReactNode }) {
  return (
    <div className="fl-card flex flex-col items-center px-6 py-12 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-leaf text-leaf-foreground">
        <Icon className="size-6" />
      </span>
      <h2 className="mt-4 text-lg font-semibold">{title}</h2>
      <p className="mt-1 max-w-md text-sm text-muted-foreground">{description}</p>
      {action ? <div className="mt-5 flex flex-wrap justify-center gap-2">{action}</div> : null}
    </div>
  );
}

export function ProductImage({ src, alt, className }: { src: string | null; alt: string; className?: string }) {
  if (!src) {
    return (
      <div className={cn("flex items-center justify-center bg-muted text-muted-foreground", className)} role="img" aria-label={`No photo for ${alt}`}>
        <ImageOff className="size-6" />
      </div>
    );
  }
  return <img src={src} alt={alt} loading="lazy" className={cn("bg-muted object-cover", className)} />;
}

export function ScoreBar({ value, strong }: { value: number; strong?: boolean }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className={cn("h-full rounded-full transition-[width] duration-500", strong ? "bg-primary" : "bg-chart-3")} style={{ width: `${value}%` }} />
    </div>
  );
}

export function Field({ label, htmlFor, error, hint, children, className }: { label: string; htmlFor: string; error?: string | undefined; hint?: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {error ? (
        <p className="text-xs font-medium text-destructive" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

export function SelectField({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-hidden disabled:opacity-50",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}

export function YesNo({ label, value, onChange, name }: { label: string; value: boolean; onChange: (v: boolean) => void; name: string }) {
  return (
    <fieldset className="space-y-1.5">
      <legend className="text-sm leading-none font-medium">{label}</legend>
      <div className="mt-1.5 inline-flex rounded-md border border-input p-0.5">
        {[true, false].map((option) => (
          <label
            key={String(option)}
            className={cn(
              "cursor-pointer rounded px-4 py-1.5 text-sm font-medium transition-colors has-focus-visible:ring-1 has-focus-visible:ring-ring",
              value === option ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent",
            )}
          >
            <input type="radio" name={name} className="sr-only" checked={value === option} onChange={() => onChange(option)} />
            {option ? "Yes" : "No"}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function LoadingBlock({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-20 text-sm text-muted-foreground" role="status">
      <Loader2 className="size-4 animate-spin" />
      {label}
    </div>
  );
}

export function Spinner() {
  return <Loader2 className="animate-spin" />;
}

export function MissingProduct() {
  return (
    <div className="fl-card px-6 py-12 text-center">
      <h1 className="text-xl font-semibold">We could not find that product</h1>
      <p className="mt-1 text-sm text-muted-foreground">It may have been deleted, or it belongs to a different account or device.</p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <Button asChild>
          <Link to="/products">My Products</Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/scanner">Scan a Product</Link>
        </Button>
      </div>
    </div>
  );
}

export function StatCard({ label, value, icon: Icon, hint }: { label: string; value: string | number; icon: LucideIcon; hint?: string }) {
  return (
    <div className="fl-card p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">{label}</p>
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-leaf text-leaf-foreground">
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-2 font-display text-3xl font-semibold tabular-nums">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export function Section({ title, action, children, className }: { title: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("fl-card p-5", className)}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}
