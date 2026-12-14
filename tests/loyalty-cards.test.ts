import { describe, expect, it } from "bun:test";
import { canViewAdminArea } from "../src/lib/access-control";
import { getTodayLocalDate, loyaltyCardClasses } from "../src/lib/loyalty-cards";

describe("PayFlow Loyalty card rules", () => {
  it("sets the issue date from the current local calendar date", () => {
    expect(getTodayLocalDate(new Date(2026, 11, 14))).toBe("2026-12-14");
  });

  it("offers the supported loyalty card classes", () => {
    expect(loyaltyCardClasses).toEqual(["Classic", "Silver", "Gold", "Platinum"]);
  });

  it("keeps account, security, and platform activity views admin-only", () => {
    expect(canViewAdminArea("admin")).toBe(true);
    expect(canViewAdminArea("merchant")).toBe(false);
    expect(canViewAdminArea(null)).toBe(false);
  });
});