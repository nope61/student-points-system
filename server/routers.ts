import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { execute } from "./db";
import { TRPCError } from "@trpc/server";
import { eq, sql } from "drizzle-orm";
import { rewards, rewardRedemptions, students } from "../drizzle/schema";

// Student session storage (in-memory for simplicity)
const studentSessions = new Map<string, { studentId: number, studentNumber: string }>();

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  students: router({
    updateName: publicProcedure
      .input(z.object({
        id: z.number(),
        name: z.string(),
      }))
      .mutation(async ({ input }) => {
        await db.updateStudentName(input.id, input.name);
        return { success: true };
      }),
    
    updatePassword: publicProcedure
      .input(z.object({
        id: z.number(),
        oldPassword: z.string(),
        newPassword: z.string(),
      }))
      .mutation(async ({ input }) => {
        // 驗證舊密碼
        const student = await db.getStudentById(input.id);
        if (!student) {
          throw new TRPCError({ code: 'NOT_FOUND', message: '找不到學生' });
        }
        if (student.password !== input.oldPassword) {
          throw new TRPCError({ code: 'UNAUTHORIZED', message: '舊密碼錯誤' });
        }
        // 更新密碼
        await db.updateStudentPassword(input.id, input.newPassword);
        return { success: true };
      }),
    
    resetPassword: protectedProcedure
      .input(z.object({
        id: z.number(),
        newPassword: z.string().min(1, "密碼不能為空"),
      }))
      .mutation(async ({ input }) => {
        const student = await db.getStudentById(input.id);
        if (!student) {
          throw new TRPCError({ code: 'NOT_FOUND', message: '找不到學生' });
        }
        await db.updateStudentPassword(input.id, input.newPassword);
        return { success: true, message: '密碼重置成功' };
      }),
    
    list: publicProcedure.query(async () => {
      return await db.getAllStudents();
    }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getStudentById(input.id);
      }),
    
    getModificationHistory: publicProcedure
      .query(async () => {
        const history = await db.getAllModificationHistory();
        const students = await db.getAllStudents();
        
        // 將歷史記錄與學生資料結合
        return history.map(record => {
          const student = students.find(s => s.id === record.studentId);
          return {
            ...record,
            studentName: student?.name || '未知',
            studentNumber: student?.studentNumber || '未知',
          };
        });
      }),
    
    create: protectedProcedure
      .input(z.object({
        name: z.string(),
        studentNumber: z.string(),
      }))
      .mutation(async ({ input }) => {
        return await db.createStudent({
          name: input.name,
          studentNumber: input.studentNumber,
          currentPoints: 0,
          totalEarned: 0,
          totalSpent: 0,
        });
      }),
  }),

  points: router({
    batchUpdate: protectedProcedure
      .input(z.object({
        studentIds: z.array(z.number()),
        points: z.number(),
        reason: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const results = [];
        
        for (const studentId of input.studentIds) {
          const student = await db.getStudentById(studentId);
          if (!student) {
            results.push({ studentId, success: false, error: 'Student not found' });
            continue;
          }

          const newPoints = student.currentPoints + input.points;
          const newTotalEarned = input.points > 0 ? student.totalEarned + input.points : student.totalEarned;
          const newTotalSpent = input.points < 0 ? student.totalSpent + Math.abs(input.points) : student.totalSpent;

          try {
            await db.updateStudentPoints(
              studentId,
              newPoints,
              newTotalEarned,
              newTotalSpent
            );

            await db.createPointRecord({
              studentId,
              points: input.points,
              reason: input.reason || (input.points > 0 ? '批量加分' : '批量減分'),
              operatorId: ctx.user.id,
            });
            
            results.push({ studentId, success: true });
          } catch (error) {
            results.push({ studentId, success: false, error: 'Update failed' });
          }
        }

        return { 
          success: true, 
          results,
          total: input.studentIds.length,
          succeeded: results.filter(r => r.success).length,
          failed: results.filter(r => !r.success).length,
        };
      }),

    add: protectedProcedure
      .input(z.object({
        studentId: z.number(),
        points: z.number().positive(),
        reason: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const student = await db.getStudentById(input.studentId);
        if (!student) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Student not found' });
        }

        const newPoints = student.currentPoints + input.points;
        const newTotalEarned = student.totalEarned + input.points;

        await db.updateStudentPoints(
          input.studentId,
          newPoints,
          newTotalEarned,
          student.totalSpent
        );

        await db.createPointRecord({
          studentId: input.studentId,
          points: input.points,
          reason: input.reason || '加分',
          operatorId: ctx.user.id,
        });

        return { success: true, newPoints };
      }),

    subtract: protectedProcedure
      .input(z.object({
        studentId: z.number(),
        points: z.number().positive(),
        reason: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const student = await db.getStudentById(input.studentId);
        if (!student) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Student not found' });
        }

        const newPoints = Math.max(0, student.currentPoints - input.points);

        await db.updateStudentPoints(
          input.studentId,
          newPoints,
          student.totalEarned,
          student.totalSpent
        );

        await db.createPointRecord({
          studentId: input.studentId,
          points: -input.points,
          reason: input.reason || '減分',
          operatorId: ctx.user.id,
        });

        return { success: true, newPoints };
      }),

    history: publicProcedure
      .input(z.object({
        studentId: z.number().optional(),
        limit: z.number().optional(),
      }))
      .query(async ({ input }) => {
        if (input.studentId) {
          return await db.getPointRecordsByStudent(input.studentId, input.limit);
        }
        return await db.getAllPointRecords(input.limit);
      }),
  }),

  studentAuth: router({
    login: publicProcedure
      .input(z.object({
        studentNumber: z.string(),
        password: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        const student = await db.getStudentByNumber(input.studentNumber);
        if (!student) {
          throw new TRPCError({ code: 'NOT_FOUND', message: '學號不存在' });
        }
        if (student.password !== input.password) {
          throw new TRPCError({ code: 'UNAUTHORIZED', message: '密碼錯誤' });
        }
        
        // Create session token
        const sessionToken = `student_${Date.now()}_${Math.random()}`;
        studentSessions.set(sessionToken, {
          studentId: student.id,
          studentNumber: student.studentNumber,
        });
        
        // Set cookie
        ctx.res.cookie('student_session', sessionToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
          sameSite: 'lax',
        });
        
        return { success: true, student: { id: student.id, name: student.name, studentNumber: student.studentNumber } };
      }),
    
    me: publicProcedure.query(async ({ ctx }) => {
      const sessionToken = ctx.req?.cookies?.['student_session'];
      if (!sessionToken) return null;
      
      const session = studentSessions.get(sessionToken);
      if (!session) return null;
      
      return await db.getStudentById(session.studentId);
    }),
    
    logout: publicProcedure.mutation(({ ctx }) => {
      const sessionToken = ctx.req?.cookies?.['student_session'];
      if (sessionToken) {
        studentSessions.delete(sessionToken);
      }
      if (ctx.res?.clearCookie) {
        ctx.res.clearCookie('student_session');
      }
      return { success: true };
    }),
  }),



  // Gacha System Routes
  gacha: router({
    // Get all badges
    getAllBadges: publicProcedure.query(async () => {
      return await db.getAllBadges();
    }),

    // Get student's keys
    getStudentKeys: publicProcedure
      .input(z.object({ studentId: z.number() }))
      .query(async ({ input }) => {
        return await db.getStudentKeys(input.studentId);
      }),

    // Get student's badge collection (for encyclopedia)
    getBadgeCollection: publicProcedure
      .input(z.object({ studentId: z.number() }))
      .query(async ({ input }) => {
        return await db.getStudentBadgeCollection(input.studentId);
      }),

    // Purchase keys with points
    purchaseKey: publicProcedure
      .input(z.object({
        studentId: z.number(),
        keyType: z.enum(["BRONZE", "SILVER", "GOLD"]),
        quantity: z.number().min(1),
      }))
      .mutation(async ({ input }) => {
        const { studentId, keyType, quantity } = input;
        
        // Key prices
        const keyPrices = {
          BRONZE: 100,
          SILVER: 500,
          GOLD: 2000,
        };
        
        const totalCost = keyPrices[keyType] * quantity;
        
        // Check if student has enough points
        const student = await db.getStudentById(studentId);
        if (!student) {
          throw new TRPCError({ code: 'NOT_FOUND', message: '找不到學生' });
        }
        
        if (student.currentPoints < totalCost) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: '積分不足' });
        }
        
        // Deduct points and update total spent
        await db.updateStudentPoints(
          studentId,
          student.currentPoints - totalCost,
          student.totalEarned,
          student.totalSpent + totalCost
        );
        
        // Determine key quality for each purchased key (Lucky Mutation for keys)
        const keyQualities: ("STANDARD" | "GOLD" | "ASTRAL" | "RAINBOW")[] = [];
        for (let i = 0; i < quantity; i++) {
          keyQualities.push(determineKeyQuality());
        }
        
        // Count keys by quality
        const qualityCounts = {
          STANDARD: keyQualities.filter(q => q === "STANDARD").length,
          GOLD: keyQualities.filter(q => q === "GOLD").length,
          ASTRAL: keyQualities.filter(q => q === "ASTRAL").length,
          RAINBOW: keyQualities.filter(q => q === "RAINBOW").length,
        };
        
        // Add keys to student by quality
        for (const [quality, count] of Object.entries(qualityCounts)) {
          if (count > 0) {
            const currentKey = await db.getStudentKeyByTypeAndQuality(studentId, keyType, quality as "STANDARD" | "GOLD" | "ASTRAL" | "RAINBOW");
            const newQuantity = (currentKey?.quantity || 0) + count;
            await db.updateStudentKeyQuantityByQuality(studentId, keyType, quality as "STANDARD" | "GOLD" | "ASTRAL" | "RAINBOW", newQuantity);
          }
        }
        
        return {
          success: true,
          newPoints: student.currentPoints - totalCost,
          keyQualities,
          qualityCounts,
        };
      }),

    // Perform gacha pull (single pull)
    pullGacha: publicProcedure
      .input(z.object({
        studentId: z.number(),
        keyType: z.enum(["BRONZE", "SILVER", "GOLD"]),
        keyQuality: z.enum(["STANDARD", "GOLD", "ASTRAL", "RAINBOW"]).optional(),
      }))
      .mutation(async ({ input }) => {
        const { studentId, keyType, keyQuality = "STANDARD" } = input;
        
        // Check if student has the key with specified quality
        const currentKey = await db.getStudentKeyByTypeAndQuality(studentId, keyType, keyQuality);
        if (!currentKey || currentKey.quantity < 1) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: '鑰匙不足' });
        }
        
        // Deduct key
        await db.updateStudentKeyQuantityByQuality(studentId, keyType, keyQuality, currentKey.quantity - 1);
        
        // Determine rarity based on probability and key quality
        let rarity = determineRarity(keyType);
        
        // Apply key quality effects
        if (keyQuality === "GOLD") {
          // Gold key: upgrade rarity by one tier
          rarity = upgradeRarity(rarity);
        } else if (keyQuality === "ASTRAL") {
          // Astral key: minimum EPIC rarity
          const rarityTiers = ["COMMON", "UNCOMMON", "RARE", "EPIC", "LEGENDARY", "MYTHICAL", "ONE_ABOVE_ALL"] as const;
          const currentTier = rarityTiers.indexOf(rarity);
          if (currentTier < 3) {
            rarity = "EPIC";
          }
        } else if (keyQuality === "RAINBOW") {
          // Rainbow key: minimum LEGENDARY rarity
          const rarityTiers = ["COMMON", "UNCOMMON", "RARE", "EPIC", "LEGENDARY", "MYTHICAL", "ONE_ABOVE_ALL"] as const;
          const currentTier = rarityTiers.indexOf(rarity);
          if (currentTier < 4) {
            rarity = "LEGENDARY";
          }
        }
        
        // Get a random badge of that rarity
        const badgesOfRarity = await db.getBadgesByRarity(rarity);
        if (badgesOfRarity.length === 0) {
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: '找不到對應稀有度的徽章' });
        }
        
        const randomBadge = badgesOfRarity[Math.floor(Math.random() * badgesOfRarity.length)];
        
        // Determine badge quality (Lucky Mutation)
        let badgeQuality: "STANDARD" | "GOLD" | "ASTRAL" | "RAINBOW" = determineQuality();
        
        // Apply key quality effects on badge quality
        if (keyQuality === "ASTRAL") {
          // Astral key: guaranteed Gold or Astral badge
          if (badgeQuality === "STANDARD") {
            badgeQuality = Math.random() < 0.5 ? "GOLD" : "ASTRAL";
          }
        } else if (keyQuality === "RAINBOW") {
          // Rainbow key: guaranteed Rainbow badge
          badgeQuality = "RAINBOW";
        }
        
        // Add badge to student with quality
        await db.addStudentBadge(studentId, randomBadge.id, badgeQuality);
        
        // Record gacha history
        await db.addGachaHistory({
          studentId,
          keyType,
          keyQuality: keyQuality || "STANDARD",
          badgeId: randomBadge.id,
          badgeRarity: rarity,
          pullCount: 1,
        });
        
        // Check if this pull should trigger an announcement
        if (db.shouldCreateAnnouncement(rarity, badgeQuality)) {
          const student = await db.getStudentById(studentId);
          if (student) {
            await db.createAnnouncement({
              studentId,
              studentName: student.name,
              badgeId: randomBadge.id,
              badgeName: randomBadge.name,
              badgeRarity: rarity,
              badgeQuality: badgeQuality,
              keyType,
              keyQuality: keyQuality || "STANDARD",
            });
          }
        }
        
        return {
          success: true,
          badge: randomBadge,
          rarity,
          quality: badgeQuality,
          keyQuality,
        };
      }),

    // Get student's badge collection
    getStudentBadges: publicProcedure
      .input(z.object({ studentId: z.number() }))
      .query(async ({ input }) => {
        return await db.getStudentBadges(input.studentId);
      }),

    // Get gacha history
    getGachaHistory: publicProcedure
      .input(z.object({ studentId: z.number(), limit: z.number().optional() }))
      .query(async ({ input }) => {
        return await db.getGachaHistory(input.studentId, input.limit);
      }),

    // Craft badge: Standard -> Gold
    craftGold: publicProcedure
      .input(z.object({
        studentId: z.number(),
        badgeId: z.number(),
      }))
      .mutation(async ({ input }) => {
        const { studentId, badgeId } = input;
        
        // Check if student has 10 standard badges
        const standardBadge = await db.getStudentBadgeByQuality(studentId, badgeId, "STANDARD");
        if (!standardBadge || standardBadge.quantity < 10) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: '需要10個標準徽章' });
        }
        
        // Check if student has 1000 points
        const student = await db.getStudentById(studentId);
        if (!student || student.currentPoints < 1000) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: '積分不足（需要1000積分）' });
        }
        
        // Deduct 10 standard badges
        await db.updateStudentBadgeQuantity(studentId, badgeId, "STANDARD", standardBadge.quantity - 10);
        
        // Deduct 1000 points
        await db.updateStudentPoints(
          studentId,
          student.currentPoints - 1000,
          student.totalEarned,
          student.totalSpent + 1000
        );
        
        // Add 1 gold badge
        await db.addStudentBadge(studentId, badgeId, "GOLD");
        
        return {
          success: true,
          newPoints: student.currentPoints - 1000,
        };
      }),

    // Craft badge: Gold -> Rainbow
    craftRainbow: publicProcedure
      .input(z.object({
        studentId: z.number(),
        badgeId: z.number(),
      }))
      .mutation(async ({ input }) => {
        const { studentId, badgeId } = input;
        
        // Check if student has 5 gold badges
        const goldBadge = await db.getStudentBadgeByQuality(studentId, badgeId, "GOLD");
        if (!goldBadge || goldBadge.quantity < 5) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: '需要5個金色徽章' });
        }
        
        // Check if student has 5000 points
        const student = await db.getStudentById(studentId);
        if (!student || student.currentPoints < 5000) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: '積分不足（需要5000積分）' });
        }
        
        // Deduct 5 gold badges
        await db.updateStudentBadgeQuantity(studentId, badgeId, "GOLD", goldBadge.quantity - 5);
        
        // Deduct 5000 points
        await db.updateStudentPoints(
          studentId,
          student.currentPoints - 5000,
          student.totalEarned,
          student.totalSpent + 5000
        );
        
        // Add 1 rainbow badge
        await db.addStudentBadge(studentId, badgeId, "RAINBOW");
        
        return {
          success: true,
          newPoints: student.currentPoints - 5000,
        };
      }),

    // Craft key: Standard -> Gold
    craftKeyToGold: publicProcedure
      .input(z.object({
        studentId: z.number(),
        keyType: z.enum(["BRONZE", "SILVER", "GOLD"]),
      }))
      .mutation(async ({ input }) => {
        const { studentId, keyType } = input;
        
        // Check if student has 5 standard keys
        const standardKey = await db.getStudentKeyByTypeAndQuality(studentId, keyType, "STANDARD");
        if (!standardKey || standardKey.quantity < 5) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: '需要5個標準鑰匙' });
        }
        
        // Check if student has 500 points
        const student = await db.getStudentById(studentId);
        if (!student || student.currentPoints < 500) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: '積分不足（需要500積分）' });
        }
        
        // Deduct 5 standard keys
        await db.updateStudentKeyQuantityByQuality(studentId, keyType, "STANDARD", standardKey.quantity - 5);
        
        // Deduct 500 points
        await db.updateStudentPoints(
          studentId,
          student.currentPoints - 500,
          student.totalEarned,
          student.totalSpent + 500
        );
        
        // Add 1 gold key
        await db.addStudentKey(studentId, keyType, "GOLD");
        
        return {
          success: true,
          newPoints: student.currentPoints - 500,
        };
      }),

    // Craft key: Gold -> Astral
    craftKeyToAstral: publicProcedure
      .input(z.object({
        studentId: z.number(),
        keyType: z.enum(["BRONZE", "SILVER", "GOLD"]),
      }))
      .mutation(async ({ input }) => {
        const { studentId, keyType } = input;
        
        // Check if student has 3 gold keys
        const goldKey = await db.getStudentKeyByTypeAndQuality(studentId, keyType, "GOLD");
        if (!goldKey || goldKey.quantity < 3) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: '需要3個金色鑰匙' });
        }
        
        // Check if student has 2000 points
        const student = await db.getStudentById(studentId);
        if (!student || student.currentPoints < 2000) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: '積分不足（需要2000積分）' });
        }
        
        // Deduct 3 gold keys
        await db.updateStudentKeyQuantityByQuality(studentId, keyType, "GOLD", goldKey.quantity - 3);
        
        // Deduct 2000 points
        await db.updateStudentPoints(
          studentId,
          student.currentPoints - 2000,
          student.totalEarned,
          student.totalSpent + 2000
        );
        
        // Add 1 astral key
        await db.addStudentKey(studentId, keyType, "ASTRAL");
        
        return {
          success: true,
          newPoints: student.currentPoints - 2000,
        };
      }),

    // Craft key: Astral -> Rainbow
    craftKeyToRainbow: publicProcedure
      .input(z.object({
        studentId: z.number(),
        keyType: z.enum(["BRONZE", "SILVER", "GOLD"]),
      }))
      .mutation(async ({ input }) => {
        const { studentId, keyType } = input;
        
        // Check if student has 2 astral keys
        const astralKey = await db.getStudentKeyByTypeAndQuality(studentId, keyType, "ASTRAL");
        if (!astralKey || astralKey.quantity < 2) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: '需要2個星塵鑰匙' });
        }
        
        // Check if student has 5000 points
        const student = await db.getStudentById(studentId);
        if (!student || student.currentPoints < 5000) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: '積分不足（需要5000積分）' });
        }
        
        // Deduct 2 astral keys
        await db.updateStudentKeyQuantityByQuality(studentId, keyType, "ASTRAL", astralKey.quantity - 2);
        
        // Deduct 5000 points
        await db.updateStudentPoints(
          studentId,
          student.currentPoints - 5000,
          student.totalEarned,
          student.totalSpent + 5000
        );
        
        // Add 1 rainbow key
        await db.addStudentKey(studentId, keyType, "RAINBOW");
        
        return {
          success: true,
          newPoints: student.currentPoints - 5000,
        };
      }),
    
    // Get recent announcements
    getRecentAnnouncements: publicProcedure
      .input(z.object({ limit: z.number().optional() }))
      .query(async ({ input }) => {
        return await db.getRecentAnnouncements(input.limit);
      }),
  }),

  // Leaderboard APIs
  leaderboard: router({
    // Get points leaderboard
    getPointsLeaderboard: publicProcedure.query(async () => {
      return await db.getPointsLeaderboard();
    }),

    // Get badge collection leaderboard
    getBadgeCollectionLeaderboard: publicProcedure.query(async () => {
      return await db.getBadgeCollectionLeaderboard();
    }),

    // Get rare badge leaderboard
    getRareBadgeLeaderboard: publicProcedure.query(async () => {
      return await db.getRareBadgeLeaderboard();
    }),
  }),

  // Admin router
  admin: router({
    resetAllBadges: protectedProcedure
      .mutation(async ({ ctx }) => {
        // Check if user is admin
        if (ctx.user?.role !== 'admin') {
          throw new TRPCError({ code: 'FORBIDDEN', message: '只有管理員可以執行此操作' });
        }
        
        await db.resetAllStudentBadges();
        return { success: true, message: '所有學生徽章記錄已重置' };
      }),
    
    uploadBadgeImage: protectedProcedure
      .input(z.object({
        badgeId: z.number(),
        imageUrl: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        // Check if user is admin
        if (ctx.user?.role !== 'admin') {
          throw new TRPCError({ code: 'FORBIDDEN', message: '只有管理員可以執行此操作' });
        }
        
        await db.updateBadgeImage(input.badgeId, input.imageUrl);
        return { success: true };
      }),
    
    getAllBadgesWithImages: protectedProcedure
      .query(async ({ ctx }) => {
        // Check if user is admin
        if (ctx.user?.role !== 'admin') {
          throw new TRPCError({ code: 'FORBIDDEN', message: '只有管理員可以執行此操作' });
        }
        
        return await db.getAllBadgesWithImages();
      }),
  }),

  achievements: router({
    getStudentAchievements: publicProcedure
      .input(z.object({ studentId: z.number() }))
      .query(async ({ input }) => {
        const results = await db.execute(`
          SELECT 
            a.id,
            a.name,
            a.description,
            a.category,
            a.conditionValue as targetValue,
            a.rewardType,
            a.rewardAmount,
            COALESCE(sa.progress, 0) as currentProgress,
            COALESCE(sa.completed, 0) as isCompleted
          FROM achievements a
          LEFT JOIN studentAchievements sa ON a.id = sa.achievementId AND sa.studentId = ${input.studentId}
          ORDER BY a.category, a.id
        `);
        return results;
      }),
    getAllTemplates: publicProcedure.query(async () => {
      const results = await db.execute(`
        SELECT 
          id,
          name,
          description,
          category,
          conditionValue as targetValue,
          rewardType,
          rewardAmount
        FROM achievements
        ORDER BY category, id
      `);
      return results;
    }),
    createAchievement: protectedProcedure
      .input(
        z.object({
          name: z.string().min(1, "名稱不能為空"),
          description: z.string().min(1, "描述不能為空"),
          category: z.enum(["COLLECTOR", "CONNOISSEUR", "MILESTONE", "ULTIMATE_LEGEND"]),
          conditionType: z.string().min(1, "條件類型不能為空"),
          conditionValue: z.number().min(1, "目標值必須大於0"),
          rewardType: z.enum(["POINTS", "GOLDEN_TALISMAN", "RAINBOW_STONE"]),
          rewardAmount: z.number().min(1, "獎勵數量必須大於0"),
        })
      )
      .mutation(async ({ input }) => {
        const result = await execute(`
          INSERT INTO achievements (name, description, category, conditionType, conditionValue, rewardType, rewardAmount)
          VALUES ('${input.name.replace(/'/g, "''")}', '${input.description.replace(/'/g, "''")}', '${input.category}', '${input.conditionType}', ${input.conditionValue}, '${input.rewardType}', ${input.rewardAmount})
        `);
        return { success: true, id: (result as any).insertId };
      }),
    updateAchievement: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().min(1, "名稱不能為空"),
          description: z.string().min(1, "描述不能為空"),
          category: z.enum(["COLLECTOR", "CONNOISSEUR", "MILESTONE", "ULTIMATE_LEGEND"]),
          conditionType: z.string().min(1, "條件類型不能為空"),
          conditionValue: z.number().min(1, "目標值必須大於0"),
          rewardType: z.enum(["POINTS", "GOLDEN_TALISMAN", "RAINBOW_STONE"]),
          rewardAmount: z.number().min(1, "獎勵數量必須大於0"),
        })
      )
      .mutation(async ({ input }) => {
        await execute(`
          UPDATE achievements
          SET name = '${input.name.replace(/'/g, "''")}', 
              description = '${input.description.replace(/'/g, "''")}', 
              category = '${input.category}', 
              conditionType = '${input.conditionType}', 
              conditionValue = ${input.conditionValue}, 
              rewardType = '${input.rewardType}', 
              rewardAmount = ${input.rewardAmount}
          WHERE id = ${input.id}
        `);
        return { success: true };
      }),
    deleteAchievement: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await execute(`DELETE FROM achievements WHERE id = ${input.id}`);
        return { success: true };
      }),
  }),

  rewards: router({
    getAllRewards: publicProcedure.query(async () => {
      const results = await db.execute(`SELECT * FROM rewards ORDER BY tier`);
      return results;
    }),
    createReward: protectedProcedure
      .input(
        z.object({
          name: z.string().min(1, "名稱不能為空"),
          description: z.string().min(1, "描述不能為空"),
          rewardType: z.string().min(1, "獎品類型不能為空"),
          amount: z.number().min(1, "獎勵數量必須大於0"),
          goldenTalismansCost: z.number().min(0, "金符成本不能為負"),
          rainbowStonesCost: z.number().min(0, "彩石成本不能為負"),
          stock: z.number().min(-1, "庫存不能小於-1"),
          tier: z.number().min(1, "等級必須大於0"),
        })
      )
      .mutation(async ({ input }) => {
        const result = await execute(`
          INSERT INTO rewards (name, description, rewardType, amount, goldenTalismansCost, rainbowStonesCost, stock, tier, icon)
          VALUES ('${input.name.replace(/'/g, "''")}', '${input.description.replace(/'/g, "''")}', '${input.rewardType}', ${input.amount}, ${input.goldenTalismansCost}, ${input.rainbowStonesCost}, ${input.stock}, ${input.tier}, '🎁')
        `);
        return { success: true, id: (result as any).insertId };
      }),
    updateReward: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().min(1, "名稱不能為空"),
          description: z.string().min(1, "描述不能為空"),
          rewardType: z.string().min(1, "獎品類型不能為空"),
          amount: z.number().min(1, "獎勵數量必須大於0"),
          goldenTalismansCost: z.number().min(0, "金符成本不能為負"),
          rainbowStonesCost: z.number().min(0, "彩石成本不能為負"),
          stock: z.number().min(-1, "庫存不能小於-1"),
          tier: z.number().min(1, "等級必須大於0"),
        })
      )
      .mutation(async ({ input }) => {
        await execute(`
          UPDATE rewards
          SET name = '${input.name.replace(/'/g, "''")}', 
              description = '${input.description.replace(/'/g, "''")}', 
              rewardType = '${input.rewardType}', 
              amount = ${input.amount}, 
              goldenTalismansCost = ${input.goldenTalismansCost}, 
              rainbowStonesCost = ${input.rainbowStonesCost}, 
              stock = ${input.stock}, 
              tier = ${input.tier}
          WHERE id = ${input.id}
        `);
        return { success: true };
      }),
    deleteReward: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await execute(`DELETE FROM rewards WHERE id = ${input.id}`);
        return { success: true };
      }),

    getRedemptionHistory: publicProcedure
      .input(z.object({ studentId: z.number() }))
      .query(async ({ input }) => {
        const results = await db.execute(`
          SELECT rr.*, r.name as rewardName, r.goldenTalismansCost, r.rainbowStonesCost
          FROM rewardRedemptions rr
          JOIN rewards r ON rr.rewardId = r.id
          WHERE rr.studentId = ${input.studentId}
          ORDER BY rr.createdAt DESC
        `);
        return results;
      }),

    redeemReward: publicProcedure
      .input(z.object({ studentId: z.number(), rewardId: z.number() }))
      .mutation(async ({ input }) => {
        const student = await db.getStudentById(input.studentId);
        if (!student) throw new TRPCError({ code: 'NOT_FOUND', message: '學生不存在' });

        const dbInstance = await db.getDb();
        if (!dbInstance) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: '資料庫連接失敗' });

        // ✅ 使用Drizzle ORM的類型安全查詢
        const rewardResult = await dbInstance.select().from(rewards).where(eq(rewards.id, input.rewardId)).limit(1);
        const reward = rewardResult[0];
        if (!reward) throw new TRPCError({ code: 'NOT_FOUND', message: '獎品不存在' });
        if (reward.stock <= 0) throw new TRPCError({ code: 'BAD_REQUEST', message: '獎品已售罄' });
        
        const goldenCost = reward.goldenTalismansCost || 0;
        const stoneCost = reward.rainbowStonesCost || 0;
        
        if (goldenCost > 0 && student.goldenTalismans < goldenCost) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: '金符不足' });
        }
        if (stoneCost > 0 && student.rainbowStones < stoneCost) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: '彩石不足' });
        }

        // ✅ 使用Drizzle ORM的類型安全更新
        if (goldenCost > 0) {
          await dbInstance.update(students)
            .set({ goldenTalismans: sql`${students.goldenTalismans} - ${goldenCost}` })
            .where(eq(students.id, input.studentId));
        }
        if (stoneCost > 0) {
          await dbInstance.update(students)
            .set({ rainbowStones: sql`${students.rainbowStones} - ${stoneCost}` })
            .where(eq(students.id, input.studentId));
        }
        
        // ✅ 使用Drizzle ORM的類型安全更新
        await dbInstance.update(rewards)
          .set({ stock: sql`${rewards.stock} - 1` })
          .where(eq(rewards.id, input.rewardId));
        
        // ✅ 使用Drizzle ORM的類型安全插入
        await dbInstance.insert(rewardRedemptions).values({
          studentId: input.studentId,
          rewardId: input.rewardId,
          status: 'PENDING',
          keysSpent: goldenCost > 0 ? goldenCost : stoneCost,
        });

        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;

// Helper function to determine rarity based on probability matrix
function determineRarity(keyType: "BRONZE" | "SILVER" | "GOLD"): "COMMON" | "UNCOMMON" | "RARE" | "EPIC" | "LEGENDARY" | "MYTHICAL" | "ONE_ABOVE_ALL" {
  const probabilities = {
    BRONZE: [
      { rarity: "COMMON" as const, probability: 0.65 },
      { rarity: "UNCOMMON" as const, probability: 0.25 },
      { rarity: "RARE" as const, probability: 0.08 },
      { rarity: "EPIC" as const, probability: 0.015 },
      { rarity: "LEGENDARY" as const, probability: 0.004 },
      { rarity: "MYTHICAL" as const, probability: 0.0009 },
      { rarity: "ONE_ABOVE_ALL" as const, probability: 0.0001 },
    ],
    SILVER: [
      { rarity: "COMMON" as const, probability: 0.30 },
      { rarity: "UNCOMMON" as const, probability: 0.40 },
      { rarity: "RARE" as const, probability: 0.20 },
      { rarity: "EPIC" as const, probability: 0.08 },
      { rarity: "LEGENDARY" as const, probability: 0.015 },
      { rarity: "MYTHICAL" as const, probability: 0.004 },
      { rarity: "ONE_ABOVE_ALL" as const, probability: 0.001 },
    ],
    GOLD: [
      { rarity: "UNCOMMON" as const, probability: 0.50 },
      { rarity: "RARE" as const, probability: 0.30 },
      { rarity: "EPIC" as const, probability: 0.15 },
      { rarity: "LEGENDARY" as const, probability: 0.04 },
      { rarity: "MYTHICAL" as const, probability: 0.008 },
      { rarity: "ONE_ABOVE_ALL" as const, probability: 0.002 },
    ],
  };
  
  const pool = probabilities[keyType];
  const random = Math.random();
  let cumulative = 0;
  
  for (const item of pool) {
    cumulative += item.probability;
    if (random <= cumulative) {
      return item.rarity;
    }
  }
  
  // Fallback (should never reach here)
  return pool[0].rarity;
}

// Helper function to determine badge quality (Lucky Mutation)
function determineQuality(): "STANDARD" | "GOLD" | "ASTRAL" {
  const random = Math.random();
  
  // 0.1% chance for ASTRAL
  if (random < 0.001) {
    return "ASTRAL";
  }
  // 5% chance for GOLD
  if (random < 0.051) {
    return "GOLD";
  }
  // 94.9% chance for STANDARD
  return "STANDARD";
}

// Helper function to determine key quality (Lucky Mutation for keys)
function determineKeyQuality(): "STANDARD" | "GOLD" | "ASTRAL" | "RAINBOW" {
  const random = Math.random();
  
  // 0.05% chance for RAINBOW (ultra rare)
  if (random < 0.0005) {
    return "RAINBOW";
  }
  // 0.1% chance for ASTRAL
  if (random < 0.0015) {
    return "ASTRAL";
  }
  // 2% chance for GOLD
  if (random < 0.0215) {
    return "GOLD";
  }
  // 97.85% chance for STANDARD
  return "STANDARD";
}

// Helper function to upgrade rarity by one tier
function upgradeRarity(rarity: "COMMON" | "UNCOMMON" | "RARE" | "EPIC" | "LEGENDARY" | "MYTHICAL" | "ONE_ABOVE_ALL"): "COMMON" | "UNCOMMON" | "RARE" | "EPIC" | "LEGENDARY" | "MYTHICAL" | "ONE_ABOVE_ALL" {
  const rarityTiers: ("COMMON" | "UNCOMMON" | "RARE" | "EPIC" | "LEGENDARY" | "MYTHICAL" | "ONE_ABOVE_ALL")[] = [
    "COMMON",
    "UNCOMMON",
    "RARE",
    "EPIC",
    "LEGENDARY",
    "MYTHICAL",
    "ONE_ABOVE_ALL"
  ];
  
  const currentTier = rarityTiers.indexOf(rarity);
  if (currentTier < rarityTiers.length - 1) {
    return rarityTiers[currentTier + 1];
  }
  return rarity; // Already at max tier
}
