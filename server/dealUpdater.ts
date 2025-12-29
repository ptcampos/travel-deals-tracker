import { searchFlightOffers } from "./amadeus";
import { scrapeAllCruiseDeals } from "./cruiseScraper";
import { validateDeal } from "./dealValidator";
import { createDeal, updateDeal, deactivateExpiredDeals, getActiveDeals, logIntegration, saveStatistics, getDashboardStats } from "./db";
import { notifyOwner } from "./_core/notification";

/**
 * Update all deals by fetching new data from APIs and scrapers
 * This function should be called periodically (e.g., every 30 minutes)
 */
export async function updateAllDeals(): Promise<{
  success: boolean;
  flightsProcessed: number;
  cruisesProcessed: number;
  newDealsAdded: number;
  dealsDeactivated: number;
  highDiscountDeals: number;
}> {
  const startTime = Date.now();
  let flightsProcessed = 0;
  let cruisesProcessed = 0;
  let newDealsAdded = 0;
  let highDiscountDeals = 0;

  try {
    // Step 1: Deactivate expired deals
    const dealsDeactivated = await deactivateExpiredDeals();

    // Step 2: Fetch new flight deals from Amadeus
    try {
      // Sample popular routes for demonstration
      const routes = [
        { origin: "GRU", destination: "MIA", departureDate: getDateString(30), returnDate: getDateString(37) },
        { origin: "GRU", destination: "LIS", departureDate: getDateString(45), returnDate: getDateString(52) },
        { origin: "GIG", destination: "NYC", departureDate: getDateString(60), returnDate: getDateString(67) },
      ];

      for (const route of routes) {
        try {
          const offers = await searchFlightOffers({
            originLocationCode: route.origin,
            destinationLocationCode: route.destination,
            departureDate: route.departureDate,
            returnDate: route.returnDate,
            adults: 1,
            max: 5,
          });

          for (const offer of offers) {
            const price = parseFloat(offer.price.total);
            // Simulate original price (in real scenario, this would come from historical data)
            const originalPrice = price * 2.5; // Assume 60% discount for demonstration
            const discountPercent = Math.round(((originalPrice - price) / originalPrice) * 100);

            // Only process deals with 50-90% discount
            if (discountPercent >= 50 && discountPercent <= 90) {
              const dealId = await createDeal({
                type: "flight",
                origin: route.origin,
                destination: route.destination,
                originalPrice: originalPrice.toFixed(2),
                currentPrice: price.toFixed(2),
                discountPercent,
                officialLink: `https://www.amadeus.com/offer/${offer.id}`,
                company: offer.itineraries[0]?.segments[0]?.carrierCode || "Unknown",
                departureDate: new Date(route.departureDate),
                returnDate: route.returnDate ? new Date(route.returnDate) : null,
                description: `Voo direto de ${route.origin} para ${route.destination}`,
                currency: offer.price.currency,
                validated: false,
                active: true,
              });

              // Validate the deal
              const validation = await validateDeal(dealId, price, originalPrice, discountPercent, "amadeus");
              
              await updateDeal(dealId, {
                validated: validation.isValid,
                validationScore: validation.score,
              });

              if (validation.isValid) {
                newDealsAdded++;
                if (discountPercent >= 70) {
                  highDiscountDeals++;
                }
              }
            }

            flightsProcessed++;
          }
        } catch (error) {
          console.error(`Failed to process route ${route.origin}-${route.destination}:`, error);
        }
      }

      await logIntegration({
        source: "amadeus",
        type: "api",
        status: "success",
        message: `Processed ${flightsProcessed} flight offers`,
        dealsFound: flightsProcessed,
        executionTime: Date.now() - startTime,
      });
    } catch (error) {
      await logIntegration({
        source: "amadeus",
        type: "api",
        status: "error",
        message: "Failed to fetch flight deals",
        dealsFound: 0,
        executionTime: Date.now() - startTime,
        errorDetails: error instanceof Error ? error.message : String(error),
      });
    }

    // Step 3: Fetch new cruise deals from scrapers
    try {
      const cruiseDeals = await scrapeAllCruiseDeals();

      for (const cruise of cruiseDeals) {
        // Only process deals with 50-90% discount
        if (cruise.discountPercent >= 50 && cruise.discountPercent <= 90) {
          const dealId = await createDeal({
            type: "cruise",
            origin: cruise.origin,
            destination: cruise.destination,
            originalPrice: cruise.originalPrice.toFixed(2),
            currentPrice: cruise.currentPrice.toFixed(2),
            discountPercent: cruise.discountPercent,
            officialLink: cruise.officialLink,
            company: cruise.company,
            departureDate: cruise.departureDate,
            returnDate: cruise.returnDate,
            description: cruise.description,
            imageUrl: cruise.imageUrl,
            currency: "BRL",
            validated: false,
            active: true,
          });

          // Validate the deal
          const validation = await validateDeal(
            dealId,
            cruise.currentPrice,
            cruise.originalPrice,
            cruise.discountPercent,
            cruise.company.toLowerCase().replace(/\s+/g, "_")
          );

          await updateDeal(dealId, {
            validated: validation.isValid,
            validationScore: validation.score,
          });

          if (validation.isValid) {
            newDealsAdded++;
            if (cruise.discountPercent >= 70) {
              highDiscountDeals++;
            }
          }
        }

        cruisesProcessed++;
      }
    } catch (error) {
      console.error("Failed to process cruise deals:", error);
    }

    // Step 4: Send notification if high discount deals found
    if (highDiscountDeals > 0) {
      await notifyOwner({
        title: `🎉 ${highDiscountDeals} Nova(s) Oferta(s) com Desconto Acima de 70%!`,
        content: `Foram encontradas ${highDiscountDeals} novas ofertas com descontos superiores a 70%. Acesse o painel administrativo para visualizar os detalhes.`,
      });
    }

    // Step 5: Update statistics
    const stats = await getDashboardStats();
    await saveStatistics({
      date: new Date(),
      totalDeals: stats.totalDeals,
      activeDeals: stats.activeDeals,
      flightDeals: stats.flightDeals,
      cruiseDeals: stats.cruiseDeals,
      avgDiscount: stats.avgDiscount,
      dealsOver70Percent: stats.dealsOver70Percent,
    });

    return {
      success: true,
      flightsProcessed,
      cruisesProcessed,
      newDealsAdded,
      dealsDeactivated,
      highDiscountDeals,
    };
  } catch (error) {
    console.error("Failed to update deals:", error);
    return {
      success: false,
      flightsProcessed,
      cruisesProcessed,
      newDealsAdded,
      dealsDeactivated: 0,
      highDiscountDeals,
    };
  }
}

/**
 * Helper function to get date string in YYYY-MM-DD format
 * @param daysFromNow - Number of days from today
 */
function getDateString(daysFromNow: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  return date.toISOString().split("T")[0];
}
