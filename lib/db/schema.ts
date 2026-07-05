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

// Product catalog: SOCKS5 plans (daily/unlimited + list/credit categories).
export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(), // "daily" | "list"
  description: text("description"),
  durationDays: integer("durationDays"), // null for list plans
  socksLimit: integer("socksLimit"), // null for unlimited plans
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  isUnlimited: boolean("isUnlimited").notNull().default(false),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sortOrder").notNull().default(0),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
})

// Orders placed by users.
export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  userId: text("userId").notNull(),
  productId: integer("productId").notNull(),
  productName: text("productName").notNull(),
  category: text("category").notNull(),
  amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
  status: text("status").notNull().default("active"), // active | expired | cancelled
  expiresAt: timestamp("expiresAt"), // null for list plans
  createdAt: timestamp("createdAt").notNull().defaultNow(),
})

// SOCKS5 proxies (catalog inventory + user-assigned via orderId).
export const socks = pgTable("socks", {
  id: serial("id").primaryKey(),
  orderId: integer("orderId").notNull(),
  userId: text("userId").notNull(), // "catalog" for unassigned inventory
  ip: text("ip").notNull(),
  port: integer("port").notNull(),
  country: text("country"),
  region: text("region"),
  city: text("city"),
  status: text("status").notNull().default("live"), // live | dead
  checkedAt: timestamp("checkedAt"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
})

// API keys for programmatic access.
export const apiKeys = pgTable("api_keys", {
  id: serial("id").primaryKey(),
  userId: text("userId").notNull(),
  apiKey: text("apiKey").notNull().unique(),
  label: text("label"),
  active: boolean("active").notNull().default(true),
  lastUsedAt: timestamp("lastUsedAt"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
})

// Per-user wallet balance.
export const wallet = pgTable("wallet", {
  userId: text("userId").primaryKey(),
  balance: numeric("balance", { precision: 10, scale: 2 })
    .notNull()
    .default("0"),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})
