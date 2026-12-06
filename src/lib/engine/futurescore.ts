// FutureScore decision engine.
//
// A pure, dependency-free module: one input object in, one result object out. Nothing here
// touches the UI or storage, so the same contract can later be served by another runtime
// (for example a Python service) without changing any page.
//
// All numbers are prototype assumptions, shown to the member in the interface. They are
// estimates for comparison only, never guarantees.

import type { Category, Condition } from "@/lib/models";

export const WEIGHTS = {
  financial: 0.35,
  feasibility: 0.25,
  environmental: 0.25,
  convenience: 0.15,
} as const;

export type FactorId = keyof typeof WEIGHTS;

export const FACTOR_LABELS: Record<FactorId, string> = {
  financial: "Financial benefit",
  feasibility: "Feasibility",
  environmental: "Environmental benefit",
  convenience: "Convenience",
};

export const OPTION_IDS = ["sell", "repair", "donate", "recycle", "upcycle", "rent"] as const;
export type OptionId = (typeof OPTION_IDS)[number];

export const OPTION_LABELS: Record<OptionId, string> = {
  sell: "Sell",
  repair: "Repair",
  donate: "Donate",
  recycle: "Recycle",
  upcycle: "Upcycle",
  rent: "Rent",
};

export interface EngineInput {
  category: Category;
  condition: Condition;
  ageYears: number;
  isWorking: boolean;
  needsRepair: boolean;
  repairCost: number;
  resaleValue: number;
  hasWarranty: boolean;
  hasBill: boolean;
}

export interface Factor {
  score: number;
  note: string;
}

export interface OptionScore {
  id: OptionId;
  label: string;
  suitable: boolean;
  unsuitableReason: string | null;
  score: number;
  factors: Record<FactorId, Factor>;
  explanation: string;
  financialOutcome: string;
}

export interface FutureScoreResult {
  options: OptionScore[];
  best: OptionScore;
  alternatives: OptionScore[];
  /** True when the runner-up is within a few points: the recommendation is a close call. */
  closeCall: boolean;
  assumptions: string[];
}

const CONDITION_FACTOR: Record<Condition, number> = {
  Excellent: 1,
  Good: 0.8,
  Fair: 0.55,
  Poor: 0.3,
  "Not Working": 0.1,
};

// How much a successful repair is assumed to lift the as-is resale value.
const REPAIR_UPLIFT: Record<Condition, number> = {
  Excellent: 0.05,
  Good: 0.1,
  Fair: 0.5,
  Poor: 0.8,
  "Not Working": 1.5,
};

const POWERED: readonly Category[] = ["Electronics", "Mobile Phones", "Laptops", "Home Appliances"];
const RENTABLE: readonly Category[] = ["Furniture", "Electronics", "Laptops", "Home Appliances", "Other"];
const RECYCLE_CHANNEL: Record<Category, number> = {
  Electronics: 90,
  "Mobile Phones": 90,
  Laptops: 90,
  "Home Appliances": 90,
  Books: 85,
  Clothes: 60,
  Furniture: 50,
  Other: 55,
};
const UPCYCLE_POTENTIAL: Partial<Record<Category, number>> = {
  Furniture: 85,
  Clothes: 80,
  Books: 45,
  Other: 55,
};

export const MONTHLY_RENT_RATE = 0.03;
const MONEY_REFERENCE = 20000;
const CLOSE_CALL_POINTS = 4;

const clamp = (n: number, min = 0, max = 100) => Math.min(max, Math.max(min, n));
const rupees = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

/** Turns a rupee amount into 0-100 on a log scale, so ₹500 vs ₹5,000 matters more than ₹50,000 vs ₹55,000. */
export function moneyScore(amount: number): number {
  if (amount <= 0) return 0;
  return clamp((100 * Math.log10(1 + amount)) / Math.log10(1 + MONEY_REFERENCE));
}

function agePenalty(ageYears: number, perYear: number, freeYears: number, max: number): number {
  return clamp((ageYears - freeYears) * perYear, 0, max);
}

export function estimatePostRepairValue(input: EngineInput): number {
  return input.resaleValue * (1 + REPAIR_UPLIFT[input.condition]);
}

type Scorer = (input: EngineInput) => Omit<OptionScore, "id" | "label" | "score">;

const scoreSell: Scorer = (i) => {
  const c = CONDITION_FACTOR[i.condition];
  const bulky = i.category === "Furniture";
  return {
    suitable: i.resaleValue > 0,
    unsuitableReason: i.resaleValue > 0 ? null : "No resale value was entered, so selling cannot be compared.",
    factors: {
      financial: {
        score: moneyScore(i.resaleValue),
        note: `Based on your estimated resale value of ${rupees(i.resaleValue)}, sold as-is.`,
      },
      feasibility: {
        score: clamp(
          100 * c * (i.isWorking ? 1 : 0.4) -
            agePenalty(i.ageYears, 2, 3, 20) -
            (i.needsRepair ? 10 : 0) +
            (i.hasBill ? 4 : 0) +
            (i.hasWarranty ? 4 : 0),
        ),
        note: `Buyers look at condition (${i.condition}), whether it works, age, and whether a bill or warranty is available.`,
      },
      environmental: {
        score: i.isWorking ? 80 : 50,
        note: i.isWorking
          ? "A new owner keeps the product in use."
          : "A buyer may use it for parts, so the benefit is less certain.",
      },
      convenience: {
        score: clamp(50 - (i.resaleValue < 500 ? 15 : 0) - (bulky ? 15 : 0)),
        note: "Selling means listing, answering buyers and arranging handover" +
          (bulky ? "; bulky items are harder to hand over." : "."),
      },
    },
    explanation: i.needsRepair
      ? "Selling as-is brings in cash now, but buyers will discount for the repair it needs."
      : "The product is in a state buyers can use, so resale is realistic.",
    financialOutcome: `Roughly ${rupees(i.resaleValue * 0.8)} to ${rupees(i.resaleValue * 1.1)} if sold as-is, based on your own estimate.`,
  };
};

const scoreRepair: Scorer = (i) => {
  const post = estimatePostRepairValue(i);
  const gain = post - i.repairCost - i.resaleValue;
  const ratio = i.repairCost / Math.max(post, 1);
  return {
    suitable: i.needsRepair,
    unsuitableReason: i.needsRepair ? null : "You said this product does not need repair.",
    factors: {
      financial: {
        score: clamp(50 + 50 * Math.min(1, Math.max(-1, gain / Math.max(i.resaleValue * 0.3, 1)))),
        note: `Repair cost ${rupees(i.repairCost)} against an assumed value after repair of ${rupees(post)} (now ${rupees(i.resaleValue)}).`,
      },
      feasibility: {
        score: clamp(
          100 - 60 * Math.min(ratio, 1) - agePenalty(i.ageYears, 3, 3, 30) - (i.isWorking ? 0 : 15) + (i.hasWarranty ? 8 : 0),
        ),
        note: `Repair cost is ${Math.round(ratio * 100)}% of the assumed value after repair; older and non-working products are harder to fix.`,
      },
      environmental: {
        score: ratio > 1 ? 65 : 90,
        note: "Repair keeps the whole product in use, which avoids the most waste.",
      },
      convenience: {
        score: clamp(55 - (i.isWorking ? 0 : 15) + (i.hasWarranty ? 10 : 0)),
        note: i.hasWarranty
          ? "A warranty may cover part of the work."
          : "You need to find a repair shop and be without the product for a while.",
      },
    },
    explanation:
      gain >= 0
        ? "The repair costs less than the value it is assumed to add, so fixing it looks worthwhile."
        : "The repair is assumed to cost more than the value it adds.",
    financialOutcome: `Spend about ${rupees(i.repairCost)}; the product could then be worth around ${rupees(post)} (prototype estimate).`,
  };
};

const scoreDonate: Scorer = (i) => {
  const c = CONDITION_FACTOR[i.condition];
  const usable = i.isWorking && c >= CONDITION_FACTOR.Fair;
  const easyToPlace = i.category === "Books" || i.category === "Clothes";
  return {
    suitable: usable,
    unsuitableReason: usable ? null : "Donations should be usable: this product is not working or is in poor condition.",
    factors: {
      financial: {
        score: clamp(100 - moneyScore(i.resaleValue), 5),
        note: `No cash comes back. You give up about ${rupees(i.resaleValue)} of resale value, so donating costs less when resale value is low.`,
      },
      feasibility: {
        score: clamp(100 * c - (i.needsRepair ? 10 : 0) + (easyToPlace ? 10 : 0)),
        note: easyToPlace
          ? `${i.category} in ${i.condition.toLowerCase()} condition are commonly passed on.`
          : `Depends on finding someone who can use it in ${i.condition.toLowerCase()} condition.`,
      },
      environmental: { score: 90, note: "The product stays in use and helps someone who needs it." },
      convenience: {
        score: clamp(65 - (i.category === "Furniture" ? 15 : 0)),
        note: "Usually a single drop-off or pickup, with no negotiating.",
      },
    },
    explanation: "A usable product can go straight to someone who needs it.",
    financialOutcome: `No cash return. You would give up roughly ${rupees(i.resaleValue)} of resale value.`,
  };
};

const scoreRecycle: Scorer = (i) => {
  const endOfLife = !i.isWorking || CONDITION_FACTOR[i.condition] <= CONDITION_FACTOR.Poor;
  return {
    suitable: true,
    unsuitableReason: null,
    factors: {
      financial: {
        score: i.resaleValue > 500 ? 20 : 40,
        note: "Little or no cash return; recycling gives up whatever resale value is left.",
      },
      feasibility: {
        score: RECYCLE_CHANNEL[i.category],
        note: POWERED.includes(i.category)
          ? "Powered products should go through an e-waste channel."
          : `Assumed availability of recycling channels for ${i.category.toLowerCase()}.`,
      },
      environmental: {
        score: endOfLife ? 85 : 40,
        note: endOfLife
          ? "The product is near the end of its life, so recovering materials is the responsible route."
          : "The product is still usable; recycling it now would waste remaining life.",
      },
      convenience: {
        score: clamp(60 - (i.category === "Furniture" ? 15 : 0)),
        note: "Usually a single drop-off or a collection request.",
      },
    },
    explanation: endOfLife
      ? "The product can no longer be used as it is, so responsible recycling recovers its materials."
      : "Recycling is possible, but the product still has useful life left.",
    financialOutcome: "Little or no cash return. Some recyclers pay a small scrap amount.",
  };
};

const scoreUpcycle: Scorer = (i) => {
  const potential = UPCYCLE_POTENTIAL[i.category];
  const stillGood = CONDITION_FACTOR[i.condition] >= CONDITION_FACTOR.Good;
  return {
    suitable: potential !== undefined,
    unsuitableReason:
      potential !== undefined
        ? null
        : "Not suggested for powered products: opening electrical items is unsafe without training.",
    factors: {
      financial: { score: 30, note: "No direct cash; a small spend on materials is likely." },
      feasibility: {
        score: clamp((potential ?? 0) - (stillGood ? 10 : 0)),
        note: `Assumed makeover potential for ${i.category.toLowerCase()}.`,
      },
      environmental: {
        score: stillGood ? 60 : 80,
        note: stillGood
          ? "It still works well as it is, so reuse beats a makeover."
          : "Gives worn materials a new purpose instead of becoming waste.",
      },
      convenience: { score: 30, note: "Needs your own time, tools and some skill." },
    },
    explanation: "Turning it into something new keeps the materials in use.",
    financialOutcome: "No direct cash return; expect a small cost for materials.",
  };
};

const scoreRent: Scorer = (i) => {
  const c = CONDITION_FACTOR[i.condition];
  const rentable = RENTABLE.includes(i.category);
  const ready = i.isWorking && c >= CONDITION_FACTOR.Good;
  const yearly = i.resaleValue * MONTHLY_RENT_RATE * 12;
  return {
    suitable: rentable && ready,
    unsuitableReason: !rentable
      ? `${i.category} are not suited to repeated temporary use.`
      : ready
        ? null
        : "Renting needs a working product in good or excellent condition.",
    factors: {
      financial: {
        score: moneyScore(yearly),
        note: `Assumes about ${Math.round(MONTHLY_RENT_RATE * 100)}% of resale value per month: roughly ${rupees(yearly)} over a year.`,
      },
      feasibility: {
        score: clamp(100 * c - 15 - (i.needsRepair ? 15 : 0) - agePenalty(i.ageYears, 2, 3, 20)),
        note: "Depends on steady local demand and the product surviving repeated use.",
      },
      environmental: { score: 75, note: "One product serves several people instead of each buying new." },
      convenience: { score: 30, note: "Needs ongoing handovers, deposits and upkeep." },
    },
    explanation: "A durable, working product can earn a little over time while you keep ownership.",
    financialOutcome: `Roughly ${rupees(i.resaleValue * MONTHLY_RENT_RATE)} per month if rented out, assuming steady demand.`,
  };
};

const SCORERS: Record<OptionId, Scorer> = {
  sell: scoreSell,
  repair: scoreRepair,
  donate: scoreDonate,
  recycle: scoreRecycle,
  upcycle: scoreUpcycle,
  rent: scoreRent,
};

export function weightedScore(factors: Record<FactorId, Factor>): number {
  let total = 0;
  for (const key of Object.keys(WEIGHTS) as FactorId[]) {
    total += factors[key].score * WEIGHTS[key];
  }
  return Math.round(total);
}

export const ASSUMPTIONS: string[] = [
  "Weights: Financial benefit 35%, Feasibility 25%, Environmental benefit 25%, Convenience 15%. These are prototype assumptions.",
  "Resale value and repair cost are the figures you entered. FutureLoop does not check them against market prices.",
  "Value after repair is assumed to rise by 5% (Excellent), 10% (Good), 50% (Fair), 80% (Poor) or 150% (Not Working) over the as-is value.",
  "Rental income assumes about 3% of resale value per month with steady demand.",
  "Environmental and convenience scores are fixed rules of thumb per option, adjusted for condition and category.",
  "Scores compare options for this product only. They are estimates, not guarantees of price, demand or acceptance.",
];

export function calculateFutureScore(input: EngineInput): FutureScoreResult {
  const options: OptionScore[] = OPTION_IDS.map((id) => {
    const partial = SCORERS[id](input);
    const factors = Object.fromEntries(
      (Object.keys(WEIGHTS) as FactorId[]).map((k) => [k, { ...partial.factors[k], score: Math.round(partial.factors[k].score) }]),
    ) as Record<FactorId, Factor>;
    return { id, label: OPTION_LABELS[id], ...partial, factors, score: weightedScore(factors) };
  }).sort((a, b) => Number(b.suitable) - Number(a.suitable) || b.score - a.score);

  const suitable = options.filter((o) => o.suitable);
  // Recycling is always suitable, so there is always a best option.
  const best = suitable[0] ?? options[0]!;
  const alternatives = suitable.slice(1);
  const runnerUp = alternatives[0];
  return {
    options,
    best,
    alternatives,
    closeCall: runnerUp !== undefined && best.score - runnerUp.score < CLOSE_CALL_POINTS,
    assumptions: ASSUMPTIONS,
  };
}

export function toEngineInput(p: EngineInput): EngineInput {
  return {
    category: p.category,
    condition: p.condition,
    ageYears: p.ageYears,
    isWorking: p.isWorking,
    needsRepair: p.needsRepair,
    repairCost: p.repairCost,
    resaleValue: p.resaleValue,
    hasWarranty: p.hasWarranty,
    hasBill: p.hasBill,
  };
}
