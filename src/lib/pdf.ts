// Browser-side PDF downloads. jsPDF is loaded on demand so it never runs on the server.
// The built-in PDF fonts have no rupee glyph, so amounts are written as "Rs.".

import type { Activity, PassportRecord, Product } from "@/lib/models";
import { ageLabel, shortDate } from "@/lib/format";

const rs = (n: number) => `Rs. ${Math.round(n).toLocaleString("en-IN")}`;
const GREEN: [number, number, number] = [47, 107, 71];

type Doc = import("jspdf").jsPDF;

function header(doc: Doc, title: string, subtitle: string) {
  doc.setFillColor(...GREEN);
  doc.rect(0, 0, 210, 30, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("FutureLoop", 14, 14);
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.text(title, 14, 22);
  doc.setTextColor(40, 44, 42);
  doc.setFontSize(10);
  doc.text(subtitle, 14, 38);
}

function writer(doc: Doc, startY: number) {
  let y = startY;
  const ensure = (space: number) => {
    if (y + space > 285) {
      doc.addPage();
      y = 18;
    }
  };
  return {
    heading(text: string) {
      ensure(14);
      y += 4;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(...GREEN);
      doc.text(text, 14, y);
      doc.setTextColor(40, 44, 42);
      y += 7;
    },
    row(label: string, value: string) {
      const lines = doc.splitTextToSize(value, 120) as string[];
      ensure(lines.length * 5 + 2);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(110, 116, 113);
      doc.text(label, 14, y);
      doc.setTextColor(40, 44, 42);
      doc.text(lines, 70, y);
      y += lines.length * 5 + 1.5;
    },
    paragraph(text: string) {
      const lines = doc.splitTextToSize(text, 182) as string[];
      ensure(lines.length * 5 + 2);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text(lines, 14, y);
      y += lines.length * 5 + 2;
    },
    get y() {
      return y;
    },
  };
}

const RECORD_LABEL: Record<PassportRecord["type"], string> = {
  service: "Service",
  repair: "Repair",
  condition: "Condition update",
  receipt: "Receipt",
  ownership: "Ownership",
};

export async function downloadPassportPdf(product: Product, records: PassportRecord[], shareUrl: string, qrDataUrl: string | null) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF();
  header(doc, "Product Passport", `Generated ${shortDate(new Date().toISOString())}`);
  if (qrDataUrl) doc.addImage(qrDataUrl, "PNG", 162, 34, 34, 34);
  const w = writer(doc, 46);
  w.heading(product.name);
  w.row("Brand and model", [product.brand, product.model].filter(Boolean).join(" ") || "-");
  w.row("Category", product.category);
  w.row("Purchase year", product.purchaseYear ? String(product.purchaseYear) : "-");
  w.row("Purchase date", product.purchaseDate ? shortDate(product.purchaseDate) : "-");
  w.row("Age", ageLabel(product.ageYears));
  w.row("Current condition", `${product.condition} (${product.isWorking ? "working" : "not working"})`);
  w.row("Warranty", product.hasWarranty ? product.warrantyDetails || "Available" : "Not available");
  w.row("Purchase bill", product.hasBill ? "Available" : "Not available");
  w.row("Verification status", records.some((r) => r.verified) ? "Some records verified" : "Self-declared by the owner, not verified");
  w.heading("History");
  const sorted = [...records].sort((a, b) => b.recordDate.localeCompare(a.recordDate));
  if (sorted.length === 0) w.paragraph("No records yet.");
  for (const r of sorted) {
    const cost = r.cost !== null ? ` · ${rs(r.cost)}` : "";
    w.row(shortDate(r.recordDate), `${RECORD_LABEL[r.type]}: ${r.title}${cost} [${r.verified ? "Verified" : "User-entered"}]${r.details ? `\n${r.details}` : ""}`);
  }
  w.heading("Share link");
  w.paragraph(shareUrl);
  w.paragraph("Records marked User-entered were added by the owner and have not been verified by FutureLoop.");
  doc.save(`futureloop-passport-${product.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "product"}.pdf`);
}

export interface ImpactSummary {
  reused: number;
  repaired: number;
  donated: number;
  recycled: number;
  sold: number;
  wasteKg: number;
}

export async function downloadImpactReport(summary: ImpactSummary, activities: Activity[], assumptions: string[]) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF();
  header(doc, "Impact Report", `Generated ${shortDate(new Date().toISOString())}`);
  const w = writer(doc, 46);
  w.heading("Summary");
  w.row("Products reused", String(summary.reused));
  w.row("Products repaired", String(summary.repaired));
  w.row("Products sold", String(summary.sold));
  w.row("Products donated", String(summary.donated));
  w.row("Products recycled", String(summary.recycled));
  w.row("Estimated waste avoided", `${summary.wasteKg.toFixed(1)} kg (estimate)`);
  w.heading("How the estimate works");
  for (const a of assumptions) w.paragraph(`- ${a}`);
  w.heading("Activity history");
  if (activities.length === 0) w.paragraph("No activity recorded yet.");
  for (const a of activities.slice(0, 60)) w.row(shortDate(a.createdAt), a.message);
  doc.save("futureloop-impact-report.pdf");
}
