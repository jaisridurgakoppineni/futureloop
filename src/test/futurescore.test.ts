import { describe, expect, it } from "vitest";

import { calculateFutureScore, WEIGHTS, weightedScore, type EngineInput } from "@/lib/engine/futurescore";
import { SAMPLE_PRODUCTS } from "@/lib/data/samples";

const base: EngineInput = {
  category: "Laptops",
  condition: "Fair",
  ageYears: 4,
  isWorking: true,
  needsRepair: true,
  repairCost: 1500,
  resaleValue: 5000,
  hasWarranty: false,
  hasBill: false,
};
const score = (input: EngineInput, id: string) => calculateFutureScore(input).options.find((o) => o.id === id)!;

describe("FutureScore engine", () => {
  it("weights financial 35%, feasibility 25%, environmental 25%, convenience 15%", () => {
    expect(WEIGHTS).toEqual({ financial: 0.35, feasibility: 0.25, environmental: 0.25, convenience: 0.15 });
    const f = (s: number) => ({ score: s, note: "" });
    expect(weightedScore({ financial: f(100), feasibility: f(0), environmental: f(0), convenience: f(0) })).toBe(35);
    expect(weightedScore({ financial: f(0), feasibility: f(100), environmental: f(100), convenience: f(100) })).toBe(65);
  });

  it("scores repair higher when repair is cheap and lower when it is expensive on a poor product", () => {
    const cheap = score({ ...base, repairCost: 500 }, "repair").score;
    const costly = score({ ...base, repairCost: 6000, condition: "Poor" }, "repair").score;
    expect(cheap).toBeGreaterThan(score(base, "repair").score);
    expect(costly).toBeLessThan(score(base, "repair").score);
  });

  it("makes a product in good condition a stronger candidate for resale and donation", () => {
    const good: EngineInput = { ...base, condition: "Good", needsRepair: false };
    const poor: EngineInput = { ...base, condition: "Poor", needsRepair: false };
    expect(score(good, "sell").score).toBeGreaterThan(score(poor, "sell").score);
    expect(score(good, "donate").suitable).toBe(true);
    expect(score(poor, "donate").suitable).toBe(false);
  });

  it("recommends recycling for a completely unusable electronic product", () => {
    const dead: EngineInput = { ...base, category: "Electronics", condition: "Not Working", isWorking: false, repairCost: 4000, resaleValue: 200, ageYears: 8 };
    expect(calculateFutureScore(dead).best.id).toBe("recycle");
  });

  it("only suggests rent for products suited to repeated temporary use", () => {
    const working: EngineInput = { ...base, condition: "Good", needsRepair: false };
    expect(score({ ...working, category: "Furniture" }, "rent").suitable).toBe(true);
    expect(score({ ...working, category: "Books" }, "rent").suitable).toBe(false);
    expect(score({ ...working, category: "Clothes" }, "rent").suitable).toBe(false);
    expect(score({ ...working, category: "Furniture", isWorking: false }, "rent").suitable).toBe(false);
  });

  it("never recommends an option marked unsuitable", () => {
    for (const p of SAMPLE_PRODUCTS) expect(calculateFutureScore(p).best.suitable).toBe(true);
  });

  it("gives the five sample products different recommendations", () => {
    const picks = Object.fromEntries(SAMPLE_PRODUCTS.map((p) => [p.name, calculateFutureScore(p).best.id]));
    expect(picks).toEqual({
      "HP Pavilion laptop": "repair",
      "Samsung smartphone": "sell",
      "Wooden study table": "sell",
      "Used textbooks": "donate",
      "Old electric iron": "recycle",
    });
  });
});
