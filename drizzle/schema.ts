import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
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
 * Students table - stores information about the 31 students
 */
export const students = mysqlTable("students", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  studentNumber: varchar("studentNumber", { length: 50 }).notNull().unique(),
  password: varchar("password", { length: 100 }).default("123456").notNull(),
  currentPoints: int("currentPoints").default(0).notNull(),
  totalEarned: int("totalEarned").default(0).notNull(),
  totalSpent: int("totalSpent").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Student = typeof students.$inferSelect;
export type InsertStudent = typeof students.$inferInsert;

/**
 * Point records table - tracks all point changes (add/subtract)
 */
export const pointRecords = mysqlTable("pointRecords", {
  id: int("id").autoincrement().primaryKey(),
  studentId: int("studentId").notNull(),
  points: int("points").notNull(), // positive for add, negative for subtract
  reason: text("reason"),
  operatorId: int("operatorId").notNull(), // user who made the change
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PointRecord = typeof pointRecords.$inferSelect;
export type InsertPointRecord = typeof pointRecords.$inferInsert;

/**
 * Lottery records table - tracks lottery draws
 */
export const lotteryRecords = mysqlTable("lotteryRecords", {
  id: int("id").autoincrement().primaryKey(),
  studentId: int("studentId").notNull(),
  pointsSpent: int("pointsSpent").notNull(),
  prize: varchar("prize", { length: 200 }),
  operatorId: int("operatorId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type LotteryRecord = typeof lotteryRecords.$inferSelect;
export type InsertLotteryRecord = typeof lotteryRecords.$inferInsert;

/**
 * Student modification history table - tracks name and password changes
 */
export const studentModificationHistory = mysqlTable("studentModificationHistory", {
  id: int("id").autoincrement().primaryKey(),
  studentId: int("studentId").notNull(),
  modificationType: mysqlEnum("modificationType", ["name", "password"]).notNull(),
  oldValue: varchar("oldValue", { length: 200 }),
  newValue: varchar("newValue", { length: 200 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type StudentModificationHistory = typeof studentModificationHistory.$inferSelect;
export type InsertStudentModificationHistory = typeof studentModificationHistory.$inferInsert;
