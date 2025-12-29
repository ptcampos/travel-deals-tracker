import { getPriceHistory, addPriceHistory } from "./db";

interface ValidationResult {
  isValid: boolean;
  score: number; // 0-100
  reasons: string[];
}

/**
 * Validate a deal by comparing with historical prices
 * @param dealId - The deal ID to validate
 * @param currentPrice - Current price of the deal
 * @param originalPrice - Original price of the deal
 * @param discountPercent - Claimed discount percentage
 * @param source - Source of the deal (e.g., 'amadeus', 'carnival')
 * @returns ValidationResult with validity status and confidence score
 */
export async function validateDeal(
  dealId: number,
  currentPrice: number,
  originalPrice: number,
  discountPercent: number,
  source: string
): Promise<ValidationResult> {
  const reasons: string[] = [];
  let score = 100;

  // Rule 1: Verify discount calculation
  const calculatedDiscount = Math.round(((originalPrice - currentPrice) / originalPrice) * 100);
  if (Math.abs(calculatedDiscount - discountPercent) > 2) {
    score -= 20;
    reasons.push(`Discount calculation mismatch: claimed ${discountPercent}%, actual ${calculatedDiscount}%`);
  }

  // Rule 2: Check if discount is within acceptable range (50-90%)
  if (discountPercent < 50 || discountPercent > 90) {
    score -= 30;
    reasons.push(`Discount ${discountPercent}% is outside acceptable range (50-90%)`);
  }

  // Rule 3: Verify price is reasonable (not suspiciously low)
  if (currentPrice < 100) {
    score -= 15;
    reasons.push(`Price ${currentPrice} seems suspiciously low`);
  }

  // Rule 4: Compare with historical prices
  const history = await getPriceHistory(dealId, 30);
  if (history.length > 0) {
    const avgHistoricalPrice = history.reduce((sum, h) => sum + Number(h.price), 0) / history.length;
    const priceDeviation = Math.abs(currentPrice - avgHistoricalPrice) / avgHistoricalPrice;

    // If current price deviates more than 50% from historical average, reduce score
    if (priceDeviation > 0.5) {
      score -= 15;
      reasons.push(`Price deviates ${(priceDeviation * 100).toFixed(1)}% from 30-day average`);
    }

    // If price is consistently dropping, it's more likely legitimate
    const recentPrices = history.slice(0, 5).map(h => Number(h.price));
    const isConsistentlyDropping = recentPrices.every((price, i) => i === 0 || price <= recentPrices[i - 1]);
    if (isConsistentlyDropping) {
      score += 10;
      reasons.push("Price shows consistent downward trend");
    }
  }

  // Rule 5: Validate original price is not inflated
  // If original price is more than 3x the current price, it might be inflated
  if (originalPrice > currentPrice * 3) {
    score -= 10;
    reasons.push("Original price may be artificially inflated");
  }

  // Add current price to history for future validation
  await addPriceHistory({
    dealId,
    price: currentPrice.toString(),
    source,
  });

  // Normalize score to 0-100 range
  score = Math.max(0, Math.min(100, score));

  return {
    isValid: score >= 60, // Deals with score >= 60 are considered valid
    score,
    reasons: reasons.length > 0 ? reasons : ["All validation checks passed"],
  };
}

/**
 * Validate multiple deals in batch
 */
export async function validateDeals(
  deals: Array<{
    dealId: number;
    currentPrice: number;
    originalPrice: number;
    discountPercent: number;
    source: string;
  }>
): Promise<Map<number, ValidationResult>> {
  const results = new Map<number, ValidationResult>();

  await Promise.all(
    deals.map(async (deal) => {
      const result = await validateDeal(
        deal.dealId,
        deal.currentPrice,
        deal.originalPrice,
        deal.discountPercent,
        deal.source
      );
      results.set(deal.dealId, result);
    })
  );

  return results;
}

/**
 * Check if a link is accessible and valid
 * @param url - The URL to check
 * @returns boolean indicating if the link is valid
 */
export async function validateLink(url: string): Promise<boolean> {
  try {
    // In a real implementation, this would make a HEAD request to check if the URL is accessible
    // For now, we'll do basic URL validation
    const urlPattern = /^https?:\/\/.+/;
    return urlPattern.test(url);
  } catch {
    return false;
  }
}
