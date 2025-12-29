import axios from "axios";

interface AmadeusToken {
  access_token: string;
  expires_in: number;
  token_type: string;
}

interface AmadeusFlightOffer {
  id: string;
  source: string;
  price: {
    total: string;
    currency: string;
  };
  itineraries: Array<{
    segments: Array<{
      departure: {
        iataCode: string;
        at: string;
      };
      arrival: {
        iataCode: string;
        at: string;
      };
      carrierCode: string;
      number: string;
    }>;
  }>;
}

interface FlightSearchParams {
  originLocationCode: string;
  destinationLocationCode: string;
  departureDate: string;
  returnDate?: string;
  adults: number;
  max?: number;
}

let cachedToken: { token: string; expiresAt: number } | null = null;

/**
 * Get Amadeus API access token using OAuth2 client credentials flow
 */
export async function getAmadeusToken(): Promise<string> {
  const now = Date.now();
  
  // Return cached token if still valid (with 5 minute buffer)
  if (cachedToken && cachedToken.expiresAt > now + 300000) {
    return cachedToken.token;
  }

  const apiKey = process.env.AMADEUS_API_KEY;
  const apiSecret = process.env.AMADEUS_API_SECRET;

  if (!apiKey || !apiSecret) {
    throw new Error("Amadeus API credentials not configured");
  }

  try {
    const response = await axios.post<AmadeusToken>(
      "https://test.api.amadeus.com/v1/security/oauth2/token",
      new URLSearchParams({
        grant_type: "client_credentials",
        client_id: apiKey,
        client_secret: apiSecret,
      }),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );

    const { access_token, expires_in } = response.data;
    
    cachedToken = {
      token: access_token,
      expiresAt: now + expires_in * 1000,
    };

    return access_token;
  } catch (error) {
    console.error("Failed to get Amadeus token:", error);
    throw new Error("Failed to authenticate with Amadeus API");
  }
}

/**
 * Search for flight offers using Amadeus API
 */
export async function searchFlightOffers(params: FlightSearchParams): Promise<AmadeusFlightOffer[]> {
  const token = await getAmadeusToken();

  try {
    const response = await axios.get<{ data: AmadeusFlightOffer[] }>(
      "https://test.api.amadeus.com/v2/shopping/flight-offers",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params: {
          originLocationCode: params.originLocationCode,
          destinationLocationCode: params.destinationLocationCode,
          departureDate: params.departureDate,
          returnDate: params.returnDate,
          adults: params.adults,
          max: params.max || 10,
          currencyCode: "BRL",
        },
      }
    );

    return response.data.data || [];
  } catch (error) {
    console.error("Failed to search flight offers:", error);
    throw new Error("Failed to search flights");
  }
}

/**
 * Test connection to Amadeus API
 */
export async function testAmadeusConnection(): Promise<boolean> {
  try {
    await getAmadeusToken();
    return true;
  } catch {
    return false;
  }
}
