import { eq, desc, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, students, pointRecords, lotteryRecords, studentModificationHistory, badges, studentBadges, studentKeys, studentFragments, gachaHistory, pityCounter, announcements, InsertStudent, InsertPointRecord, InsertLotteryRecord, InsertStudentModificationHistory, InsertBadge, InsertStudentBadge, InsertStudentKey, InsertGachaHistory, InsertAnnouncement } from "../drizzle/schema";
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
      values.lastSignedIn = new Date().toISOString();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date().toISOString();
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

// Student queries
export async function getAllStudents() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(students).orderBy(students.studentNumber);
}

export async function getStudentById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(students).where(eq(students.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createStudent(student: InsertStudent) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(students).values(student);
  return result;
}

export async function updateStudentPoints(id: number, points: number, totalEarned: number, totalSpent: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(students)
    .set({ 
      currentPoints: points,
      totalEarned,
      totalSpent,
    })
    .where(eq(students.id, id));
}

// Point record queries
export async function createPointRecord(record: InsertPointRecord) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(pointRecords).values(record);
}

export async function getPointRecordsByStudent(studentId: number, limit = 50) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(pointRecords)
    .where(eq(pointRecords.studentId, studentId))
    .orderBy(desc(pointRecords.createdAt))
    .limit(limit);
}

export async function getAllPointRecords(limit = 100) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(pointRecords)
    .orderBy(desc(pointRecords.createdAt))
    .limit(limit);
}

// Lottery record queries
export async function createLotteryRecord(record: InsertLotteryRecord) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(lotteryRecords).values(record);
}

export async function getLotteryRecordsByStudent(studentId: number, limit = 50) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(lotteryRecords)
    .where(eq(lotteryRecords.studentId, studentId))
    .orderBy(desc(lotteryRecords.createdAt))
    .limit(limit);
}

export async function getAllLotteryRecords(limit = 100) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(lotteryRecords)
    .orderBy(desc(lotteryRecords.createdAt))
    .limit(limit);
}

// Student authentication
export async function getStudentByNumber(studentNumber: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(students).where(eq(students.studentNumber, studentNumber)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateStudentName(id: number, name: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // 獲取舊名字以記錄歷史
  const student = await getStudentById(id);
  if (student) {
    await db.insert(studentModificationHistory).values({
      studentId: id,
      modificationType: "name",
      oldValue: student.name,
      newValue: name,
    });
  }
  
  await db.update(students)
    .set({ name })
    .where(eq(students.id, id));
}

export async function updateStudentPassword(id: number, password: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // 獲取舊密碼以記錄歷史
  const student = await getStudentById(id);
  if (student) {
    await db.insert(studentModificationHistory).values({
      studentId: id,
      modificationType: "password",
      oldValue: student.password,
      newValue: password,
    });
  }
  
  await db.update(students)
    .set({ password })
    .where(eq(students.id, id));
}

// Student modification history queries
export async function getAllModificationHistory(limit = 100) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(studentModificationHistory)
    .orderBy(desc(studentModificationHistory.createdAt))
    .limit(limit);
}

export async function getModificationHistoryByStudent(studentId: number, limit = 50) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(studentModificationHistory)
    .where(eq(studentModificationHistory.studentId, studentId))
    .orderBy(desc(studentModificationHistory.createdAt))
    .limit(limit);
}

// ==================== Gacha System Functions ====================

// Badge queries
export async function getAllBadges() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(badges).orderBy(badges.id);
}

export async function getBadgeById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(badges).where(eq(badges.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getBadgesByRarity(rarity: "COMMON" | "UNCOMMON" | "RARE" | "EPIC" | "LEGENDARY" | "MYTHICAL" | "ONE_ABOVE_ALL") {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(badges).where(eq(badges.badgeRarity, rarity));
}

// Student keys queries
export async function getStudentKeys(studentId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(studentKeys).where(eq(studentKeys.studentId, studentId));
}

export async function getStudentKeyByType(studentId: number, keyType: "BRONZE" | "SILVER" | "GOLD") {
  const db = await getDb();
  if (!db) return undefined;
  const { and } = await import("drizzle-orm");
  const result = await db.select().from(studentKeys)
    .where(and(
      eq(studentKeys.studentId, studentId),
      eq(studentKeys.keyType, keyType)
    ))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateStudentKeyQuantity(studentId: number, keyType: "BRONZE" | "SILVER" | "GOLD", quantity: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await getStudentKeyByType(studentId, keyType);
  if (existing) {
    await db.update(studentKeys)
      .set({ quantity })
      .where(eq(studentKeys.id, existing.id));
  } else {
    await db.insert(studentKeys).values({
      studentId,
      keyType: keyType as any,
      quantity,
    });
  }
}

export async function getStudentKeyByTypeAndQuality(
  studentId: number,
  keyType: "BRONZE" | "SILVER" | "GOLD",
  quality: "STANDARD" | "GOLD" | "ASTRAL" | "RAINBOW"
) {
  const db = await getDb();
  if (!db) return undefined;
  const { and } = await import("drizzle-orm");
  const result = await db.select().from(studentKeys)
    .where(and(
      eq(studentKeys.studentId, studentId),
      eq(studentKeys.keyType, keyType),
      eq(studentKeys.keyQuality, quality)
    ))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateStudentKeyQuantityByQuality(
  studentId: number,
  keyType: "BRONZE" | "SILVER" | "GOLD",
  quality: "STANDARD" | "GOLD" | "ASTRAL" | "RAINBOW",
  quantity: number
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await getStudentKeyByTypeAndQuality(studentId, keyType, quality);
  if (existing) {
    await db.update(studentKeys)
      .set({ quantity })
      .where(eq(studentKeys.id, existing.id));
  } else {
    await db.insert(studentKeys).values({
      studentId,
      keyType: keyType as any,
      keyQuality: quality as any,
      quantity,
    });
  }
}

export async function addStudentKey(
  studentId: number,
  keyType: "BRONZE" | "SILVER" | "GOLD",
  quality: "STANDARD" | "GOLD" | "ASTRAL" | "RAINBOW"
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await getStudentKeyByTypeAndQuality(studentId, keyType, quality);
  if (existing) {
    await db.update(studentKeys)
      .set({ quantity: existing.quantity + 1 })
      .where(eq(studentKeys.id, existing.id));
  } else {
    await db.insert(studentKeys).values({
      studentId,
      keyType: keyType as any,
      keyQuality: quality as any,
      quantity: 1,
    });
  }
}

// Student badges queries
export async function getStudentBadges(studentId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db.select({
    id: studentBadges.id,
    badgeId: studentBadges.badgeId,
    quality: studentBadges.badgeQuality,
    quantity: studentBadges.quantity,
    obtainedAt: studentBadges.obtainedAt,
    badgeName: badges.name,
    badgeDescription: badges.description,
    badgeRarity: badges.badgeRarity,
    badgeImageUrl: badges.imageUrl,
  })
  .from(studentBadges)
  .leftJoin(badges, eq(studentBadges.badgeId, badges.id))
  .where(eq(studentBadges.studentId, studentId))
  .orderBy(desc(studentBadges.obtainedAt));
  
  return result;
}

export async function addStudentBadge(studentId: number, badgeId: number, quality: "STANDARD" | "GOLD" | "RAINBOW" | "ASTRAL" = "STANDARD") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Check if student already has this badge with the same quality
  const { and } = await import("drizzle-orm");
  const existing = await db.select().from(studentBadges)
    .where(and(
      eq(studentBadges.studentId, studentId),
      eq(studentBadges.badgeId, badgeId),
      eq(studentBadges.badgeQuality, quality)
    ))
    .limit(1);
  
  if (existing.length > 0) {
    // Increment quantity
    await db.update(studentBadges)
      .set({ quantity: existing[0].quantity + 1 })
      .where(eq(studentBadges.id, existing[0].id));
  } else {
    // Add new badge with quality
    await db.insert(studentBadges).values({
      studentId,
      badgeId,
      badgeQuality: quality,
      quantity: 1,
    });
  }
}

// Get student badge by quality
export async function getStudentBadgeByQuality(studentId: number, badgeId: number, quality: "STANDARD" | "GOLD" | "RAINBOW" | "ASTRAL") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const { and } = await import("drizzle-orm");
  const result = await db.select().from(studentBadges)
    .where(and(
      eq(studentBadges.studentId, studentId),
      eq(studentBadges.badgeId, badgeId),
      eq(studentBadges.badgeQuality, quality)
    ))
    .limit(1);
  
  return result.length > 0 ? result[0] : null;
}

// Update student badge quantity
export async function updateStudentBadgeQuantity(studentId: number, badgeId: number, quality: "STANDARD" | "GOLD" | "RAINBOW" | "ASTRAL", newQuantity: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const { and } = await import("drizzle-orm");
  
  if (newQuantity <= 0) {
    // Delete the badge if quantity is 0 or less
    await db.delete(studentBadges)
      .where(and(
        eq(studentBadges.studentId, studentId),
        eq(studentBadges.badgeId, badgeId),
        eq(studentBadges.badgeQuality, quality)
      ));
  } else {
    // Update quantity
    await db.update(studentBadges)
      .set({ quantity: newQuantity })
      .where(and(
        eq(studentBadges.studentId, studentId),
        eq(studentBadges.badgeId, badgeId),
        eq(studentBadges.badgeQuality, quality)
      ));
  }
}

// Gacha history
export async function addGachaHistory(record: InsertGachaHistory) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(gachaHistory).values(record);
}

export async function getGachaHistory(studentId: number, limit = 50) {
  const db = await getDb();
  if (!db) return [];
  const results = await db.select({
    id: gachaHistory.id,
    studentId: gachaHistory.studentId,
    keyType: gachaHistory.keyType,
    keyQuality: gachaHistory.keyQuality,
    badgeId: gachaHistory.badgeId,
    rarity: gachaHistory.badgeRarity,
    pullCount: gachaHistory.pullCount,
    createdAt: gachaHistory.createdAt,
    badge: badges,
  })
    .from(gachaHistory)
    .leftJoin(badges, eq(gachaHistory.badgeId, badges.id))
    .where(eq(gachaHistory.studentId, studentId))
    .orderBy(desc(gachaHistory.createdAt))
    .limit(limit);
  return results;
}

// Student fragments
export async function getStudentFragments(studentId: number) {
  const db = await getDb();
  if (!db) return 0;
  const result = await db.select().from(studentFragments)
    .where(eq(studentFragments.studentId, studentId))
    .limit(1);
  return result.length > 0 ? result[0].fragmentCount : 0;
}

export async function updateStudentFragments(studentId: number, fragmentCount: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await db.select().from(studentFragments)
    .where(eq(studentFragments.studentId, studentId))
    .limit(1);
  
  if (existing.length > 0) {
    await db.update(studentFragments)
      .set({ fragmentCount })
      .where(eq(studentFragments.id, existing[0].id));
  } else {
    await db.insert(studentFragments).values({
      studentId,
      fragmentCount,
    });
  }
}

// Get student badge collection status (for badge encyclopedia)
export async function getStudentBadgeCollection(studentId: number) {
  const db = await getDb();
  if (!db) return { badges: [], stats: { total: 0, collected: 0, percentage: 0 } };
  
  // Get all badges
  const allBadges = await db.select().from(badges).orderBy(badges.badgeRarity, badges.id);
  
  // Get student's collected badges
  const collectedBadges = await db.select({
    badgeId: studentBadges.badgeId,
    quality: studentBadges.badgeQuality,
    quantity: studentBadges.quantity,
    obtainedAt: studentBadges.obtainedAt,
  }).from(studentBadges).where(eq(studentBadges.studentId, studentId));
  
  // Create a map for quick lookup
  const collectedMap = new Map(collectedBadges.map(b => [b.badgeId, b]));
  
  // Combine data
  const badgeCollection = allBadges.map(badge => ({
    ...badge,
    collected: collectedMap.has(badge.id),
    quantity: collectedMap.get(badge.id)?.quantity || 0,
    obtainedAt: collectedMap.get(badge.id)?.obtainedAt || null,
  }));
  
  // Calculate stats
  const total = allBadges.length;
  const collected = collectedBadges.length;
  const percentage = total > 0 ? Math.round((collected / total) * 100) : 0;
  
  return {
    badges: badgeCollection,
    stats: { total, collected, percentage },
  };
}

// Leaderboard queries
export async function getPointsLeaderboard() {
  const db = await getDb();
  if (!db) return [];
  
  // Get all students ordered by current points (descending)
  const leaderboard = await db.select({
    id: students.id,
    studentNumber: students.studentNumber,
    name: students.name,
    currentPoints: students.currentPoints,
  }).from(students).orderBy(desc(students.currentPoints));
  
  return leaderboard;
}

export async function getBadgeCollectionLeaderboard() {
  const db = await getDb();
  if (!db) return [];
  
  // Count unique badges for each student
  const leaderboard = await db.select({
    studentId: studentBadges.studentId,
    badgeCount: sql<number>`COUNT(DISTINCT ${studentBadges.badgeId})`,
  }).from(studentBadges)
    .groupBy(studentBadges.studentId)
    .orderBy(desc(sql`COUNT(DISTINCT ${studentBadges.badgeId})`));
  
  // Get student info for each entry
  const studentIds = leaderboard.map(entry => entry.studentId);
  if (studentIds.length === 0) return [];
  
  const studentsInfo = await db.select({
    id: students.id,
    studentNumber: students.studentNumber,
    name: students.name,
  }).from(students).where(sql`${students.id} IN (${sql.join(studentIds.map(id => sql`${id}`), sql`, `)})`);
  
  const studentMap = new Map(studentsInfo.map(s => [s.id, s]));
  
  return leaderboard.map(entry => ({
    id: entry.studentId,
    studentNumber: studentMap.get(entry.studentId)?.studentNumber || '',
    name: studentMap.get(entry.studentId)?.name || '',
    badgeCount: entry.badgeCount,
  }));
}

export async function getRareBadgeLeaderboard() {
  const db = await getDb();
  if (!db) return [];
  
  // Define rare badge rarities (EPIC and above)
  const rareBadgeRarities = ['EPIC', 'LEGENDARY', 'MYTHICAL', 'ONE_ABOVE_ALL'];
  
  // Get rare badges
  const rareBadges = await db.select({
    id: badges.id,
  }).from(badges).where(sql`${badges.badgeRarity} IN (${sql.join(rareBadgeRarities.map(r => sql`${r}`), sql`, `)})`);
  
  const rareBadgeIds = rareBadges.map(b => b.id);
  
  if (rareBadgeIds.length === 0) return [];
  
  // Count rare badges for each student
  const leaderboard = await db.select({
    studentId: studentBadges.studentId,
    rareBadgeCount: sql<number>`COUNT(DISTINCT ${studentBadges.badgeId})`,
  }).from(studentBadges)
    .where(sql`${studentBadges.badgeId} IN (${sql.join(rareBadgeIds.map(id => sql`${id}`), sql`, `)})`)
    .groupBy(studentBadges.studentId)
    .orderBy(desc(sql`COUNT(DISTINCT ${studentBadges.badgeId})`));
  
  // Get student info for each entry
  const studentIds = leaderboard.map(entry => entry.studentId);
  if (studentIds.length === 0) return [];
  
  const studentsInfo = await db.select({
    id: students.id,
    studentNumber: students.studentNumber,
    name: students.name,
  }).from(students).where(sql`${students.id} IN (${sql.join(studentIds.map(id => sql`${id}`), sql`, `)})`);
  
  const studentMap = new Map(studentsInfo.map(s => [s.id, s]));
  
  return leaderboard.map(entry => ({
    id: entry.studentId,
    studentNumber: studentMap.get(entry.studentId)?.studentNumber || '',
    name: studentMap.get(entry.studentId)?.name || '',
    rareBadgeCount: entry.rareBadgeCount,
  }));
}

// Admin functions
export async function resetAllStudentBadges() {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  
  // Delete all student badge records
  await db.delete(studentBadges);
  
  return { success: true };
}

export async function updateBadgeImage(badgeId: number, imageUrl: string) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  
  // Update badge image URL
  await db.update(badges)
    .set({ imageUrl })
    .where(eq(badges.id, badgeId));
  
  return { success: true };
}

export async function getAllBadgesWithImages() {
  const db = await getDb();
  if (!db) return [];
  
  // Get all badges with their image URLs
  const allBadges = await db.select({
    id: badges.id,
    name: badges.name,
    series: badges.series,
    rarity: badges.badgeRarity,
    imageUrl: badges.imageUrl,
  }).from(badges).orderBy(badges.series, badges.badgeRarity);
  
  return allBadges;
}

// ============= Announcement Functions =============

/**
 * Create a new announcement for rare badge pulls
 */
export async function createAnnouncement(announcement: InsertAnnouncement) {
  const db = await getDb();
  if (!db) return null;
  
  await db.insert(announcements).values(announcement);
  return true;
}

/**
 * Get recent announcements (default: last 50)
 */
export async function getRecentAnnouncements(limit = 50) {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db
    .select()
    .from(announcements)
    .orderBy(desc(announcements.createdAt))
    .limit(limit);
  
  return result;
}

/**
 * Get total announcement count
 */
export async function getAnnouncementCount() {
  const db = await getDb();
  if (!db) return 0;
  
  const result = await db
    .select({ count: sql<number>`count(*)` })
    .from(announcements);
  
  return result[0]?.count || 0;
}

/**
 * Check if a badge pull should trigger an announcement
 * Triggers on:
 * - Gold quality badges (any rarity)
 * - Rainbow/Astral quality badges (any rarity)
 * - Legendary+ rarity badges (any quality)
 */
export function shouldCreateAnnouncement(
  rarity: "COMMON" | "UNCOMMON" | "RARE" | "EPIC" | "LEGENDARY" | "MYTHICAL" | "ONE_ABOVE_ALL",
  quality: "STANDARD" | "GOLD" | "RAINBOW" | "ASTRAL"
): boolean {
  // Gold, Rainbow, or Astral quality always triggers
  if (quality === "GOLD" || quality === "RAINBOW" || quality === "ASTRAL") {
    return true;
  }
  
  // Legendary or higher rarity always triggers
  if (rarity === "LEGENDARY" || rarity === "MYTHICAL" || rarity === "ONE_ABOVE_ALL") {
    return true;
  }
  
  return false;
}

/**
 * Execute raw SQL query
 * @param query - SQL query string
 * @returns Query results
 */
export async function execute(query: string): Promise<any[]> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  
  try {
    const result = await db.execute(sql.raw(query));
    return result[0] as unknown as any[];
  } catch (error) {
    console.error("[Database] Execute error:", error);
    throw error;
  }
}

/**
 * Check and update student achievements based on their current progress
 * Returns list of newly completed achievements
 * @param studentId - Student ID
 * @returns Array of newly completed achievement objects
 */
export async function checkAndUpdateAchievements(studentId: number): Promise<any[]> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot check achievements: database not available");
    return [];
  }

  try {
    // Get student's current stats
    const studentStats = await db.execute(sql.raw(`
      SELECT 
        (SELECT COUNT(DISTINCT badgeId) FROM studentBadges WHERE studentId = ${studentId}) as badgeCount,
        (SELECT COUNT(*) FROM lotteryRecords WHERE studentId = ${studentId}) as gachaCount,
        (SELECT SUM(points) FROM pointsHistory WHERE studentId = ${studentId} AND changeType = 'EARN') as totalPointsEarned,
        (SELECT COUNT(DISTINCT badgeId) FROM studentBadges WHERE studentId = ${studentId} AND quality = 'GOLD') as goldBadgeCount,
        (SELECT COUNT(DISTINCT badgeId) FROM studentBadges WHERE studentId = ${studentId} AND quality = 'RAINBOW') as rainbowBadgeCount,
        (SELECT COUNT(DISTINCT badgeId) FROM studentBadges WHERE studentId = ${studentId} AND quality = 'ASTRAL') as astralBadgeCount
    `));

    const stats = (studentStats[0] as unknown as any[])[0];
    
    // Get all achievements
    const allAchievements = await db.execute(sql.raw(`
      SELECT id, code, name, description, category, conditionType, conditionValue, rewardLevel, rewardType, rewardAmount
      FROM achievements
    `));

    // Get student's current achievement progress
    const studentAchievements = await db.execute(sql.raw(`
      SELECT achievementId, progress, completed
      FROM studentAchievements
      WHERE studentId = ${studentId}
    `));

    const achievementMap = new Map();
    (studentAchievements[0] as unknown as any[]).forEach((sa: any) => {
      achievementMap.set(sa.achievementId, sa);
    });

    const newlyCompleted = [];

    // Check each achievement
    for (const achievement of (allAchievements[0] as unknown as any[])) {
      const studentAch = achievementMap.get(achievement.id);
      const isCompleted = studentAch?.completed === 1;

      // Skip if already completed
      if (isCompleted) continue;

      let currentProgress = 0;
      let shouldComplete = false;

      // Calculate progress based on condition type
      switch (achievement.conditionType) {
        case 'BADGE_COUNT':
          currentProgress = stats.badgeCount || 0;
          break;
        case 'GACHA_COUNT':
          currentProgress = stats.gachaCount || 0;
          break;
        case 'GOLD_COUNT':
          currentProgress = stats.goldBadgeCount || 0;
          break;
        case 'RAINBOW_COUNT':
          currentProgress = stats.rainbowBadgeCount || 0;
          break;
        case 'ASTRAL_COUNT':
          currentProgress = stats.astralBadgeCount || 0;
          break;
        default:
          // For other condition types, keep existing progress
          currentProgress = studentAch?.progress || 0;
      }

      // Check if achievement should be completed
      shouldComplete = currentProgress >= achievement.conditionValue;

      // Update or insert student achievement
      if (studentAch) {
        // Update existing record
        if (shouldComplete && !isCompleted) {
          await db.execute(sql.raw(`
            UPDATE studentAchievements
            SET progress = ${currentProgress}, completed = 1, completedAt = NOW()
            WHERE studentId = ${studentId} AND achievementId = ${achievement.id}
          `));
          
          newlyCompleted.push(achievement);
        } else if (currentProgress !== studentAch.progress) {
          await db.execute(sql.raw(`
            UPDATE studentAchievements
            SET progress = ${currentProgress}
            WHERE studentId = ${studentId} AND achievementId = ${achievement.id}
          `));
        }
      } else {
        // Insert new record
        await db.execute(sql.raw(`
          INSERT INTO studentAchievements (studentId, achievementId, progress, completed, completedAt)
          VALUES (${studentId}, ${achievement.id}, ${currentProgress}, ${shouldComplete ? 1 : 0}, ${shouldComplete ? 'NOW()' : 'NULL'})
        `));
        
        if (shouldComplete) {
          newlyCompleted.push(achievement);
        }
      }
    }

    return newlyCompleted;
  } catch (error) {
    console.error("[Database] Check achievements error:", error);
    return [];
  }
}
