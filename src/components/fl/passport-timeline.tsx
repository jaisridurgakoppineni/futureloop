import { ClipboardCheck, FileText, ShieldCheck, UserRound, Wrench, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { inr, shortDate } from "@/lib/format";
import type { RecordType } from "@/lib/models";
import { Pill } from "./bits";

export interface TimelineRecord {
  id: string;
  type: RecordType;
  title: string;
  details: string;
  cost?: number | null;
  recordDate: string;
  verified: boolean;
}

const META: Record<RecordType, { label: string; icon: LucideIcon }> = {
  service: { label: "Service", icon: ClipboardCheck },
  repair: { label: "Repair", icon: Wrench },
  condition: { label: "Condition update", icon: ShieldCheck },
  receipt: { label: "Receipt", icon: FileText },
  ownership: { label: "Ownership", icon: UserRound },
};

export function PassportTimeline({ records, renderExtra }: { records: TimelineRecord[]; renderExtra?: (record: TimelineRecord) => ReactNode }) {
  const sorted = [...records].sort((a, b) => b.recordDate.localeCompare(a.recordDate));
  if (sorted.length === 0) return <p className="text-sm text-muted-foreground">No records yet.</p>;
  return (
    <ol className="relative space-y-5 border-l border-border pl-6">
      {sorted.map((r) => {
        const { label, icon: Icon } = META[r.type];
        return (
          <li key={r.id} className="relative">
            <span className="absolute top-0 -left-[37px] flex size-6 items-center justify-center rounded-full bg-leaf text-leaf-foreground ring-4 ring-card">
              <Icon className="size-3.5" />
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-medium">{r.title}</p>
              {r.verified ? <Pill tone="solid">Verified</Pill> : <Pill>User-entered</Pill>}
            </div>
            <p className="text-xs text-muted-foreground">
              {label} · {shortDate(r.recordDate)}
              {r.cost !== null && r.cost !== undefined ? ` · ${inr(r.cost)}` : ""}
            </p>
            {r.details ? <p className="mt-1 text-sm text-muted-foreground">{r.details}</p> : null}
            {renderExtra?.(r)}
          </li>
        );
      })}
    </ol>
  );
}
