import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { TRPCError } from "@trpc/server";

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

  lottery: router({
    drawForStudent: publicProcedure
      .input(z.object({
        studentId: z.number(),
        pointsSpent: z.number().positive(),
      }))
      .mutation(async ({ input, ctx }) => {
        const student = await db.getStudentById(input.studentId);
        if (!student) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Student not found' });
        }

        if (student.currentPoints < input.pointsSpent) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Insufficient points' });
        }

        const newPoints = student.currentPoints - input.pointsSpent;
        const newTotalSpent = student.totalSpent + input.pointsSpent;

        await db.updateStudentPoints(
          input.studentId,
          newPoints,
          student.totalEarned,
          newTotalSpent
        );

        // Simple lottery logic
        const prizes = ['一等獎', '二等獎', '三等獎', '參與獎'];
        const weights = [5, 15, 30, 50];
        const totalWeight = weights.reduce((a, b) => a + b, 0);
        const random = Math.random() * totalWeight;
        
        let sum = 0;
        let prize = prizes[prizes.length - 1];
        for (let i = 0; i < prizes.length; i++) {
          sum += weights[i];
          if (random < sum) {
            prize = prizes[i];
            break;
          }
        }

        // Get session token to find operator
        const sessionToken = ctx.req?.cookies?.['student_session'];
        let operatorId = 1; // default
        if (sessionToken) {
          const session = studentSessions.get(sessionToken);
          if (session) {
            operatorId = session.studentId;
          }
        }

        await db.createLotteryRecord({
          studentId: input.studentId,
          pointsSpent: input.pointsSpent,
          prize,
          operatorId,
        });

        return { success: true, prize, newPoints };
      }),

    draw: protectedProcedure
      .input(z.object({
        studentId: z.number(),
        pointsSpent: z.number().positive(),
      }))
      .mutation(async ({ input, ctx }) => {
        const student = await db.getStudentById(input.studentId);
        if (!student) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Student not found' });
        }

        if (student.currentPoints < input.pointsSpent) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Insufficient points' });
        }

        const newPoints = student.currentPoints - input.pointsSpent;
        const newTotalSpent = student.totalSpent + input.pointsSpent;

        await db.updateStudentPoints(
          input.studentId,
          newPoints,
          student.totalEarned,
          newTotalSpent
        );

        // Simple lottery logic - can be enhanced later
        const prizes = ['一等獎', '二等獎', '三等獎', '參與獎'];
        const weights = [5, 15, 30, 50]; // probability weights
        const totalWeight = weights.reduce((a, b) => a + b, 0);
        const random = Math.random() * totalWeight;
        
        let sum = 0;
        let prize = prizes[prizes.length - 1];
        for (let i = 0; i < prizes.length; i++) {
          sum += weights[i];
          if (random < sum) {
            prize = prizes[i];
            break;
          }
        }

        await db.createLotteryRecord({
          studentId: input.studentId,
          pointsSpent: input.pointsSpent,
          prize,
          operatorId: ctx.user.id,
        });

        return { success: true, prize, newPoints };
      }),

    history: publicProcedure
      .input(z.object({
        studentId: z.number().optional(),
        limit: z.number().optional(),
      }))
      .query(async ({ input }) => {
        if (input.studentId) {
          return await db.getLotteryRecordsByStudent(input.studentId, input.limit);
        }
        return await db.getAllLotteryRecords(input.limit);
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
        
        // Add keys to student
        const currentKey = await db.getStudentKeyByType(studentId, keyType);
        const newQuantity = (currentKey?.quantity || 0) + quantity;
        await db.updateStudentKeyQuantity(studentId, keyType, newQuantity);
        
        return {
          success: true,
          newPoints: student.currentPoints - totalCost,
          newKeyQuantity: newQuantity,
        };
      }),

    // Perform gacha pull (single pull)
    pullGacha: publicProcedure
      .input(z.object({
        studentId: z.number(),
        keyType: z.enum(["BRONZE", "SILVER", "GOLD"]),
      }))
      .mutation(async ({ input }) => {
        const { studentId, keyType } = input;
        
        // Check if student has the key
        const currentKey = await db.getStudentKeyByType(studentId, keyType);
        if (!currentKey || currentKey.quantity < 1) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: '鑰匙不足' });
        }
        
        // Deduct key
        await db.updateStudentKeyQuantity(studentId, keyType, currentKey.quantity - 1);
        
        // Determine rarity based on probability
        const rarity = determineRarity(keyType);
        
        // Get a random badge of that rarity
        const badgesOfRarity = await db.getBadgesByRarity(rarity);
        if (badgesOfRarity.length === 0) {
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: '找不到對應稀有度的徽章' });
        }
        
        const randomBadge = badgesOfRarity[Math.floor(Math.random() * badgesOfRarity.length)];
        
        // Determine badge quality (Lucky Mutation)
        const quality = determineQuality();
        
        // Add badge to student with quality
        await db.addStudentBadge(studentId, randomBadge.id, quality);
        
        // Record gacha history
        await db.addGachaHistory({
          studentId,
          keyType,
          badgeId: randomBadge.id,
          rarity,
          pullCount: 1,
        });
        
        return {
          success: true,
          badge: randomBadge,
          rarity,
          quality,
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
