import { describe, expect, it } from "vitest";
import { monthlyPrice, daysUntil } from "./subscriptions";
import type { Subscription } from "./subscriptions";
const subscription: Subscription = {
  id: "test",
  name: "Test",
  category: "Logiciels",
  price: 12,
  currency: "EUR",
  frequency: "monthly",
  renewal: "2026-12-12",
  description: "",
  created: "2026-12-10",
};
describe("Subscription billing", () => {
  it("keeps monthly prices unchanged", () => expect(monthlyPrice(subscription)).toBe(12));
  it("normalizes yearly payments to twelve months", () =>
    expect(monthlyPrice({ ...subscription, price: 120, frequency: "yearly" })).toBe(10));
  it("normalizes weekly payments using 52 weeks", () =>
    expect(monthlyPrice({ ...subscription, price: 3, frequency: "weekly" })).toBe(13));
  it("normalizes quarterly payments to three months", () =>
    expect(monthlyPrice({ ...subscription, price: 30, frequency: "quarterly" })).toBe(10));
  it("calculates remaining calendar days", () =>
    expect(daysUntil("2026-12-12", new Date(2026, 11, 10, 17))).toBe(2));
});
