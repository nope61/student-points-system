import { mysqlTable, mysqlSchema, AnyMySqlColumn, int, varchar, mysqlEnum, timestamp, text, index } from "drizzle-orm/mysql-core"
import { sql } from "drizzle-orm"

export const announcements = mysqlTable("announcements", {
	id: int().autoincrement().primaryKey().notNull(),
	studentId: int().notNull(),
	studentName: varchar({ length: 100 }).notNull(),
	badgeId: int().notNull(),
	badgeName: varchar({ length: 100 }).notNull(),
	badgeRarity: mysqlEnum(['COMMON','UNCOMMON','RARE','EPIC','LEGENDARY','MYTHICAL','ONE_ABOVE_ALL']).notNull(),
	badgeQuality: mysqlEnum(['STANDARD','GOLD','RAINBOW','ASTRAL']).default('STANDARD').notNull(),
	keyType: mysqlEnum(['BRONZE','SILVER','GOLD']).notNull(),
	keyQuality: mysqlEnum(['STANDARD','GOLD','ASTRAL','RAINBOW']).default('STANDARD').notNull(),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
});

export const badges = mysqlTable("badges", {
	id: int().autoincrement().notNull(),
	name: varchar({ length: 100 }).notNull(),
	description: text(),
	badgeRarity: mysqlEnum(['COMMON','UNCOMMON','RARE','EPIC','LEGENDARY','MYTHICAL','ONE_ABOVE_ALL']).notNull(),
	imageUrl: varchar({ length: 500 }),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	series: varchar({ length: 50 }),
	badgeCode: varchar({ length: 20 }),
	flavorText: text(),
});

export const gachaHistory = mysqlTable("gachaHistory", {
	id: int().autoincrement().notNull(),
	studentId: int().notNull(),
	keyType: mysqlEnum(['BRONZE','SILVER','GOLD']).notNull(),
	badgeId: int().notNull(),
	badgeRarity: mysqlEnum(['COMMON','UNCOMMON','RARE','EPIC','LEGENDARY','MYTHICAL','ONE_ABOVE_ALL']).notNull(),
	pullCount: int().default(1).notNull(),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	keyQuality: mysqlEnum(['STANDARD','GOLD','ASTRAL','RAINBOW']).default('STANDARD').notNull(),
});

export const lotteryRecords = mysqlTable("lotteryRecords", {
	id: int().autoincrement().notNull(),
	studentId: int().notNull(),
	pointsSpent: int().notNull(),
	prize: varchar({ length: 200 }),
	operatorId: int().notNull(),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
});

export const pityCounter = mysqlTable("pityCounter", {
	id: int().autoincrement().notNull(),
	studentId: int().notNull(),
	keyType: mysqlEnum(['BRONZE','SILVER','GOLD']).notNull(),
	pullsSinceLastLegendary: int().default(0).notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
});

export const pointRecords = mysqlTable("pointRecords", {
	id: int().autoincrement().notNull(),
	studentId: int().notNull(),
	points: int().notNull(),
	reason: text(),
	operatorId: int().notNull(),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
});

export const studentBadges = mysqlTable("studentBadges", {
	id: int().autoincrement().notNull(),
	studentId: int().notNull(),
	badgeId: int().notNull(),
	quantity: int().default(1).notNull(),
	obtainedAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	badgeQuality: mysqlEnum(['STANDARD','GOLD','RAINBOW','ASTRAL']).default('STANDARD').notNull(),
});

export const studentFragments = mysqlTable("studentFragments", {
	id: int().autoincrement().notNull(),
	studentId: int().notNull(),
	fragmentCount: int().default(0).notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("studentFragments_studentId_unique").on(table.studentId),
]);

export const studentKeys = mysqlTable("studentKeys", {
	id: int().autoincrement().notNull(),
	studentId: int().notNull(),
	keyType: mysqlEnum(['BRONZE','SILVER','GOLD']).notNull(),
	quantity: int().default(0).notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
	keyQuality: mysqlEnum(['STANDARD','GOLD','ASTRAL','RAINBOW']).default('STANDARD').notNull(),
});

export const studentModificationHistory = mysqlTable("studentModificationHistory", {
	id: int().autoincrement().notNull(),
	studentId: int().notNull(),
	modificationType: mysqlEnum(['name','password']).notNull(),
	oldValue: varchar({ length: 200 }),
	newValue: varchar({ length: 200 }),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
});

export const students = mysqlTable("students", {
	id: int().autoincrement().notNull(),
	name: varchar({ length: 100 }).notNull(),
	studentNumber: varchar({ length: 50 }).notNull(),
	currentPoints: int().default(0).notNull(),
	totalEarned: int().default(0).notNull(),
	totalSpent: int().default(0).notNull(),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
	password: varchar({ length: 100 }).default('123456').notNull(),
	goldenTalismans: int().default(0).notNull(),
	rainbowStones: int().default(0).notNull(),
},
(table) => [
	index("students_studentNumber_unique").on(table.studentNumber),
]);

export const rewards = mysqlTable("rewards", {
	id: int().autoincrement().notNull(),
	name: varchar({ length: 100 }).notNull(),
	description: text(),
	goldenTalismansCost: int().default(0).notNull(),
	rainbowStonesCost: int().default(0).notNull(),
	stock: int().default(0).notNull(),
	tier: int().notNull(),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
	imageUrl: varchar({ length: 500 }),
	isActive: int().default(1).notNull(),
	category: varchar({ length: 50 }),
});

export const rewardRedemptions = mysqlTable("rewardRedemptions", {
	id: int().autoincrement().notNull(),
	studentId: int().notNull(),
	rewardId: int().notNull(),
	status: mysqlEnum(['PENDING','APPROVED','REJECTED']).default('PENDING').notNull(),
	keysSpent: int().notNull(),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
	notes: text(),
});

export const users = mysqlTable("users", {
	id: int().autoincrement().notNull(),
	openId: varchar({ length: 64 }).notNull(),
	name: text(),
	email: varchar({ length: 320 }),
	loginMethod: varchar({ length: 64 }),
	role: mysqlEnum(['user','admin']).default('user').notNull(),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
	lastSignedIn: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
},
(table) => [
	index("users_openId_unique").on(table.openId),
]);

// Export types for insert operations
export type InsertAnnouncement = typeof announcements.$inferInsert;
export type InsertStudentBadge = typeof studentBadges.$inferInsert;
export type InsertStudentKey = typeof studentKeys.$inferInsert;
export type InsertGachaHistory = typeof gachaHistory.$inferInsert;
export type InsertBadge = typeof badges.$inferInsert;
export type InsertStudentModificationHistory = typeof studentModificationHistory.$inferInsert;
export type InsertPointRecord = typeof pointRecords.$inferInsert;
export type InsertLotteryRecord = typeof lotteryRecords.$inferInsert;
export type InsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertStudent = typeof students.$inferInsert;
export type InsertReward = typeof rewards.$inferInsert;
export type Reward = typeof rewards.$inferSelect;
export type InsertRewardRedemption = typeof rewardRedemptions.$inferInsert;
export type RewardRedemption = typeof rewardRedemptions.$inferSelect;
