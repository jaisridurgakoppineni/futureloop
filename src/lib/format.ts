export function inr(value: number): string {
  return `₹${Math.round(value).toLocaleString("en-IN")}`;
}

export function shortDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function ageLabel(years: number): string {
  if (years <= 0) return "Less than a year";
  return `${years} ${years === 1 ? "year" : "years"}`;
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}
