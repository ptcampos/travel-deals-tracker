import { eq, and, gte, lte, desc, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, deals, InsertDeal, Deal, priceHistory, InsertPriceHistory, integrationLogs, InsertIntegrationLog, statistics, InsertStatistic } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Deal management functions
export async function createDeal(deal: InsertDeal): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(deals).values(deal);
  return result[0].insertId;
}

export async function updateDeal(id: number, updates: Partial<InsertDeal>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(deals).set(updates).where(eq(deals.id, id));
}

export async function getDealById(id: number): Promise<Deal | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(deals).where(eq(deals.id, id)).limit(1);
  return result[0];
}

export async function getActiveDeals(filters?: {
  type?: "flight" | "cruise";
  minDiscount?: number;
  maxDiscount?: number;
  origin?: string;
  destination?: string;
  limit?: number;
}): Promise<Deal[]> {
  const db = await getDb();
  if (!db) return [];

  const conditions = [eq(deals.active, true)];

  if (filters?.type) {
    conditions.push(eq(deals.type, filters.type));
  }

  if (filters?.minDiscount) {
    conditions.push(gte(deals.discountPercent, filters.minDiscount));
  }

  if (filters?.maxDiscount) {
    conditions.push(lte(deals.discountPercent, filters.maxDiscount));
  }

  if (filters?.origin) {
    conditions.push(eq(deals.origin, filters.origin));
  }

  if (filters?.destination) {
    conditions.push(eq(deals.destination, filters.destination));
  }

  const result = await db
    .select()
    .from(deals)
    .where(and(...conditions))
    .orderBy(desc(deals.discountPercent))
    .limit(filters?.limit || 100);
  
  return result;
}

export async function deactivateExpiredDeals(): Promise<number> {
  const db = await getDb();
  if (!db) return 0;

  const now = new Date();
  const result = await db
    .update(deals)
    .set({ active: false })
    .where(and(eq(deals.active, true), lte(deals.departureDate, now)));

  return result[0].affectedRows;
}

// Price history functions
export async function addPriceHistory(history: InsertPriceHistory): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(priceHistory).values(history);
}

export async function getPriceHistory(dealId: number, days: number = 30): Promise<typeof priceHistory.$inferSelect[]> {
  const db = await getDb();
  if (!db) return [];

  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);

  return await db
    .select()
    .from(priceHistory)
    .where(and(eq(priceHistory.dealId, dealId), gte(priceHistory.recordedAt, cutoffDate)))
    .orderBy(desc(priceHistory.recordedAt));
}

// Integration logs functions
export async function logIntegration(log: InsertIntegrationLog): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(integrationLogs).values(log);
}

export async function getRecentLogs(limit: number = 50): Promise<typeof integrationLogs.$inferSelect[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(integrationLogs).orderBy(desc(integrationLogs.createdAt)).limit(limit);
}

export async function getLogsBySource(source: string, limit: number = 20): Promise<typeof integrationLogs.$inferSelect[]> {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(integrationLogs)
    .where(eq(integrationLogs.source, source))
    .orderBy(desc(integrationLogs.createdAt))
    .limit(limit);
}

// Statistics functions
export async function saveStatistics(stats: InsertStatistic): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(statistics).values(stats);
}

export async function getLatestStatistics(): Promise<typeof statistics.$inferSelect | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(statistics).orderBy(desc(statistics.createdAt)).limit(1);
  return result[0];
}

export async function getDashboardStats(): Promise<{
  totalDeals: number;
  activeDeals: number;
  flightDeals: number;
  cruiseDeals: number;
  avgDiscount: string;
  dealsOver70Percent: number;
}> {
  const db = await getDb();
  if (!db) {
    return {
      totalDeals: 0,
      activeDeals: 0,
      flightDeals: 0,
      cruiseDeals: 0,
      avgDiscount: "0",
      dealsOver70Percent: 0,
    };
  }

  const [stats] = await db
    .select({
      totalDeals: sql<number>`COUNT(*)`,
      activeDeals: sql<number>`SUM(CASE WHEN active = 1 THEN 1 ELSE 0 END)`,
      flightDeals: sql<number>`SUM(CASE WHEN type = 'flight' AND active = 1 THEN 1 ELSE 0 END)`,
      cruiseDeals: sql<number>`SUM(CASE WHEN type = 'cruise' AND active = 1 THEN 1 ELSE 0 END)`,
      avgDiscount: sql<string>`AVG(CASE WHEN active = 1 THEN discountPercent ELSE NULL END)`,
      dealsOver70Percent: sql<number>`SUM(CASE WHEN active = 1 AND discountPercent >= 70 THEN 1 ELSE 0 END)`,
    })
    .from(deals);

  return {
    totalDeals: Number(stats?.totalDeals || 0),
    activeDeals: Number(stats?.activeDeals || 0),
    flightDeals: Number(stats?.flightDeals || 0),
    cruiseDeals: Number(stats?.cruiseDeals || 0),
    avgDiscount: Number(stats?.avgDiscount || 0).toFixed(2),
    dealsOver70Percent: Number(stats?.dealsOver70Percent || 0),
  };
}
