import { describe, expect, it, beforeEach } from "vitest";
import { validateDeal, validateLink } from "./dealValidator";
import { createDeal } from "./db";

describe("Deal Validator", () => {
  let testDealId: number;

  beforeEach(async () => {
    // Create a test deal for validation
    testDealId = await createDeal({
      type: "flight",
      origin: "GRU",
      destination: "LIS",
      originalPrice: "2000.00",
      currentPrice: "800.00",
      discountPercent: 60,
      officialLink: "https://example.com/deal",
      company: "Test Airlines",
      departureDate: new Date("2025-07-01"),
      returnDate: new Date("2025-07-08"),
      description: "Test deal for validation",
      currency: "USD",
      validated: false,
      active: true,
    });
  });

  describe("validateDeal", () => {
    it("should validate a legitimate deal with correct discount", async () => {
      const result = await validateDeal(testDealId, 800, 2000, 60, "test");
      
      expect(result).toHaveProperty("isValid");
      expect(result).toHaveProperty("score");
      expect(result).toHaveProperty("reasons");
      
      expect(typeof result.isValid).toBe("boolean");
      expect(typeof result.score).toBe("number");
      expect(Array.isArray(result.reasons)).toBe(true);
      
      expect(result.score).toBeGreaterThanOrEqual(0);
      expect(result.score).toBeLessThanOrEqual(100);
    });

    it("should reject deals with incorrect discount calculation", async () => {
      const result = await validateDeal(testDealId, 800, 2000, 90, "test"); // Claiming 90% but actual is 60%
      
      expect(result.score).toBeLessThan(100);
      expect(result.reasons.some(r => r.includes("Discount calculation mismatch"))).toBe(true);
    });

    it("should reject deals with discount outside 50-90% range", async () => {
      const result = await validateDeal(testDealId, 1600, 2000, 20, "test"); // Only 20% discount
      
      expect(result.score).toBeLessThan(100);
      expect(result.reasons.some(r => r.includes("outside acceptable range"))).toBe(true);
    });

    it("should flag suspiciously low prices", async () => {
      const result = await validateDeal(testDealId, 50, 200, 75, "test"); // Price is only $50
      
      expect(result.score).toBeLessThan(100);
      expect(result.reasons.some(r => r.includes("suspiciously low"))).toBe(true);
    });

    it("should flag potentially inflated original prices", async () => {
      const result = await validateDeal(testDealId, 500, 5000, 90, "test"); // Original price is 10x current
      
      expect(result.score).toBeLessThan(100);
      expect(result.reasons.some(r => r.includes("artificially inflated"))).toBe(true);
    });

    it("should consider deals with score >= 60 as valid", async () => {
      const result = await validateDeal(testDealId, 800, 2000, 60, "test");
      
      if (result.score >= 60) {
        expect(result.isValid).toBe(true);
      } else {
        expect(result.isValid).toBe(false);
      }
    });
  });

  describe("validateLink", () => {
    it("should validate a proper HTTPS URL", async () => {
      const result = await validateLink("https://www.example.com/deal");
      expect(result).toBe(true);
    });

    it("should validate a proper HTTP URL", async () => {
      const result = await validateLink("http://www.example.com/deal");
      expect(result).toBe(true);
    });

    it("should reject invalid URLs", async () => {
      const result = await validateLink("not-a-url");
      expect(result).toBe(false);
    });

    it("should reject empty strings", async () => {
      const result = await validateLink("");
      expect(result).toBe(false);
    });
  });
});
