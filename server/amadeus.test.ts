import { describe, expect, it } from "vitest";
import { testAmadeusConnection, getAmadeusToken } from "./amadeus";

describe("Amadeus API Integration", () => {
  it("should successfully authenticate with Amadeus API", async () => {
    const isConnected = await testAmadeusConnection();
    expect(isConnected).toBe(true);
  }, 15000); // 15 second timeout for API call

  it("should return a valid access token", async () => {
    const token = await getAmadeusToken();
    expect(token).toBeDefined();
    expect(typeof token).toBe("string");
    expect(token.length).toBeGreaterThan(0);
  }, 15000);
});
