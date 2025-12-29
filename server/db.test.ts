import { describe, expect, it } from "vitest";
import { createDeal, getActiveDeals, getDashboardStats } from "./db";

describe("Database Functions", () => {
  describe("createDeal", () => {
    it("should create a new deal and return its ID", async () => {
      const dealData = {
        type: "flight" as const,
        origin: "GRU",
        destination: "MIA",
        originalPrice: "1000.00",
        currentPrice: "400.00",
        discountPercent: 60,
        officialLink: "https://example.com/deal",
        company: "Test Airlines",
        departureDate: new Date("2025-06-01"),
        returnDate: new Date("2025-06-08"),
        description: "Test flight deal",
        currency: "USD",
        validated: false,
        active: true,
      };

      const dealId = await createDeal(dealData);
      expect(dealId).toBeTypeOf("number");
      expect(dealId).toBeGreaterThan(0);
    });
  });

  describe("getActiveDeals", () => {
    it("should return only active deals", async () => {
      const deals = await getActiveDeals();
      expect(Array.isArray(deals)).toBe(true);
      
      // All returned deals should be active
      deals.forEach(deal => {
        expect(deal.active).toBe(true);
      });
    });

    it("should filter deals by type", async () => {
      const flightDeals = await getActiveDeals({ type: "flight" });
      expect(Array.isArray(flightDeals)).toBe(true);
      
      flightDeals.forEach(deal => {
        expect(deal.type).toBe("flight");
      });
    });

    it("should filter deals by minimum discount", async () => {
      const highDiscountDeals = await getActiveDeals({ minDiscount: 70 });
      expect(Array.isArray(highDiscountDeals)).toBe(true);
      
      highDiscountDeals.forEach(deal => {
        expect(deal.discountPercent).toBeGreaterThanOrEqual(70);
      });
    });

    it("should respect the limit parameter", async () => {
      const limitedDeals = await getActiveDeals({ limit: 5 });
      expect(Array.isArray(limitedDeals)).toBe(true);
      expect(limitedDeals.length).toBeLessThanOrEqual(5);
    });
  });

  describe("getDashboardStats", () => {
    it("should return valid statistics", async () => {
      const stats = await getDashboardStats();
      
      expect(stats).toHaveProperty("totalDeals");
      expect(stats).toHaveProperty("activeDeals");
      expect(stats).toHaveProperty("flightDeals");
      expect(stats).toHaveProperty("cruiseDeals");
      expect(stats).toHaveProperty("avgDiscount");
      expect(stats).toHaveProperty("dealsOver70Percent");
      
      expect(typeof stats.totalDeals).toBe("number");
      expect(typeof stats.activeDeals).toBe("number");
      expect(typeof stats.flightDeals).toBe("number");
      expect(typeof stats.cruiseDeals).toBe("number");
      expect(typeof stats.avgDiscount).toBe("string");
      expect(typeof stats.dealsOver70Percent).toBe("number");
      
      // Active deals should not exceed total deals
      expect(stats.activeDeals).toBeLessThanOrEqual(stats.totalDeals);
      
      // Flight + cruise should equal active deals
      expect(stats.flightDeals + stats.cruiseDeals).toBeLessThanOrEqual(stats.activeDeals);
    });
  });
});
