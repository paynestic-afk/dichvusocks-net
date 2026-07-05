import {
  pgTable,
  text,
  timestamp,
  boolean,
  serial,
  integer,
  numeric,
} from "drizzle-orm/pg-core"

// --- Better Auth required tables -------------------------------------------
// Column names are camelCase to match Better Auth's defaults. Do not rename.

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("emailVerified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expiresAt").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
  ipAddress: text("ipAddress"),
  userAgent: text("userAgent"),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
})

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("accountId").notNull(),
  providerId: text("providerId").notNull(),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("accessToken"),
  refreshToken: text("refreshToken"),
  idToken: text("idToken"),
  accessTokenExpiresAt: timestamp("accessTokenExpiresAt"),
  refreshTokenExpiresAt: timestamp("refreshTokenExpiresAt"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow(),
})

// --- App tables ------------------------------------------------------------

// Wallet balance + credits live on a per-user account row.
export const accountBalance = pgTable("account_balance", {
  userId: text("userId").primaryKey(),
  balance: numeric("balance", { precision: 12, scale: 2 })
    .notNull()
    .default("0"),
  credits: integer("credits").notNull().default(0),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

// Product catalog: SOCKS5 plans (daily + credit categories).
export const plans = pgTable("plans", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  category: text("category").notNull(), // "daily" | "credit"
  name: text("name").notNull(),
  dailyLimit: text("dailyLimit").notNull(),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  durationDays: integer("durationDays"), // null = unlimited (credit plans)
  credits: integer("credits"), // for credit plans
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sortOrder").notNull().default(0),
})

// Orders placed by users.
export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  userId: text("userId").notNull(),
  planId: integer("planId").notNull(),
  planName: text("planName").notNull(),
  category: text("category").notNull(),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  status: text("status").notNull().default("active"), // active | expired | cancelled
  paymentMethod: text("paymentMethod").notNull().default("balance"),
  expiresAt: timestamp("expiresAt"), // null for credit plans
  createdAt: timestamp("createdAt").notNull().defaultNow(),
})

// SOCKS5 proxies assigned to a user (from an order).
export const socks = pgTable("socks", {
  id: serial("id").primaryKey(),
  userId: text("userId").notNull(),
  orderId: integer("orderId").notNull(),
  ip: text("ip").notNull(),
  port: integer("port").notNull(),
  country: text("country").notNull(),
  countryCode: text("countryCode").notNull(),
  region: text("region"),
  city: text("city"),
  status: text("status").notNull().default("live"), // live | dead
  checkedAt: timestamp("checkedAt").notNull().defaultNow(),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
})

// API keys for programmatic access.
export const apiKeys = pgTable("api_keys", {
  id: serial("id").primaryKey(),
  userId: text("userId").notNull(),
  name: text("name").notNull(),
  key: text("key").notNull().unique(),
  lastUsedAt: timestamp("lastUsedAt"),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
})
