import { desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, students, pointRecords, lotteryRecords, InsertStudent, InsertPointRecord, InsertLotteryRecord } from "../drizzle/schema";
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
      updatedAt: new Date()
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
  await db.update(students)
    .set({ name, updatedAt: new Date() })
    .where(eq(students.id, id));
}

export async function updateStudentPassword(id: number, password: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(students)
    .set({ password, updatedAt: new Date() })
    .where(eq(students.id, id));
}

// Achievement auto-trigger functions
export async function checkAndUpdateAchievements(studentId: number) {
  const db = await getDb();
  if (!db) return [];

  const completedAchievements: any[] = [];

  // Get all achievements
  const allAchievementsResult = await db.execute(`SELECT * FROM achievements`);
  const allAchievements = ((allAchievementsResult[0] || []) as unknown) as any[];
  
  // Get student's current achievement progress
  const studentProgressResult = await db.execute(`SELECT * FROM studentAchievements WHERE studentId = ${studentId}`);
  const studentProgress = ((studentProgressResult[0] || []) as unknown) as any[];

  // Get student's badges for checking collection achievements
  const studentBadgesResult = await db.execute(`SELECT * FROM studentBadges WHERE studentId = ${studentId}`);
  const studentBadges = ((studentBadgesResult[0] || []) as unknown) as any[];

  // Get student's gacha history for checking milestone achievements
  const gachaHistoryResult = await db.execute(`SELECT * FROM gachaHistory WHERE studentId = ${studentId}`);
  const gachaHistoryData = ((gachaHistoryResult[0] || []) as unknown) as any[];

  for (const achievement of allAchievements) {
    // Skip if already completed and claimed
    const progress = studentProgress.find(p => p.achievementId === achievement.id);
    if (progress && progress.completed === 1 && progress.rewardClaimed === 1) {
      continue;
    }

    let currentProgress = 0;
    let isCompleted = false;

    // Check achievement conditions based on category and type
    switch (achievement.category) {
      case 'COLLECTOR':
        currentProgress = await checkCollectorAchievement(db, studentId, achievement, studentBadges);
        break;
      case 'CONNOISSEUR':
        currentProgress = await checkConnoisseurAchievement(db, studentId, achievement, studentBadges);
        break;
      case 'MILESTONE':
        currentProgress = await checkMilestoneAchievement(db, studentId, achievement, gachaHistoryData);
        break;
      case 'ULTIMATE_LEGEND':
        currentProgress = await checkUltimateLegendAchievement(db, studentId, achievement, studentBadges);
        break;
    }

    isCompleted = currentProgress >= achievement.conditionValue;

    // Update or create progress record
    if (progress) {
      if (progress.progress !== currentProgress || (isCompleted && progress.completed !== 1)) {
        await db.execute(`
          UPDATE studentAchievements 
          SET progress = ${currentProgress}, 
              completed = ${isCompleted ? 1 : 0}, 
              completedAt = ${isCompleted ? `'${new Date().toISOString()}'` : 'NULL'}
          WHERE id = ${progress.id}
        `);

        if (isCompleted && progress.completed !== 1) {
          completedAchievements.push(achievement);
        }
      }
    } else {
      await db.execute(`
        INSERT INTO studentAchievements (studentId, achievementId, progress, completed, completedAt, rewardClaimed)
        VALUES (${studentId}, ${achievement.id}, ${currentProgress}, ${isCompleted ? 1 : 0}, ${isCompleted ? `'${new Date().toISOString()}'` : 'NULL'}, 0)
      `);

      if (isCompleted) {
        completedAchievements.push(achievement);
      }
    }
  }

  return completedAchievements;
}

async function checkCollectorAchievement(db: any, studentId: number, achievement: any, studentBadges: any[]) {
  const conditionType = achievement.conditionType;
  
  switch (conditionType) {
    case 'TOTAL_BADGES':
      // Count unique badges (regardless of quality)
      const uniqueBadges = new Set(studentBadges.map(b => b.badgeId));
      return uniqueBadges.size;
    
    case 'SERIES_COMPLETE':
      // Check if student has all badges from a specific series
      // Extract series from achievement description (e.g., "學術之道")
      const seriesMatch = achievement.description.match(/【(.+?)】/);
      if (!seriesMatch) return 0;
      const seriesName = seriesMatch[1];
      
      // Get all badges from this series
      const seriesBadgesResult = await db.execute(`SELECT * FROM badges WHERE series = '${seriesName}'`);
      const seriesBadges = seriesBadgesResult[0] as any[];
      
      // Count how many the student has
      const studentHasSeries = studentBadges.filter(sb => 
        seriesBadges.some(b => b.id === sb.badgeId && sb.badgeQuality === 'STANDARD')
      );
      
      return studentHasSeries.length;
    
    case 'SERIES_COMMON':
      // Check if student has all Common rarity badges from a series
      const commonSeriesMatch = achievement.description.match(/【(.+?)】/);
      if (!commonSeriesMatch) return 0;
      const commonSeriesName = commonSeriesMatch[1];
      
      const commonSeriesBadgesResult = await db.execute(`SELECT * FROM badges WHERE series = '${commonSeriesName}'`);
      const commonSeriesBadges = commonSeriesBadgesResult[0] as any[];
      
      const commonBadges = commonSeriesBadges.filter((b: any) => b.badgeRarity === 'COMMON');
      const studentHasCommon = studentBadges.filter(sb =>
        commonBadges.some((b: any) => b.id === sb.badgeId && sb.badgeQuality === 'STANDARD')
      );
      
      return studentHasCommon.length;
    
    default:
      return 0;
  }
}

async function checkConnoisseurAchievement(db: any, studentId: number, achievement: any, studentBadges: any[]) {
  const conditionType = achievement.conditionType;
  
  switch (conditionType) {
    case 'GOLD_CRAFTED':
      // Count badges with GOLD quality
      return studentBadges.filter(b => b.badgeQuality === 'GOLD').length;
    
    case 'GOLD_UNIQUE':
      // Count unique GOLD badges
      const uniqueGold = new Set(
        studentBadges.filter(b => b.badgeQuality === 'GOLD').map(b => b.badgeId)
      );
      return uniqueGold.size;
    
    case 'RAINBOW_CRAFTED':
      // Count badges with RAINBOW quality
      return studentBadges.filter(b => b.badgeQuality === 'RAINBOW').length;
    
    case 'RAINBOW_UNIQUE':
      // Count unique RAINBOW badges
      const uniqueRainbow = new Set(
        studentBadges.filter(b => b.badgeQuality === 'RAINBOW').map(b => b.badgeId)
      );
      return uniqueRainbow.size;
    
    case 'ASTRAL_MUTATED':
      // Count badges with ASTRAL quality
      return studentBadges.filter(b => b.badgeQuality === 'ASTRAL').length;
    
    case 'ASTRAL_UNIQUE':
      // Count unique ASTRAL badges
      const uniqueAstral = new Set(
        studentBadges.filter(b => b.badgeQuality === 'ASTRAL').map(b => b.badgeId)
      );
      return uniqueAstral.size;
    
    default:
      return 0;
  }
}

async function checkMilestoneAchievement(db: any, studentId: number, achievement: any, gachaHistory: any[]) {
  const conditionType = achievement.conditionType;
  
  switch (conditionType) {
    case 'KEY_USAGE_BRONZE':
      return gachaHistory.filter((g: any) => g.keyType === 'BRONZE').length;
    
    case 'KEY_USAGE_SILVER':
      return gachaHistory.filter((g: any) => g.keyType === 'SILVER').length;
    
    case 'KEY_USAGE_GOLD':
      return gachaHistory.filter((g: any) => g.keyType === 'GOLD').length;
    
    case 'TOTAL_GACHA':
      return gachaHistory.length;
    
    case 'GOLD_CRAFT_COUNT':
      // Count gold crafting from badge crafting history
      const goldCraftsResult = await db.execute(`SELECT * FROM badgeCraftingHistory WHERE studentId = ${studentId}`);
      const goldCrafts = goldCraftsResult[0] as any[];
      return goldCrafts.filter((c: any) => c.targetQuality === 'GOLD').length;
    
    case 'RAINBOW_CRAFT_COUNT':
      // Count rainbow crafting
      const rainbowCraftsResult = await db.execute(`SELECT * FROM badgeCraftingHistory WHERE studentId = ${studentId}`);
      const rainbowCrafts = rainbowCraftsResult[0] as any[];
      return rainbowCrafts.filter((c: any) => c.targetQuality === 'RAINBOW').length;
    
    default:
      return 0;
  }
}

async function checkUltimateLegendAchievement(db: any, studentId: number, achievement: any, studentBadges: any[]) {
  const conditionType = achievement.conditionType;
  
  switch (conditionType) {
    case 'ALL_GOLD':
      // Count unique badges with GOLD quality
      const uniqueGoldBadges = new Set(
        studentBadges.filter(b => b.badgeQuality === 'GOLD').map(b => b.badgeId)
      );
      return uniqueGoldBadges.size;
    
    case 'LEGENDARY_BADGE':
      // Check if student has O-LGND-001 badge
      const legendaryBadgeResult = await db.execute(`SELECT * FROM badges WHERE badgeCode = 'O-LGND-001' LIMIT 1`);
      const legendaryBadge = legendaryBadgeResult[0] as any[];
      
      if (legendaryBadge.length === 0) return 0;
      
      const hasLegendary = studentBadges.some(b => b.badgeId === legendaryBadge[0].id);
      return hasLegendary ? 1 : 0;
    
    case 'ASTRAL_LEGENDARY':
      // Check if student has ASTRAL O-LGND-001
      const astralLegendaryResult = await db.execute(`SELECT * FROM badges WHERE badgeCode = 'O-LGND-001' LIMIT 1`);
      const astralLegendary = astralLegendaryResult[0] as any[];
      
      if (astralLegendary.length === 0) return 0;
      
      const hasAstralLegendary = studentBadges.some(
        b => b.badgeId === astralLegendary[0].id && b.badgeQuality === 'ASTRAL'
      );
      return hasAstralLegendary ? 1 : 0;
    
    default:
      return 0;
  }
}

// Admin reward redemption management functions
export async function getAllRewardRedemptions(status?: string) {
  const db = await getDb();
  if (!db) return [];

  let query = `
    SELECT 
      rr.*,
      s.name as studentName,
      s.studentNumber,
      r.name as rewardName,
      r.tier as rewardTier,
      r.description as rewardDescription
    FROM rewardRedemptions rr
    JOIN students s ON rr.studentId = s.id
    JOIN rewards r ON rr.rewardId = r.id
  `;

  if (status) {
    query += ` WHERE rr.status = '${status}'`;
  }

  query += ` ORDER BY rr.createdAt DESC`;

  const result = await db.execute(query);
  return ((result[0] || []) as unknown) as any[];
}

export async function updateRedemptionStatus(redemptionId: number, status: string, adminNote?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const noteClause = adminNote ? `, adminNote = '${adminNote}'` : '';
  
  await db.execute(`
    UPDATE rewardRedemptions 
    SET status = '${status}', 
        updatedAt = '${new Date().toISOString()}'
        ${noteClause}
    WHERE id = ${redemptionId}
  `);
}

export async function getRedemptionById(redemptionId: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.execute(`
    SELECT 
      rr.*,
      s.name as studentName,
      s.studentNumber,
      r.name as rewardName,
      r.tier as rewardTier,
      r.description as rewardDescription,
      r.requiredGoldenKeys
    FROM rewardRedemptions rr
    JOIN students s ON rr.studentId = s.id
    JOIN rewards r ON rr.rewardId = r.id
    WHERE rr.id = ${redemptionId}
  `);

  const rows = ((result[0] || []) as unknown) as any[];
  return rows.length > 0 ? rows[0] : null;
}

// Achievement leaderboard functions
export async function getAchievementLeaderboard() {
  const db = await getDb();
  if (!db) return [];

  const result = await db.execute(`
    SELECT 
      s.id,
      s.name,
      s.studentNumber,
      COUNT(CASE WHEN sa.completed = 1 THEN 1 END) as completedCount,
      COUNT(sa.id) as totalAchievements,
      ROUND(COUNT(CASE WHEN sa.completed = 1 THEN 1 END) * 100.0 / NULLIF(COUNT(sa.id), 0), 2) as completionRate
    FROM students s
    LEFT JOIN studentAchievements sa ON s.id = sa.studentId
    GROUP BY s.id, s.name, s.studentNumber
    ORDER BY completedCount DESC, completionRate DESC
  `);

  return ((result[0] || []) as unknown) as any[];
}

export async function getStudentRecentAchievements(studentId: number, limit: number = 5) {
  const db = await getDb();
  if (!db) return [];

  const result = await db.execute(`
    SELECT 
      a.id,
      a.name,
      a.description,
      a.category,
      a.rewardLevel,
      sa.completedAt
    FROM studentAchievements sa
    JOIN achievements a ON sa.achievementId = a.id
    WHERE sa.studentId = ${studentId} AND sa.completed = 1
    ORDER BY sa.completedAt DESC
    LIMIT ${limit}
  `);

  return ((result[0] || []) as unknown) as any[];
}


// Student activity log function
export async function getStudentActivityLog(studentId: number) {
  const db = await getDb();
  if (!db) return [];

  // Get all activities and combine them
  const activities = [];

  // 1. Points history (兌換積分)
  const pointsResult = await db.execute(`
    SELECT 
      'points' as type,
      id,
      points as amount,
      reason,
      createdAt as timestamp
    FROM pointsHistory
    WHERE studentId = ${studentId}
    ORDER BY createdAt DESC
    LIMIT 50
  `);
  const pointsActivities = ((pointsResult[0] || []) as unknown) as any[];
  activities.push(...pointsActivities.map((a: any) => ({
    ...a,
    description: a.amount > 0 ? `獲得 ${a.amount} 積分` : `使用 ${Math.abs(a.amount)} 積分`,
    details: a.reason || ''
  })));

  // 2. Key purchases (兌換鑰匙)
  const keysResult = await db.execute(`
    SELECT 
      'key' as type,
      id,
      keyQuality as quality,
      quantity,
      totalCost,
      createdAt as timestamp
    FROM studentKeys
    WHERE studentId = ${studentId}
    ORDER BY createdAt DESC
    LIMIT 50
  `);
  const keysActivities = ((keysResult[0] || []) as unknown) as any[];
  activities.push(...keysActivities.map((a: any) => ({
    ...a,
    description: `兌換 ${a.quantity} 個${a.quality}鑰匙`,
    details: `花費 ${a.totalCost} 積分`
  })));

  // 3. Gacha history (抽獎記錄)
  const gachaResult = await db.execute(`
    SELECT 
      gh.id,
      'gacha' as type,
      gh.keyType,
      b.name as badgeName,
      b.badgeRarity as rarity,
      b.badgeQuality as quality,
      gh.createdAt as timestamp
    FROM gachaHistory gh
    LEFT JOIN badges b ON gh.badgeId = b.id
    WHERE gh.studentId = ${studentId}
    ORDER BY gh.createdAt DESC
    LIMIT 50
  `);
  const gachaActivities = ((gachaResult[0] || []) as unknown) as any[];
  activities.push(...gachaActivities.map((a: any) => ({
    ...a,
    description: `使用${a.keyType}抽獎`,
    details: a.badgeName ? `獲得 ${a.badgeName} (${a.rarity}, ${a.quality})` : '未獲得徽章'
  })));

  // 4. Achievement completion (完成成就)
  const achievementsResult = await db.execute(`
    SELECT 
      sa.id,
      'achievement' as type,
      a.name as achievementName,
      a.category,
      a.rewardLevel,
      sa.completedAt as timestamp
    FROM studentAchievements sa
    JOIN achievements a ON sa.achievementId = a.id
    WHERE sa.studentId = ${studentId} AND sa.completed = 1
    ORDER BY sa.completedAt DESC
    LIMIT 50
  `);
  const achievementActivities = ((achievementsResult[0] || []) as unknown) as any[];
  activities.push(...achievementActivities.map((a: any) => ({
    ...a,
    description: `完成成就：${a.achievementName}`,
    details: `類別：${a.category}，獎勵等級：Level ${a.rewardLevel}`
  })));

  // Sort all activities by timestamp
  activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return activities.slice(0, 100); // Return最多100條記錄
}
