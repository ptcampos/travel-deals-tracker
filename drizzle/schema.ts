import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, boolean, bigint } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Travel deals table - stores flight and cruise offers
 */
export const deals = mysqlTable("deals", {
  id: int("id").autoincrement().primaryKey(),
  type: mysqlEnum("type", ["flight", "cruise"]).notNull(),
  origin: varchar("origin", { length: 255 }).notNull(),
  destination: varchar("destination", { length: 255 }).notNull(),
  originalPrice: decimal("originalPrice", { precision: 10, scale: 2 }).notNull(),
  currentPrice: decimal("currentPrice", { precision: 10, scale: 2 }).notNull(),
  discountPercent: int("discountPercent").notNull(),
  officialLink: text("officialLink").notNull(),
  company: varchar("company", { length: 255 }).notNull(),
  departureDate: timestamp("departureDate").notNull(),
  returnDate: timestamp("returnDate"),
  validated: boolean("validated").default(false).notNull(),
  active: boolean("active").default(true).notNull(),
  validationScore: int("validationScore").default(0),
  description: text("description"),
  imageUrl: text("imageUrl"),
  currency: varchar("currency", { length: 10 }).default("BRL").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Deal = typeof deals.$inferSelect;
export type InsertDeal = typeof deals.$inferInsert;

/**
 * Price history table - tracks price changes for validation
 */
export const priceHistory = mysqlTable("priceHistory", {
  id: int("id").autoincrement().primaryKey(),
  dealId: int("dealId").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  source: varchar("source", { length: 100 }).notNull(), // 'amadeus', 'carnival', 'royal_caribbean', etc
  recordedAt: timestamp("recordedAt").defaultNow().notNull(),
});

export type PriceHistory = typeof priceHistory.$inferSelect;
export type InsertPriceHistory = typeof priceHistory.$inferInsert;

/**
 * Scraping/API logs table - monitors integration health
 */
export const integrationLogs = mysqlTable("integrationLogs", {
  id: int("id").autoincrement().primaryKey(),
  source: varchar("source", { length: 100 }).notNull(),
  type: mysqlEnum("type", ["api", "scraper"]).notNull(),
  status: mysqlEnum("status", ["success", "error", "warning"]).notNull(),
  message: text("message"),
  dealsFound: int("dealsFound").default(0),
  executionTime: int("executionTime"), // in milliseconds
  errorDetails: text("errorDetails"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type IntegrationLog = typeof integrationLogs.$inferSelect;
export type InsertIntegrationLog = typeof integrationLogs.$inferInsert;

/**
 * Statistics table - aggregated metrics for dashboard
 */
export const statistics = mysqlTable("statistics", {
  id: int("id").autoincrement().primaryKey(),
  date: timestamp("date").notNull(),
  totalDeals: int("totalDeals").default(0),
  activeDeals: int("activeDeals").default(0),
  flightDeals: int("flightDeals").default(0),
  cruiseDeals: int("cruiseDeals").default(0),
  avgDiscount: decimal("avgDiscount", { precision: 5, scale: 2 }),
  dealsOver70Percent: int("dealsOver70Percent").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Statistic = typeof statistics.$inferSelect;
export type InsertStatistic = typeof statistics.$inferInsert;
